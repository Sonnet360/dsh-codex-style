/**
 * Persisted settings of DSH Codex Style.
 *
 * The plugin's configuration is a flat, strictly validated record: the host
 * settings document stores it, the browser form edits it field by field, and
 * every read repairs whatever the document happens to contain. A damaged row
 * never blocks the settings page — it is dropped and reported as a warning.
 */
import {
  DEFAULT_SCHEME_NAME,
  SCHEME_LIMIT,
  deleteScheme,
  duplicateScheme,
  findScheme,
  normalizeSchemeList,
  normalizeSchemeName,
  parseScheme,
  renameScheme,
  newSchemeId,
  createScheme,
  serializeScheme,
  type ColorPair,
  type Edges,
  type PaletteScheme,
} from './scheme.ts'
import {
  FALLBACK_LANGUAGE,
  normalizeLanguagePreference,
  type LanguagePreference,
} from '../i18n/locale.ts'
import { isHexColor } from './color.ts'

/** Id of the built-in palette, which cannot be deleted. */
export const BUILTIN_SCHEME_ID = ''

/** Why one stored value had to be discarded or replaced. */
export interface SettingsWarning {
  /** Field that had to be repaired. */
  field: 'language' | 'schemes' | 'activeScheme'
  /** Machine-readable reason. */
  reason: 'invalid' | 'dropped-rows' | 'unknown-scheme' | 'limit'
}

/** The repaired, ready-to-use settings snapshot. */
export interface CodexSettings {
  /** Interface language choice. */
  language: LanguagePreference
  /** Stored custom schemes, in display order. */
  schemes: PaletteScheme[]
  /** Selected scheme id; empty selects the built-in Codex palette. */
  activeScheme: string
}

/** What an empty profile starts with. */
export const DEFAULT_SETTINGS: CodexSettings = {
  language: 'system',
  schemes: [],
  activeScheme: BUILTIN_SCHEME_ID,
}

/** The name shown for the built-in palette when no scheme is selected. */
export { DEFAULT_SCHEME_NAME }

/** Translate a raw configuration value into settings, repairing invalid parts. */
export function parseSettings(raw: unknown): { settings: CodexSettings; warnings: SettingsWarning[] } {
  const warnings: SettingsWarning[] = []
  const record = typeof raw === 'object' && raw !== null && !Array.isArray(raw) ? raw as Record<string, unknown> : {}

  let language: LanguagePreference = 'system'
  if (record.language !== undefined) {
    language = normalizeLanguagePreference(record.language)
    if (language !== record.language) warnings.push({ field: 'language', reason: 'invalid' })
  }

  const rows = Array.isArray(record.schemes) ? record.schemes : []
  if (record.schemes !== undefined && !Array.isArray(record.schemes)) {
    warnings.push({ field: 'schemes', reason: 'invalid' })
  }
  const { schemes, dropped, overflow } = normalizeSchemeList(rows)
  if (dropped > 0) warnings.push({ field: 'schemes', reason: 'dropped-rows' })
  if (overflow > 0) warnings.push({ field: 'schemes', reason: 'limit' })

  let activeScheme = typeof record.activeScheme === 'string' ? record.activeScheme : BUILTIN_SCHEME_ID
  if (activeScheme !== BUILTIN_SCHEME_ID && findScheme(schemes, activeScheme) === undefined) {
    warnings.push({ field: 'activeScheme', reason: 'unknown-scheme' })
    activeScheme = BUILTIN_SCHEME_ID
  }

  return { settings: { language, schemes, activeScheme }, warnings }
}

/** Serialise the scheme list for persistence. */
export function serializeSchemes(schemes: readonly PaletteScheme[]): string[] {
  return schemes.map(serializeScheme)
}

/** The custom scheme that is currently selected, if any. */
export function activeScheme(settings: CodexSettings): PaletteScheme | undefined {
  return findScheme(settings.schemes, settings.activeScheme)
}

/** Select a scheme id, rejecting ids that are not the built-in palette or a stored scheme. */
export function selectScheme(settings: CodexSettings, id: string): CodexSettings {
  if (id !== BUILTIN_SCHEME_ID && findScheme(settings.schemes, id) === undefined) return settings
  return { ...settings, activeScheme: id }
}

