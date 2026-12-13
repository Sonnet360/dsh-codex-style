#!/usr/bin/env node
/**
 * Generate the nested locale files from the flat dictionaries.
 *
 * `src/i18n/dictionaries.ts` is the single source of truth: it exports two flat,
 * dotted dictionaries, one per interface language. This script expands every key
 * (`section.palette.title`) into a nested object and writes `locale/en.json` and
 * `locale/zh.json`, which the package publishes as `./locale/*.json`.
 *
 * A key that is also the prefix of another key cannot be both a leaf and a
 * container in one nested object (`scheme.reset` and `scheme.reset.done`). For
 * those, the descendants keep their tail as one compound key, so `scheme.reset`
 * becomes `"reset"` and `scheme.reset.done` becomes `"reset.done"` beside it.
 * Every flat key still maps onto exactly one JSON path and no string is lost.
 *
 * Run with `node scripts/gen-locale-json.mjs`. Node 26 strips the TypeScript
 * types of the imported module directly, so no build step is required.
 */
import { mkdir, writeFile } from 'node:fs/promises'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { chinese, english } from '../src/i18n/dictionaries.ts'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')

/** Locale files to write, in a stable order. */
const TARGETS = [
  { file: 'en.json', dictionary: english },
  { file: 'zh.json', dictionary: chinese },
]

/** Whether a value is a plain object. */
function isRecord(value) {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

/** Every key that is a proper prefix of another key, e.g. `scheme.reset`. */
function collisionRoots(dictionary) {
  const keys = Object.keys(dictionary)
  const keySet = new Set(keys)
  const roots = new Set()
  for (const key of keys) {
    const parts = key.split('.')
    for (let index = 1; index < parts.length; index += 1) {
      const prefix = parts.slice(0, index).join('.')
      if (keySet.has(prefix)) roots.add(prefix)
    }
  }
  return roots
}

/** Insert one value at a nested path. */
function insert(tree, path, value) {
  let node = tree
  for (let index = 0; index < path.length - 1; index += 1) {
    const segment = path[index]
    const child = node[segment]
    if (child === undefined) {
      node[segment] = {}
    } else if (!isRecord(child)) {
      throw new Error('locale key collision at ' + path.join('.'))
    }
    node = node[segment]
  }
  const last = path[path.length - 1]
  if (last in node) {
    throw new Error('duplicate locale key at ' + path.join('.'))
  }
  node[last] = value
}

/** Expand one flat dictionary into a nested JSON object. */
function nest(dictionary) {
  const roots = collisionRoots(dictionary)
  const tree = {}
  for (const [key, value] of Object.entries(dictionary)) {
    const parts = key.split('.')
    let path = parts
    for (let index = 1; index < parts.length; index += 1) {
      const prefix = parts.slice(0, index).join('.')
      if (!roots.has(prefix)) continue
      // Keep the collision root as a leaf and give its descendants one compound
      // name under the root's parent: `scheme.reset.done` -> `scheme["reset.done"]`.
      path = [...parts.slice(0, index - 1), parts.slice(index - 1).join('.')]
      break
    }
    insert(tree, path, value)
  }
  return tree
}

/** Fail fast when the dictionaries could not be generated from one key set. */
function assertDictionaries() {
  const enKeys = Object.keys(english)
  const zhKeys = Object.keys(chinese)
  const missingInZh = enKeys.filter((key) => !(key in chinese))
  const missingInEn = zhKeys.filter((key) => !(key in english))
  if (missingInZh.length > 0) {
    throw new Error('missing from zh: ' + missingInZh.join(', '))
  }
  if (missingInEn.length > 0) {
    throw new Error('missing from en: ' + missingInEn.join(', '))
  }
  const empty = [...enKeys, ...zhKeys].filter((key) => (english[key] ?? chinese[key] ?? '').trim().length === 0)
  if (empty.length > 0) {
    throw new Error('empty translation: ' + empty.join(', '))
  }
  return enKeys.length
}

const keyCount = assertDictionaries()

await mkdir(resolve(root, 'locale'), { recursive: true })
for (const target of TARGETS) {
  const json = JSON.stringify(nest(target.dictionary), null, 2) + '\n'
  await writeFile(resolve(root, 'locale', target.file), json, 'utf8')
  process.stdout.write(
    'wrote locale/' + target.file + ' (' + keyCount + ' strings)\n',
  )
}
