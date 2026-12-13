/**
 * DSH Codex Style — browser half.
 *
 * The module registers three things with the client:
 *  1. one permanent token-override layer, so the host light appearance paints
 *     Codex Light and the host dark appearance paints Codex Dark;
 *  2. the stylesheet that gives the theme its own component shapes (radii,
 *     hairlines, composer, cards) on top of those tokens;
 *  3. the "Codex Style" settings section, which drives appearance, interface
 *     language and the custom colour schemes.
 *
 * The host owns the appearance preference (light / dark / system), so switching
 * goes through ctx.theme.setTheme() and the choice survives a restart without
 * this plugin storing it again. Everything else the page edits — language and
 * schemes — is stored in the plugin's own settings namespace by the store.
 */
import type { ReactElement } from 'react'
import { CodexStyleSection, type CodexLinks, type Translate } from './page.tsx'
import { STYLES } from './styles.ts'
import {
  SETTINGS_FORM_ID,
  createCodexStore,
  type CodexStore,
  type ConfigFormLike,
  type LocaleLike,
  type ThemeLike,
} from './store.ts'
import { createTranslator } from '../i18n/dictionaries.ts'

/** Locale namespace of the plugin's own strings. */
export const NS = 'dsh-codex-style'

/** Slot id of the settings section. */
export const SECTION_ID = 'codex-style'

/** Version shown in the About block; replaced at build time. */
declare const __DCS_VERSION__: string
const VERSION = typeof __DCS_VERSION__ === 'string' ? __DCS_VERSION__ : '1.0.0'

/** Release links shown in the About block. */
const LINKS: CodexLinks = {
  repository: 'https://github.com/Sonnet360/dsh-codex-style',
  issues: 'https://github.com/Sonnet360/dsh-codex-style/issues',
  market: 'https://github.com/DeepSeek-Harness/dsh-market',
}

/** Required client services. */
export const inject = ['slots', 'theme', 'configForms', 'locale']

/** Minimal structural view of the client root context. */
interface ClientContext {
  slots: { inject: (name: string, callback: () => unknown) => unknown; register: (options: Record<string, unknown>, component: unknown) => unknown }
  theme?: ThemeLike
  locale?: LocaleLike
  configForms?: { get: (namespace: string) => unknown }
  on?: (event: string, listener: () => void) => unknown
  effect?: (callback: () => (() => void) | void) => unknown
  logger?: { error: (...values: unknown[]) => void; warn: (...values: unknown[]) => void }
}

/** Read the browser language list for the fallback locale source. */
function navigatorLanguages(): readonly string[] {
  if (typeof navigator === 'undefined') return []
  const list = navigator.languages
  if (Array.isArray(list) && list.length > 0) return list
  return typeof navigator.language === 'string' ? [navigator.language] : []
}

/** Read the settings form, or null when the host does not expose one. */
function readForm(ctx: ClientContext): ConfigFormLike | null {
  try {
    const form = ctx.configForms?.get(SETTINGS_FORM_ID)
    if (form === undefined || form === null) return null
    const candidate = form as ConfigFormLike
    if (typeof candidate.getSnapshot !== 'function' || typeof candidate.subscribe !== 'function' || typeof candidate.set !== 'function') return null
    return candidate
  } catch (error) {
    ctx.logger?.warn('dsh-codex-style: settings form unavailable', error)
    return null
  }
}

/** Install the plugin stylesheet once, even across a hot reload. */
function installStyles(): () => void {
  if (typeof document === 'undefined') return () => {}
  document.querySelectorAll('style[data-dsh-codex-style-sheet]').forEach((node) => node.remove())
  const element = document.createElement('style')
  element.setAttribute('data-dsh-codex-style-sheet', '')
  element.textContent = STYLES
  document.head.append(element)
  return () => {
    element.remove()
  }
}

/**
 * Activate the theme.
 * @param ctx Client root context.
 */
export function apply(ctx: ClientContext): void {
  const store: CodexStore = createCodexStore({
    form: readForm(ctx),
    theme: ctx.theme ?? null,
    locale: ctx.locale ?? null,
    navigatorLanguages: navigatorLanguages(),
  })

  // The store paints the palette immediately, so the first frame after the
  // plugin activates is already Codex Light or Codex Dark.
  const translate: Translate = (key, values) => createTranslator(store.getSnapshot().language).t(key, values)

  const disposeStyles = installStyles()
  const disposeStore = () => {
    disposeStyles()
    store.dispose()
  }

  if (typeof ctx.effect === 'function') {
    ctx.effect(() => disposeStore)
  } else if (typeof window !== 'undefined') {
    window.addEventListener('pagehide', disposeStore, { once: true })
  }

  // The host keeps the appearance preference, so a system switch (or one made
  // from the host's own settings row) has to be mirrored into the page state.
  if (typeof ctx.on === 'function') {
    try {
      ctx.on('theme/change', () => store.syncTheme())
    } catch (error) {
      ctx.logger?.warn('dsh-codex-style: could not follow theme changes', error)
    }
  }

  ctx.slots.inject('settings.section', () =>
    ctx.slots.register({
      name: 'settings.section',
      id: SECTION_ID,
      order: 30,
      locale: NS,
      label: () => translate('nav.title'),
      inject: (): Record<string, unknown> => ({
        store,
        t: translate,
        version: VERSION,
        links: LINKS,
      }),
    }, CodexStyleSection),
  )
}

/** Type guard used by the host while mounting the section. */
export type SectionComponent = (props: Record<string, unknown>) => ReactElement
