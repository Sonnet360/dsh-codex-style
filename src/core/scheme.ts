/**
 * Palette schemes for DSH Codex Style.
 *
 * A scheme is a small, human-editable record layered over the built-in Codex
 * palette. It mirrors the capability set of the original dsh-claude-style theme
 * editor (accent, background, text, code, link and edge treatment) without
 * carrying any of its visual identity.
 *
 * Records are stored as JSON strings inside the plugin configuration, which
 * keeps the persisted schema flat and lets malformed rows be dropped one by one
 * instead of invalidating the whole settings object.
 */
import { isHexColor } from './color.ts'

/** Oldest scheme format this build still reads. */
export const SCHEME_VERSION = 1

/** How many custom schemes a profile may keep. */
export const SCHEME_LIMIT = 16

/** Longest accepted scheme name, in characters. */
export const SCHEME_NAME_MAX = 24

/** Longest accepted scheme id. */
export const SCHEME_ID_MAX = 24

/** The built-in base preset every scheme starts from. */
export const BASE_PRESET_ID = 'codex'

/** Ids that may be used as a scheme base. */
export const BASE_PRESET_IDS: readonly string[] = [BASE_PRESET_ID]

/** How the Codex surface draws separators; `highlight` keeps hairline borders. */
export type Edges = 'highlight' | 'surface'

/** Every edge treatment, in display order. */
export const EDGE_VALUES: readonly Edges[] = ['highlight', 'surface']

/** A colour that differs between the light and the dark appearance. */
export interface ColorPair {
  light: string
  dark: string
}

/** One persisted scheme. */
export interface PaletteScheme {
  /** Stable lowercase id used by settings and token overrides. */
  id: string
  /** Reader-facing name; empty means the built-in preset name. */
  name: string
  /** Base preset this scheme derives from. */
  base: string
  /** Accent colour shared by both appearances. */
  accent?: string
  /** Canvas colour. */
  background?: ColorPair
  /** Primary text colour. */
  text?: ColorPair
  /** Inline and block code colour. */
  code?: ColorPair
  /** Link colour. */
  link?: ColorPair
  /** Separator treatment. */
  edges?: Edges
}

/** Colour fields of a scheme, in display order. */
export const SCHEME_COLOR_FIELDS = ['background', 'text', 'accent', 'code', 'link'] as const

/** A colour field key. */
export type SchemeColorField = (typeof SCHEME_COLOR_FIELDS)[number]

/** Whether the field holds a light/dark pair rather than a single colour. */
export function isPairField(field: SchemeColorField): field is Exclude<SchemeColorField, 'accent'> {
  return field !== 'accent'
}

const RECORD_ID_RE = /^[a-z0-9][a-z0-9-]*$/

/** The default scheme name in each supported language. */
export const DEFAULT_SCHEME_NAME = 'Codex'

/** Whether the id is usable for a scheme record. */
export function isSchemeId(value: unknown): value is string {
  return typeof value === 'string' && value.length > 0 && value.length <= SCHEME_ID_MAX && RECORD_ID_RE.test(value)
}

/** Trim and clamp a reader-supplied name. */
export function normalizeSchemeName(value: unknown): string {
  if (typeof value !== 'string') return ''
  return value.trim().replace(/\s+/gu, ' ').slice(0, SCHEME_NAME_MAX).trim()
}

/** The colour required for a scheme's light or dark half. */
function readPair(value: unknown, what: string): ColorPair | undefined {
  if (value === undefined) return undefined
  if (typeof value !== 'object' || value === null) throw new Error(`${what} is not a colour pair`)
  const record = value as Record<string, unknown>
  const light = record.light
  const dark = record.dark
  if (!isHexColor(light) || !isHexColor(dark)) throw new Error(`${what} is not a #rrggbb pair`)
  return { light: light.toLowerCase(), dark: dark.toLowerCase() }
}

/** Parse one persisted scheme row; throws with a human-readable reason. */
export function parseScheme(text: string, baseIds: readonly string[] = BASE_PRESET_IDS): PaletteScheme {
  let raw: unknown
  try {
    raw = JSON.parse(text)
  } catch {
    throw new Error('the scheme record is not valid JSON')
  }
  if (typeof raw !== 'object' || raw === null || Array.isArray(raw)) throw new Error('the scheme record is not an object')
  const record = raw as Record<string, unknown>
  if (!isSchemeId(record.id)) throw new Error('the scheme id is not 1-24 lowercase letters, digits or hyphens')
  const id = record.id
  const base = typeof record.base === 'string' ? record.base : BASE_PRESET_ID
  if (!baseIds.includes(base)) throw new Error('the scheme base is not a known preset')
  const scheme: PaletteScheme = { id, name: normalizeSchemeName(record.name), base }
  if (record.accent !== undefined) {
    if (!isHexColor(record.accent)) throw new Error('the accent is not a #rrggbb colour')
    scheme.accent = record.accent.toLowerCase()
  }
  const background = readPair(record.background, 'background')
  if (background) scheme.background = background
  const textPair = readPair(record.text, 'text')
  if (textPair) scheme.text = textPair
  const code = readPair(record.code, 'code')
  if (code) scheme.code = code
  const link = readPair(record.link, 'link')
  if (link) scheme.link = link
  if (record.edges !== undefined) {
    if (record.edges !== 'highlight' && record.edges !== 'surface') throw new Error('edges is not one of highlight, surface')
    scheme.edges = record.edges
  }
  return scheme
}

