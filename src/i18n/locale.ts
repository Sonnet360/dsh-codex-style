/**
 * Language resolution for DSH Codex Style.
 *
 * The plugin does not rely on `navigator.language` alone: DeepSeek Harness
 * publishes the interface locale through several sources which are tried in a
 * fixed priority order. Unsupported languages fall back to Simplified Chinese
 * because Chinese readers are the primary audience of this plugin.
 */

/** Every interface language the plugin ships. */
export type Language = 'zh-CN' | 'en'

/** The persisted language choice. */
export type LanguagePreference = 'system' | Language

/** All accepted preference values, in display order. */
export const LANGUAGE_PREFERENCES: readonly LanguagePreference[] = ['system', 'zh-CN', 'en']

/** Simplified Chinese is the documented fallback. */
export const FALLBACK_LANGUAGE: Language = 'zh-CN'

/** Locale sources, most authoritative first. */
export interface LocaleSources {
  /** The host interface locale, e.g. `ctx.locale.getLocale()` or `<html lang>`. */
  host?: string | null
  /** Native-shell locale handed over through `window.__DSH_LOCALE__`. */
  bridge?: string | null
  /** Ordered browser languages, e.g. `navigator.languages`. */
  navigator?: readonly string[] | null
  /** Operating-system locale when the host exposes one. */
  system?: string | null
}

/** Canonicalise a raw locale tag: trim, lowercase, `_` to `-`. */
export function normalizeLocaleTag(raw: unknown): string | null {
  if (typeof raw !== 'string') return null
  const tag = raw.trim().toLowerCase().replace(/_/g, '-')
  if (tag.length === 0) return null
  return tag
}

/** Map a locale tag onto a supported language, or null when unsupported. */
export function matchLanguage(raw: unknown): Language | null {
  const tag = normalizeLocaleTag(raw)
  if (tag === null) return null
  // Strip an encoding suffix such as `utf-8`.
  const clean = tag.split('.')[0] ?? tag
  const primary = clean.split('-')[0] ?? clean
  if (primary === 'zh') return 'zh-CN'
  if (primary === 'en') return 'en'
  return null
}

/** Whether the value is an accepted language preference. */
export function isLanguagePreference(value: unknown): value is LanguagePreference {
  return value === 'system' || value === 'zh-CN' || value === 'en'
}

/** Coerce stored settings into an accepted preference. */
export function normalizeLanguagePreference(value: unknown): LanguagePreference {
  return isLanguagePreference(value) ? value : 'system'
}

/**
 * The interface language for one snapshot of the environment.
 *
 * A manual choice wins. Otherwise the host locale, the native bridge locale,
 * the operating-system locale and the browser languages are consulted in that
 * order; the first supported match decides. When nothing matches, Simplified
 * Chinese is used.
 */
export function resolveLanguage(preference: LanguagePreference, sources: LocaleSources = {}): Language {
  if (preference !== 'system') return preference

  const candidates: string[] = []
  const push = (value: string | null | undefined): void => {
    const tag = normalizeLocaleTag(value)
    if (tag !== null) candidates.push(tag)
  }
  push(sources.host)
  push(sources.bridge)
  push(sources.system)
  if (Array.isArray(sources.navigator)) {
    for (const tag of sources.navigator) push(tag)
  }

  for (const candidate of candidates) {
    const language = matchLanguage(candidate)
    if (language !== null) return language
  }
  return FALLBACK_LANGUAGE
}

/** Human label for a language in its own script. */
export const LANGUAGE_LABELS: Record<Language, string> = {
  'zh-CN': '简体中文',
  en: 'English',
}

/** Every language tag that resolves to a given interface language, for display. */
export function isEligiblePreference(value: LanguagePreference): boolean {
  return LANGUAGE_PREFERENCES.includes(value)
}
