#!/usr/bin/env node
/**
 * Release gate for DSH Codex Style.
 *
 * Runs the same checks CI and a maintainer need before publishing: the client
 * and host bundles must build, the TypeScript sources must typecheck, both
 * language dictionaries must stay in parity with their generated JSON mirrors,
 * and the whole unit suite must pass. Exits non-zero on the first failure and
 * prints the failing step so the output is readable in a terminal or a log.
 */
import { spawnSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { dirname, join } from 'node:path'

const root = dirname(dirname(fileURLToPath(import.meta.url)))

/** Run one command, echo its output, and abort on a non-zero status. */
function step(name, command, args) {
  process.stdout.write(`\n> ${name}\n`)
  const result = spawnSync(command, args, { cwd: root, stdio: 'inherit' })
  if (result.status !== 0) {
    process.stderr.write(`\nverify: ${name} failed with status ${result.status}\n`)
    process.exit(result.status ?? 1)
  }
}

step('build', 'node', ['scripts/build.mjs'])
// Run the local TypeScript compiler through node directly: spawning npx.cmd
// from a shell-less child on Windows is unreliable (it can exit with a null
// status without ever running tsc).
step('typecheck', process.execPath, [join(root, 'node_modules/typescript/bin/tsc'), '--noEmit'])
step('tests', 'node', ['--test', 'tests'])

// The generated mirrors must contain exactly the keys its dictionary declares,
// so a translation added to one language can never silently miss the other.
process.stdout.write('\n> locale parity\n')
const en = JSON.parse(readFileSync(join(root, 'locale/en.json'), 'utf8'))
const zh = JSON.parse(readFileSync(join(root, 'locale/zh.json'), 'utf8'))

/** Flatten a nested dictionary into dotted key paths. */
function flatten(value, prefix = '') {
  const out = []
  for (const [key, entry] of Object.entries(value)) {
    const path = prefix ? `${prefix}.${key}` : key
    if (entry && typeof entry === 'object') out.push(...flatten(entry, path))
    else out.push(path)
  }
  return out
}

const enKeys = flatten(en).sort()
const zhKeys = flatten(zh).sort()
const onlyEn = enKeys.filter((key) => !zhKeys.includes(key))
const onlyZh = zhKeys.filter((key) => !enKeys.includes(key))
if (onlyEn.length > 0 || onlyZh.length > 0) {
  process.stderr.write(`verify: locale keys differ — en only: ${onlyEn.join(', ') || 'none'}; zh only: ${onlyZh.join(', ') || 'none'}\n`)
  process.exit(1)
}

process.stdout.write(`\nverify: ok — ${enKeys.length} translated keys, both languages in parity\n`)