/** Serialise a scheme into its stable persisted form. */
export function serializeScheme(scheme: PaletteScheme): string {
  const record: Record<string, unknown> = { id: scheme.id, name: scheme.name, base: scheme.base }
  if (scheme.accent) record.accent = scheme.accent
  if (scheme.background) record.background = scheme.background
  if (scheme.text) record.text = scheme.text
  if (scheme.code) record.code = scheme.code
  if (scheme.link) record.link = scheme.link
  if (scheme.edges) record.edges = scheme.edges
  return JSON.stringify(record)
}

/**
 * Normalise a stored list of scheme rows.
 *
 * Invalid rows are dropped instead of failing the whole list, duplicate ids keep
 * the first record, and the list is capped at {@link SCHEME_LIMIT}. `dropped`
 * counts rows that could not be read and `overflow` counts valid rows that did
 * not fit, so settings can report the two situations separately.
 */
export function normalizeSchemeList(
  rows: readonly unknown[],
  baseIds: readonly string[] = BASE_PRESET_IDS,
): { schemes: PaletteScheme[]; dropped: number; overflow: number } {
  const schemes: PaletteScheme[] = []
  const seen = new Set<string>()
  let dropped = 0
  let overflow = 0
  for (const row of rows) {
    if (row === null || row === undefined) continue
    let parsed: PaletteScheme
    try {
      const text = typeof row === 'string' ? row : JSON.stringify(row)
      parsed = parseScheme(text, baseIds)
    } catch {
      dropped += 1
      continue
    }
    if (seen.has(parsed.id)) {
      dropped += 1
      continue
    }
    if (schemes.length >= SCHEME_LIMIT) {
      overflow += 1
      continue
    }
    seen.add(parsed.id)
    schemes.push(parsed)
  }
  return { schemes, dropped, overflow }
}

/** Build a fresh scheme that only carries an id, a name and a base. */
export function createScheme(
  id: string,
  name: string,
  base: string = BASE_PRESET_ID,
  existing: readonly PaletteScheme[] = [],
): PaletteScheme {
  return { id: makeUniqueId(id, existing.map((scheme) => scheme.id)), name: normalizeSchemeName(name), base }
}

/** Turn arbitrary text into an id-shaped slug. */
export function slugify(value: string, fallback = 'scheme'): string {
  const slug = value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+/, '')
    .replace(/-+$/, '')
    .slice(0, SCHEME_ID_MAX)
  return isSchemeId(slug) ? slug : fallback
}

/** Make an id that no scheme in `existing` uses yet. */
export function makeUniqueId(preferred: string, existing: readonly string[] = []): string {
  const base = slugify(preferred)
  if (!existing.includes(base)) return base
  for (let index = 2; index < 100; index += 1) {
    const suffix = `-${index}`
    const candidate = base.slice(0, SCHEME_ID_MAX - suffix.length) + suffix
    if (!existing.includes(candidate)) return candidate
  }
  return `${base.slice(0, SCHEME_ID_MAX - 6)}-${Date.now().toString(36).slice(-4)}`
}

/** Create a scheme id for a new record that derives from a display name. */
export function newSchemeId(name: string, existing: readonly PaletteScheme[] = []): string {
  return makeUniqueId(name.length > 0 ? name : 'scheme', existing.map((scheme) => scheme.id))
}

/** Copy a scheme under a new id and name, keeping every colour override. */
export function duplicateScheme(scheme: PaletteScheme, name: string, existing: readonly PaletteScheme[] = []): PaletteScheme {
  return { ...scheme, id: newSchemeId(name, existing), name: normalizeSchemeName(name) }
}

/** Rename a scheme, returning a new list; unknown ids leave the list untouched. */
export function renameScheme(schemes: readonly PaletteScheme[], id: string, name: string): PaletteScheme[] {
  const next = normalizeSchemeName(name)
  return schemes.map((scheme) => (scheme.id === id ? { ...scheme, name: next } : scheme))
}

/** Remove a scheme, returning a new list. */
export function deleteScheme(schemes: readonly PaletteScheme[], id: string): PaletteScheme[] {
  return schemes.filter((scheme) => scheme.id !== id)
}

/** Find a scheme by id. */
export function findScheme(schemes: readonly PaletteScheme[], id: string): PaletteScheme | undefined {
  return schemes.find((scheme) => scheme.id === id)
}

/** Number of colour overrides a scheme actually carries. */
export function overrideCount(scheme: PaletteScheme): number {
  let count = 0
  for (const field of SCHEME_COLOR_FIELDS) {
    if (scheme[field] !== undefined) count += 1
  }
  if (scheme.edges !== undefined) count += 1
  return count
}
