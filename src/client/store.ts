/**
 * The reactive state behind the DSH Codex Style settings page.
 *
 * The store owns three sources of truth and keeps them coherent:
 *  - the persisted plugin configuration (through the host settings form),
 *  - the host theme preference (light / dark / system),
 *  - the host interface locale, used for automatic language detection.
 *
 * Every mutation is written back to the profile through the settings form, so
 * the choice survives a restart. Token overrides are pushed to the host theme
 * service as one layer and are recomputed whenever the palette changes.
 *
 * The store is written against small structural interfaces rather than the
 * concrete host services, so its behaviour can be unit-tested with fakes.
 */
import { isHexColor } from '../core/color.ts'
import {
  BUILTIN_SCHEME_ID,
  addScheme,
  copyScheme,
  parseSettings,
  removeScheme,
  renameStoredScheme,
  resetSchemeColors,
  selectScheme,
  serializeSchemes,
  setSchemeColor,
  setSchemeEdges,
  type CodexSettings,
  type SettingsWarning,
} from '../core/settings.ts'
import { SCHEME_LIMIT, normalizeSchemeName, type ColorPair, type Edges, type PaletteScheme } from '../core/scheme.ts'
import type { TranslationKey } from '../i18n/dictionaries.ts'
import {
  FALLBACK_LANGUAGE,
  normalizeLanguagePreference,
  resolveLanguage,
  type Language,
  type LanguagePreference,
} from '../i18n/locale.ts'
import { allOverrides, type TokenOverrides } from '../theme/theme.ts'

/** Row id of the plugin in the profile patch; also the settings form id. */
export const SETTINGS_FORM_ID = 'ui-skin-codex-style'

/** Source key of the token override layer. */
export const TOKEN_SOURCE = 'dsh-codex-style.tokens'

/** Body attribute marking the plugin as active, valued with the color scheme. */
export const BODY_ATTRIBUTE = 'data-dsh-codex-style'

/** Settings form snapshot, narrowed to the fields this plugin reads. */
export interface ConfigFormSnapshot {
  status: 'loading' | 'ready' | 'unavailable'
  value: unknown
  revision: number
  writable: boolean
}

/** The part of `ctx.configForms.get()` used by the store. */
export interface ConfigFormLike {
  getSnapshot: () => ConfigFormSnapshot
  subscribe: (listener: () => void) => () => void
  set: (field: string, value: unknown) => Promise<boolean>
}

/** The part of the host theme service used by the store. */
export interface ThemeLike {
  getTheme: () => { preference: string; active?: { colorScheme?: 'light' | 'dark' } }
  setTheme: (id: string) => unknown
  overrideTokens: (source: string, tokens: TokenOverrides) => () => void
}

/** The part of the host locale service used by the store. */
export interface LocaleLike {
  getSnapshot: () => { active: string | null }
  subscribe: (listener: () => void) => () => void
}

/** Dependencies of a store instance. */
export interface StoreDeps {
  /** Settings form, or null when the form service is unavailable. */
  form: ConfigFormLike | null
  /** Theme service, or null when the host exposes none. */
  theme: ThemeLike | null
  /** Locale service, or null when the host exposes none. */
  locale: LocaleLike | null
  /** Ordered browser languages, used only when no host locale is available. */
  navigatorLanguages?: readonly string[]
}

/** Appearance chosen in the plugin, mirroring the host theme preference. */
export type AppearancePreference = 'light' | 'dark' | 'system'

/** A short confirmation shown after a successful change. */
export type CodexNotice =
  | { kind: 'appearance'; appearance: AppearancePreference }
  | { kind: 'language' }
  | { kind: 'scheme'; action: 'created' | 'duplicated' | 'renamed' | 'deleted' | 'reset'; name: string }

/** Everything the settings page renders. */
export interface CodexStoreState {
  /** Whether the settings form is usable. */
  status: 'loading' | 'ready' | 'unavailable'
  /** Whether the form accepts writes. */
  writable: boolean
  /** Repaired persisted settings. */
  settings: CodexSettings
  /** The selected custom scheme, when one is selected. */
  scheme: PaletteScheme | undefined
  /** Language preference stored in the plugin (system or an explicit tag). */
  languagePreference: LanguagePreference
  /** Language actually rendered. */
  language: Language
  /** Host theme preference. */
  appearance: AppearancePreference
  /** Appearance the host is painting right now. */
  colorScheme: 'light' | 'dark'
  /** Repairs performed while reading the stored settings. */
  warnings: SettingsWarning[]
  /** Last user-facing error, cleared by the next successful write. */
  error: TranslationKey | null
  /** Last confirmation, cleared by the page or by the next change. */
  notice: CodexNotice | null
  /** Whether a write is in flight. */
  busy: boolean
}