/** Add a scheme derived from the built-in palette and select it. */
export function addScheme(settings: CodexSettings, name: string): CodexSettings {
  if (settings.schemes.length >= SCHEME_LIMIT) return settings
  const id = newSchemeId(name.length > 0 ? name : DEFAULT_SCHEME_NAME, settings.schemes)
  const scheme = createScheme(id, name.length > 0 ? name : DEFAULT_SCHEME_NAME)
  return { ...settings, schemes: [...settings.schemes, scheme], activeScheme: scheme.id }
}

/** Duplicate a stored scheme, appending the copy and selecting it. */
export function copyScheme(settings: CodexSettings, id: string, name: string): CodexSettings {
  const source = findScheme(settings.schemes, id)
  if (source === undefined || settings.schemes.length >= SCHEME_LIMIT) return settings
  const copy = duplicateScheme(source, name, settings.schemes)
  return { ...settings, schemes: [...settings.schemes, copy], activeScheme: copy.id }
}

/** Rename a stored scheme. */
export function renameStoredScheme(settings: CodexSettings, id: string, name: string): CodexSettings {
  if (normalizeSchemeName(name).length === 0) return settings
  return { ...settings, schemes: renameScheme(settings.schemes, id, name) }
}

/** Delete a stored scheme; deleting the selected one falls back to the built-in palette. */
export function removeScheme(settings: CodexSettings, id: string): CodexSettings {
  const schemes = deleteScheme(settings.schemes, id)
  if (schemes.length === settings.schemes.length) return settings
  return {
    ...settings,
    schemes,
    activeScheme: settings.activeScheme === id ? BUILTIN_SCHEME_ID : settings.activeScheme,
  }
}

/** Replace one colour of a stored scheme. */
export function setSchemeColor(
  settings: CodexSettings,
  id: string,
  field: 'accent',
  value: string | undefined,
): CodexSettings
export function setSchemeColor(
  settings: CodexSettings,
  id: string,
  field: 'background' | 'text' | 'code' | 'link',
  value: ColorPair | undefined,
): CodexSettings
export function setSchemeColor(
  settings: CodexSettings,
  id: string,
  field: 'accent' | 'background' | 'text' | 'code' | 'link',
  value: string | ColorPair | undefined,
): CodexSettings {
  if (value !== undefined) {
    if (typeof value === 'string' ? !isHexColor(value) : !(isHexColor(value.light) && isHexColor(value.dark))) {
      return settings
    }
  }
  return {
    ...settings,
    schemes: settings.schemes.map((scheme) => {
      if (scheme.id !== id) return scheme
      const next: PaletteScheme = { ...scheme }
      const slots = next as unknown as Record<string, string | ColorPair | undefined>
      if (value === undefined) delete slots[field]
      else slots[field] = value
      return next
    }),
  }
}

/** Set or clear the separator treatment of a stored scheme. */
export function setSchemeEdges(settings: CodexSettings, id: string, edges: Edges | undefined): CodexSettings {
  return {
    ...settings,
    schemes: settings.schemes.map((scheme) => {
      if (scheme.id !== id) return scheme
      const next: PaletteScheme = { ...scheme }
      if (edges === undefined) delete next.edges
      else next.edges = edges
      return next
    }),
  }
}

/** Drop every colour override of a scheme, restoring the built-in Codex palette. */
export function resetSchemeColors(settings: CodexSettings, id: string): CodexSettings {
  return {
    ...settings,
    schemes: settings.schemes.map((scheme) => {
      if (scheme.id !== id) return scheme
      return { id: scheme.id, name: scheme.name, base: scheme.base }
    }),
  }
}

/** Validate one persisted scheme row and return it, or undefined when invalid. */
export function parseStoredScheme(text: unknown): PaletteScheme | undefined {
  if (typeof text !== 'string') return undefined
  try {
    return parseScheme(text)
  } catch {
    return undefined
  }
}

/** The language a settings snapshot resolves to before host detection is known. */
export function languageOrDefault(settings: CodexSettings): LanguagePreference | typeof FALLBACK_LANGUAGE {
  return settings.language === 'system' ? FALLBACK_LANGUAGE : settings.language
}