/** The public store surface. */
export interface CodexStore {
  getSnapshot: () => CodexStoreState
  subscribe: (listener: () => void) => () => void
  /** Re-read the host theme snapshot (call on `theme/change`). */
  syncTheme: () => void
  /** Change the interface language. */
  setLanguage: (preference: LanguagePreference) => void
  /** Change the appearance preference. */
  setAppearance: (preference: AppearancePreference) => void
  /** Select the built-in palette or one stored scheme. */
  selectScheme: (id: string) => void
  /** Create a scheme, name it, and select it. */
  createScheme: (name: string) => void
  /** Duplicate a scheme, naming the copy, and select it. */
  duplicateScheme: (id: string, name: string) => void
  /** Rename a stored scheme. */
  renameScheme: (id: string, name: string) => void
  /** Delete a stored scheme. */
  deleteScheme: (id: string) => void
  /** Set the single-colour accent override. */
  setAccent: (id: string, value: string | undefined) => void
  /** Set one half of a paired colour override. */
  setColor: (id: string, field: 'background' | 'text' | 'code' | 'link', mode: 'light' | 'dark', value: string | undefined) => void
  /** Set or clear the separator treatment. */
  setEdges: (id: string, edges: Edges | undefined) => void
  /** Drop every colour override of a scheme. */
  resetColors: (id: string) => void
  /** Clear the current error message. */
  dismissError: () => void
  /** Clear the current confirmation. */
  dismissNotice: () => void
  /** Unsubscribe from host services and retract the plugin's contributions. */
  dispose: () => void
}

/** Report whether a preference value is one of the three appearance choices. */
export function isAppearancePreference(value: unknown): value is AppearancePreference {
  return value === 'light' || value === 'dark' || value === 'system'
}

/** Resolve the appearance preference out of a host theme snapshot. */
function appearanceOf(preference: string): AppearancePreference {
  return isAppearancePreference(preference) ? preference : 'system'
}

/** Resolve the painted color scheme out of a host theme snapshot. */
function colorSchemeOf(snapshot: { preference: string; active?: { colorScheme?: 'light' | 'dark' } }): 'light' | 'dark' {
  if (snapshot.active?.colorScheme === 'dark') return 'dark'
  if (snapshot.active?.colorScheme === 'light') return 'light'
  return snapshot.preference === 'dark' ? 'dark' : 'light'
}

/** Detect the interface language from the plugin preference and host locale. */
export function detectLanguage(
  preference: LanguagePreference,
  hostActive: string | undefined,
  navigatorLanguages: readonly string[] | undefined,
): Language {
  return resolveLanguage(preference, {
    host: hostActive,
    navigator: navigatorLanguages,
  })
}

/** Create a store bound to the host services. */
export function createCodexStore(deps: StoreDeps): CodexStore {
  const listeners = new Set<() => void>()
  let themeDisposer: (() => void) | null = null
  let overrideJson = ''
  let state: CodexStoreState = buildState()

  function hostTheme(): { preference: string; active?: { colorScheme?: 'light' | 'dark' } } {
    try {
      return deps.theme === null ? { preference: 'system', active: { colorScheme: 'light' } } : deps.theme.getTheme()
    } catch {
      return { preference: 'system', active: { colorScheme: 'light' } }
    }
  }

  function hostLanguage(): string | undefined {
    if (deps.locale === null) return undefined
    try {
      return deps.locale.getSnapshot().active ?? undefined
    } catch {
      return undefined
    }
  }

  function buildState(): CodexStoreState {
    const snapshot = deps.form === null
      ? { status: 'unavailable' as const, value: {}, revision: 0, writable: false }
      : deps.form.getSnapshot()
    const parsed = parseSettings(snapshot.value)
    const theme = hostTheme()
    const languagePreference = parsed.settings.language
    return {
      status: snapshot.status,
      writable: snapshot.writable,
      settings: parsed.settings,
      scheme: parsed.settings.schemes.find((candidate) => candidate.id === parsed.settings.activeScheme),
      languagePreference,
      language: detectLanguage(languagePreference, hostLanguage(), deps.navigatorLanguages),
      appearance: appearanceOf(theme.preference),
      colorScheme: colorSchemeOf(theme),
      warnings: parsed.warnings,
      error: null,
      notice: null,
      busy: false,
    }
  }

  function publish(next: CodexStoreState): void {
    state = next
    applyTheme(next)
    for (const listener of [...listeners]) {
      try {
        listener()
      } catch (error) {
        console.error('dsh-codex-style: store listener failed', error)
      }
    }
  }

  function patch(changes: Partial<CodexStoreState>): void {
    publish({ ...state, ...changes })
  }

  /** Push the palette of the selected scheme to the host theme service. */
  function applyTheme(current: CodexStoreState): void {
    if (deps.theme === null) return
    const overrides = allOverrides(current.scheme)
    const json = JSON.stringify(overrides)
    if (json !== overrideJson) {
      // Claim the layer before touching the service: both the disposer and the
      // registration publish a theme change, and our own change listener
      // re-enters this function. Without the claim that re-entry re-registers
      // forever and blows the stack.
      overrideJson = json
      const previous = themeDisposer
      themeDisposer = null
      try {
        previous?.()
        themeDisposer = deps.theme.overrideTokens(TOKEN_SOURCE, overrides)
      } catch (error) {
        overrideJson = ''
        console.error('dsh-codex-style: could not register token overrides', error instanceof Error ? error.message : String(error))
      }
    }
    if (typeof document !== 'undefined') {
      document.body.setAttribute(BODY_ATTRIBUTE, current.colorScheme)
    }
  }

  /** Write changed fields to the settings form. */
  async function commit(next: CodexSettings): Promise<void> {
    if (deps.form === null || !state.writable) {
      patch({ error: 'error.saveFailed' })
      return
    }
    const previous = state.settings
    patch({ busy: true, error: null, settings: next, scheme: next.schemes.find((item) => item.id === next.activeScheme) })
    try {
      if (next.language !== previous.language) {
        if (!(await deps.form.set('language', next.language))) throw new Error('write refused')
      }
      if (next.schemes !== previous.schemes) {
        if (!(await deps.form.set('schemes', serializeSchemes(next.schemes)))) throw new Error('write refused')
      }
      if (next.activeScheme !== previous.activeScheme) {
        if (!(await deps.form.set('activeScheme', next.activeScheme))) throw new Error('write refused')
      }
      patch({ busy: false })
    } catch (error) {
      console.error('dsh-codex-style: settings write failed', error)
      // A refused write leaves the stored value in place, so the optimistic
      // state is rolled back to whatever the form last reported.
      publish({
        ...state,
        busy: false,
        error: 'error.saveFailed',
        settings: previous,
        scheme: previous.schemes.find((item) => item.id === previous.activeScheme),
      })
    }
  }

  /** Mutate the settings with an optimistic update. */
  function mutate(transform: (settings: CodexSettings) => CodexSettings): void {
    const next = transform(state.settings)
    if (next === state.settings) return
    void commit(next)
  }

  const unsubscribeForm = deps.form === null ? null : deps.form.subscribe(() => {
    const snapshot = deps.form === null ? null : deps.form.getSnapshot()
    if (snapshot === null) return
    const parsed = parseSettings(snapshot.value)
    const theme = hostTheme()
    publish({
      ...state,
      status: snapshot.status,
      writable: snapshot.writable,
      settings: parsed.settings,
      scheme: parsed.settings.schemes.find((candidate) => candidate.id === parsed.settings.activeScheme),
      languagePreference: parsed.settings.language,
      language: detectLanguage(parsed.settings.language, hostLanguage(), deps.navigatorLanguages),
      appearance: appearanceOf(theme.preference),
      colorScheme: colorSchemeOf(theme),
      warnings: parsed.warnings,
    })
  })

  const unsubscribeLocale = deps.locale === null ? null : deps.locale.subscribe(() => {
    publish({ ...state, language: detectLanguage(state.languagePreference, hostLanguage(), deps.navigatorLanguages) })
  })

  // Paint the initial palette immediately, before the page is ever opened.
  applyTheme(state)

  /** Drop the host subscriptions and the DOM attribute this store owns. */
  function dispose(): void {
    unsubscribeForm?.()
    unsubscribeLocale?.()
    themeDisposer?.()
    themeDisposer = null
    overrideJson = ''
    listeners.clear()
    if (typeof document !== 'undefined') document.body.removeAttribute(BODY_ATTRIBUTE)
  }

  return {
    getSnapshot: () => state,
    subscribe: (listener) => {
      listeners.add(listener)
      return () => {
        listeners.delete(listener)
      }
    },
    syncTheme: () => {
      const theme = hostTheme()
      publish({ ...state, appearance: appearanceOf(theme.preference), colorScheme: colorSchemeOf(theme) })
    },
    setLanguage: (preference) => {
      const normalized = normalizeLanguagePreference(preference)
      if (state.languagePreference === normalized) return
      patch({
        languagePreference: normalized,
        language: detectLanguage(normalized, hostLanguage(), deps.navigatorLanguages),
        notice: { kind: 'language' },
      })
      mutate((settings) => ({ ...settings, language: normalized }))
    },
    setAppearance: (preference) => {
      if (deps.theme === null) {
        patch({ error: 'theme.unavailable' })
        return
      }
      try {
        deps.theme.setTheme(preference)
        const theme = hostTheme()
        const nextAppearance = appearanceOf(theme.preference)
        publish({
          ...state,
          appearance: nextAppearance,
          colorScheme: colorSchemeOf(theme),
          notice: { kind: 'appearance', appearance: nextAppearance },
        })
      } catch (error) {
        console.error('dsh-codex-style: could not switch theme', error)
        patch({ error: 'theme.unavailable' })
      }
    },
    selectScheme: (id) => {
      mutate((settings) => selectScheme(settings, id))
    },
    createScheme: (name) => {
      if (state.settings.schemes.length >= SCHEME_LIMIT) {
        patch({ error: 'scheme.error.limit' })
        return
      }
      const normalized = normalizeSchemeName(name)
      patch({ notice: { kind: 'scheme', action: 'created', name: normalized } })
      mutate((settings) => addScheme(settings, name))
    },
    duplicateScheme: (id, name) => {
      if (state.settings.schemes.length >= SCHEME_LIMIT) {
        patch({ error: 'scheme.error.limit' })
        return
      }
      patch({ notice: { kind: 'scheme', action: 'duplicated', name: normalizeSchemeName(name) } })
      mutate((settings) => copyScheme(settings, id, name))
    },
    renameScheme: (id, name) => {
      if (normalizeSchemeName(name).length === 0) {
        patch({ error: 'scheme.error.name' })
        return
      }
      patch({ notice: { kind: 'scheme', action: 'renamed', name: normalizeSchemeName(name) } })
      mutate((settings) => renameStoredScheme(settings, id, name))
    },
    deleteScheme: (id) => {
      const target = state.settings.schemes.find((candidate) => candidate.id === id)
      if (target !== undefined) patch({ notice: { kind: 'scheme', action: 'deleted', name: target.name } })
      mutate((settings) => removeScheme(settings, id))
    },
    setAccent: (id, value) => {
      if (value !== undefined && !isHexColor(value)) {
        patch({ error: 'scheme.error.color' })
        return
      }
      mutate((settings) => setSchemeColor(settings, id, 'accent', value))
    },
    setColor: (id, field, mode, value) => {
      if (value !== undefined && !isHexColor(value)) {
        patch({ error: 'scheme.error.color' })
        return
      }
      const scheme = state.settings.schemes.find((candidate) => candidate.id === id)
      const current: ColorPair | undefined = scheme?.[field]
      if (value === undefined) {
        // Both halves of a pair are required, so clearing either one drops the
        // override entirely and the derived palette takes over again.
        mutate((settings) => setSchemeColor(settings, id, field, undefined))
        return
      }
      const base = current ?? { light: '#ffffff', dark: '#181818' }
      mutate((settings) => setSchemeColor(settings, id, field, { ...base, [mode]: value }))
    },
    setEdges: (id, edges) => {
      mutate((settings) => setSchemeEdges(settings, id, edges))
    },
    resetColors: (id) => {
      const target = state.settings.schemes.find((candidate) => candidate.id === id)
      if (target !== undefined) patch({ notice: { kind: 'scheme', action: 'reset', name: target.name } })
      mutate((settings) => resetSchemeColors(settings, id))
    },
    dismissError: () => {
      if (state.error !== null) patch({ error: null })
    },
    dismissNotice: () => {
      if (state.notice !== null) patch({ notice: null })
    },
    dispose,
  }
}

/** The fallback language reported before any locale is known. */
export const FALLBACK: Language = FALLBACK_LANGUAGE
