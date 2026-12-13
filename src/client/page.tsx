/**
 * The settings page of DSH Codex Style.
 *
 * The page is deliberately host-agnostic: it receives the store, the
 * translator for the *resolved* plugin language and the release links as props,
 * so the interface language can follow the plugin's own preference instead of
 * the host locale, and the same component can be exercised by tests.
 *
 * Everything visible is drawn from host alias tokens, so the page follows the
 * Codex Light / Codex Dark palette automatically when the theme changes.
 */
import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from 'react'
import type { CSSProperties, KeyboardEvent as ReactKeyboardEvent, ReactElement, RefObject } from 'react'
import { createPortal } from 'react-dom'
import { SCHEME_LIMIT, type Edges, type PaletteScheme } from '../core/scheme.ts'
import { BUILTIN_SCHEME_ID } from '../core/settings.ts'
import type { TranslationKey } from '../i18n/dictionaries.ts'
import { CODEX_SEEDS, tokenOverrides } from '../theme/theme.ts'
import type { AppearancePreference, CodexNotice, CodexStore, CodexStoreState } from './store.ts'

/** Translate a key with optional placeholders. */
export type Translate = (key: TranslationKey, values?: Record<string, string | number>) => string

/** Links shown in the about block. */
export interface CodexLinks {
  repository: string
  issues: string
  market: string
}

/** Props of the settings section. */
export interface CodexSectionProps {
  store: CodexStore
  t: Translate
  version: string
  links: CodexLinks
}

/* ------------------------------------------------------------------ preview */

/** Host tokens a preview needs, mapped to the local preview variables. */
const PREVIEW_TOKENS: ReadonlyArray<readonly [string, string]> = [
  ['--dcs-p-bg', '--dsw-alias-bg-base'],
  ['--dcs-p-side', '--dsw-specific-sidebar-fill'],
  ['--dcs-p-layer', '--dsw-alias-bg-layer-2'],
  ['--dcs-p-text', '--dsw-alias-label-primary'],
  ['--dcs-p-accent', '--dsw-alias-brand-primary'],
]

/** Build the inline preview variables for one scheme and appearance. */
function previewStyle(scheme: PaletteScheme | undefined, mode: 'light' | 'dark'): CSSProperties {
  const overrides = tokenOverrides(scheme)
  const style: Record<string, string> = {}
  for (const [variable, token] of PREVIEW_TOKENS) {
    style[variable] = overrides[token]?.[mode] ?? 'transparent'
  }
  return style as CSSProperties
}

/** The miniature window used on the appearance cards. */
function ThemePreview({ scheme, mode }: { scheme: PaletteScheme | undefined; mode: 'light' | 'dark' }): ReactElement {
  return (
    <div className="dcs-theme-preview" style={previewStyle(scheme, mode)} aria-hidden="true">
      <div className="dcs-preview-side"><span /><span /><span /></div>
      <div className="dcs-preview-main">
        <span className="dcs-preview-line" />
        <span className="dcs-preview-line is-short" />
        <span className="dcs-preview-line is-accent" />
        <span className="dcs-preview-composer" />
      </div>
    </div>
  )
}

/* ------------------------------------------------------------------- icons */

function Icon({ path, size = 14 }: { path: string; size?: number }): ReactElement {
  return (
    <svg width={size} height={size} viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
      <path d={path} />
    </svg>
  )
}

const ICONS = {
  plus: 'M8 3.25v9.5M3.25 8h9.5',
  copy: 'M5.5 5.5V3.5h7v7h-2M3.5 5.5h7v7h-7z',
  trash: 'M3.5 4.5h9M6.5 4.5V3h3v1.5M5 4.5l.5 8h5l.5-8',
  pencil: 'M3.5 12.5l7-7 2 2-7 7zM10.5 5.5l1-1',
  check: 'M3.5 8.5l3 3 6-6.5',
  close: 'M4 4l8 8M12 4l-8 8',
  external: 'M6.5 3.5h6v6M12.5 3.5L7 9M11 10.5v2H3.5V5h2',
} as const

/* ------------------------------------------------------------------- fields */

/** Expand #abc into #aabbcc, or return undefined when the text is not a colour. */
function parseHex(text: string): string | undefined {
  const value = text.trim().toLowerCase()
  if (/^#[0-9a-f]{6}$/.test(value)) return value
  if (/^#[0-9a-f]{3}$/.test(value)) {
    return '#' + value.slice(1).split('').map((character) => character + character).join('')
  }
  return undefined
}

/** The default colour of one seed, used when a scheme does not override it. */
function seedColor(field: 'background' | 'text' | 'accent' | 'code' | 'link', mode: 'light' | 'dark'): string {
  const seeds = CODEX_SEEDS[mode]
  return field === 'accent' ? CODEX_SEEDS.light.accent : seeds[field]
}

/** One editable colour: a native picker plus an editable hex value. */
function ColorField({
  t,
  label,
  field,
  mode,
  showMode = true,
  value,
  disabled,
  onChange,
  onClear,
}: {
  t: Translate
  label: string
  field: 'background' | 'text' | 'accent' | 'code' | 'link'
  mode: 'light' | 'dark'
  showMode?: boolean
  value: string | undefined
  disabled: boolean
  onChange: (next: string) => void
  onClear: () => void
}): ReactElement {
  const effective = value ?? seedColor(field, mode)
  const [text, setText] = useState(effective)
  useEffect(() => setText(effective), [effective])

  const commit = (): void => {
    const parsed = parseHex(text)
    if (parsed === undefined) {
      setText(effective)
      return
    }
    if (parsed !== value) onChange(parsed)
  }

  const keyDown = (event: ReactKeyboardEvent<HTMLInputElement>): void => {
    if (event.key === 'Enter') {
      event.preventDefault()
      commit()
      event.currentTarget.blur()
    } else if (event.key === 'Escape') {
      setText(effective)
      event.currentTarget.blur()
    }
  }

  return (
    <div className="dcs-field">
      <span className="dcs-field-label">
        {label}
        {showMode ? (
          <span className="dcs-color-mode"> · {t(mode === 'light' ? 'scheme.color.light' : 'scheme.color.dark')}</span>
        ) : null}
      </span>
      <div className="dcs-color">
        <span className="dcs-color-swatch" style={{ background: effective }}>
          <input
            type="color"
            value={effective}
            disabled={disabled}
            aria-label={t('a11y.colorInput', {
              field: label,
              appearance: t(mode === 'light' ? 'scheme.color.light' : 'scheme.color.dark'),
            })}
            onChange={(event) => onChange(event.target.value.toLowerCase())}
          />
        </span>
        <input
          className="dcs-color-hex"
          aria-label={t('a11y.colorInput', { field: label, appearance: t(mode === 'light' ? 'scheme.color.light' : 'scheme.color.dark') })}
          value={text}
          spellCheck={false}
          disabled={disabled}
          onChange={(event) => setText(event.target.value)}
          onBlur={commit}
          onKeyDown={keyDown}
        />
        {value === undefined ? null : (
          <button
            type="button"
            className="dcs-icon-button"
            title={t('scheme.reset')}
            aria-label={t('scheme.reset')}
            disabled={disabled}
            onClick={onClear}
          >
            <Icon path={ICONS.close} size={12} />
          </button>
        )}
      </div>
    </div>
  )
}

/* ------------------------------------------------------------------ dialogs */

function ConfirmDialog({
  t,
  title,
  body,
  confirmLabel,
  onCancel,
  onConfirm,
}: {
  t: Translate
  title: string
  body: string
  confirmLabel: string
  onCancel: () => void
  onConfirm: () => void
}): ReactElement {
  const cancelRef = useRef<HTMLButtonElement | null>(null)
  useEffect(() => {
    // Destructive dialogs never take the initial focus; Cancel does, so a
    // stray Enter or Space cannot delete a scheme.
    cancelRef.current?.focus()
    const onKey = (event: KeyboardEvent): void => {
      if (event.key !== 'Escape') return
      // The host closes its settings panel on Escape; keep this dialog modal.
      event.preventDefault()
      event.stopPropagation()
      onCancel()
    }
    document.addEventListener('keydown', onKey, true)
    return () => document.removeEventListener('keydown', onKey, true)
  }, [onCancel])

  // Portalled to <body>: the settings panel clips overflow, so an inline
  // backdrop would dim only the plugin column instead of the whole app.
  return createPortal(
    <div className="dcs-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) onCancel() }}>
      <div className="dcs-dialog" role="dialog" aria-modal="true" aria-label={title}>
        <h3 className="dcs-dialog-title">{title}</h3>
        <p className="dcs-dialog-body">{body}</p>
        <div className="dcs-dialog-actions">
          <button ref={cancelRef} type="button" className="dcs-button" onClick={onCancel}>{t('common.cancel')}</button>
          <button type="button" className="dcs-button is-danger" onClick={onConfirm}>{confirmLabel}</button>
        </div>
      </div>
    </div>,
    document.body,
  )
}

/* ----------------------------------------------------------------- sections */

const APPEARANCES: ReadonlyArray<{
  value: AppearancePreference
  nameKey: TranslationKey
  hintKey: TranslationKey
}> = [
  { value: 'light', nameKey: 'theme.light.name', hintKey: 'theme.light.hint' },
  { value: 'dark', nameKey: 'theme.dark.name', hintKey: 'theme.dark.hint' },
  { value: 'system', nameKey: 'theme.system.name', hintKey: 'theme.system.hint' },
]

const LANGUAGES: ReadonlyArray<{
  value: 'system' | 'zh-CN' | 'en'
  labelKey: TranslationKey
  hintKey: TranslationKey
}> = [
  { value: 'system', labelKey: 'language.system', hintKey: 'language.systemHint' },
  { value: 'zh-CN', labelKey: 'language.zh-CN', hintKey: 'language.zh-CN' },
  { value: 'en', labelKey: 'language.en', hintKey: 'language.en' },
]

/** Resolve the confirmation text of a notice. */
function noticeText(notice: CodexNotice, t: Translate): string {
  if (notice.kind === 'language') return t('language.changed')
  if (notice.kind === 'appearance') {
    const option = APPEARANCES.find((candidate) => candidate.value === notice.appearance)
    const name = option === undefined ? '' : t(option.nameKey)
    return t('theme.switched', { name })
  }
  if (notice.action === 'reset') return t('scheme.reset.done')
  const name = notice.name.length > 0 ? notice.name : t('scheme.defaultName')
  const keys: Record<Exclude<typeof notice.action, 'reset'>, TranslationKey> = {
    created: 'scheme.created',
    duplicated: 'scheme.duplicated',
    renamed: 'scheme.renamed',
    deleted: 'scheme.deleted',
  }
  return t(keys[notice.action], { name })
}

/** The whole settings page. */
export function CodexStyleSection({ store, t, version, links }: CodexSectionProps): ReactElement {
  const state: CodexStoreState = useSyncExternalStore(store.subscribe, store.getSnapshot)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [confirmDelete, setConfirmDelete] = useState<{ id: string; name: string } | null>(null)
  const nameRef = useRef<HTMLInputElement | null>(null)

  const scheme = state.scheme
  const activeId = state.settings.activeScheme
  const schemes = state.settings.schemes
  const locked = !state.writable || state.busy

  useEffect(() => {
    if (state.notice === null) return undefined
    const timer = window.setTimeout(() => store.dismissNotice(), 4000)
    return () => window.clearTimeout(timer)
  }, [state.notice, store])

  useEffect(() => {
    if (editingId !== null && editingId === activeId) nameRef.current?.focus()
  }, [editingId, activeId])

  const schemeName = useCallback(
    (candidate: PaletteScheme): string => (candidate.name.length > 0 ? candidate.name : t('scheme.builtin')),
    [t],
  )

  const create = (): void => {
    const name = t('scheme.defaultName')
    store.createScheme(name)
    setEditingId('pending')
  }

  const duplicate = (candidate: PaletteScheme): void => {
    store.duplicateScheme(candidate.id, `${schemeName(candidate)} ${t('scheme.copySuffix')}`)
  }

  const remove = (candidate: PaletteScheme): void => setConfirmDelete({ id: candidate.id, name: schemeName(candidate) })

  const editorSchema = scheme !== undefined && (editingId === scheme.id || editingId === 'pending') ? scheme : undefined

  useEffect(() => {
    if (editingId === 'pending' && scheme !== undefined) setEditingId(scheme.id)
  }, [editingId, scheme])

  const warnings = state.warnings.map((warning) => t(`warning.${warning.field}` as TranslationKey))

  if (state.status === 'unavailable') {
    return (
      <div className="dcs-page">
        <header className="dcs-head">
          <h1 className="dcs-title">{t('page.title')}</h1>
          <p className="dcs-subtitle">{t('page.subtitle')}</p>
        </header>
        <div className="dcs-alert" role="alert">
          <span className="dcs-alert-text">{t('warning.loadFailed')}</span>
        </div>
      </div>
    )
  }

  return (
    <div className="dcs-page">
      <header className="dcs-head">
        <h1 className="dcs-title">{t('page.title')}</h1>
        <p className="dcs-subtitle">{t('page.subtitle')}</p>
      </header>

      {warnings.map((text, index) => (
        <div className="dcs-notice" key={`warning-${index}`} role="status"><Icon path={ICONS.check} />{text}</div>
      ))}

      {state.error === null ? null : (
        <div className="dcs-alert" role="alert">
          <span className="dcs-alert-text">{t(state.error)}</span>
          <button type="button" className="dcs-icon-button" aria-label={t('common.close')} onClick={store.dismissError}>
            <Icon path={ICONS.close} size={12} />
          </button>
        </div>
      )}

      {state.notice === null ? null : (
        <div className="dcs-notice" role="status">
          <Icon path={ICONS.check} />
          <span>{noticeText(state.notice, t)}</span>
        </div>
      )}

      <section className="dcs-section" aria-labelledby="dcs-appearance">
        <div className="dcs-section-head">
          <h2 className="dcs-section-title" id="dcs-appearance">{t('section.appearance.title')}</h2>
          <p className="dcs-section-hint">{t('section.appearance.hint')}</p>
        </div>
        <div className="dcs-themes" role="radiogroup" aria-label={t('section.appearance.title')}>
          {APPEARANCES.map((option) => {
            const active = state.appearance === option.value
            const mode = option.value === 'system' ? state.colorScheme : option.value
            return (
              <button
                key={option.value}
                type="button"
                className={active ? 'dcs-theme is-active' : 'dcs-theme'}
                role="radio"
                aria-checked={active}
                aria-label={t('a11y.themeCard', { name: t(option.nameKey) })}
                disabled={locked}
                onClick={() => store.setAppearance(option.value)}
              >
                <ThemePreview scheme={scheme} mode={mode} />
                <div className="dcs-theme-meta">
                  <span className="dcs-theme-name">{t(option.nameKey)}</span>
                  {active ? <span className="dcs-badge">{t('theme.active')}</span> : null}
                </div>
                <p className="dcs-theme-hint">{t(option.hintKey)}</p>
              </button>
            )
          })}
        </div>
      </section>

      <section className="dcs-section" aria-labelledby="dcs-language">
        <div className="dcs-section-head">
          <h2 className="dcs-section-title" id="dcs-language">{t('section.language.title')}</h2>
          <p className="dcs-section-hint">{t('section.language.hint')}</p>
        </div>
        <div className="dcs-segmented" role="radiogroup" aria-label={t('section.language.title')}>
          {LANGUAGES.map((option) => {
            const active = state.languagePreference === option.value
            return (
              <button
                key={option.value}
                type="button"
                role="radio"
                aria-checked={active}
                title={t(option.hintKey)}
                className={active ? 'dcs-segment is-active' : 'dcs-segment'}
                disabled={locked}
                onClick={() => store.setLanguage(option.value)}
              >
                {t(option.labelKey)}
              </button>
            )
          })}
        </div>
        <p className="dcs-note">{t('language.fallbackHint')}</p>
      </section>

      <section className="dcs-section" aria-labelledby="dcs-palette">
        <div className="dcs-section-head">
          <h2 className="dcs-section-title" id="dcs-palette">{t('section.palette.title')}</h2>
          <p className="dcs-section-hint">{t('section.palette.hint')}</p>
        </div>

        <div className="dcs-list">
          <button
            type="button"
            className={activeId === BUILTIN_SCHEME_ID ? 'dcs-scheme is-active' : 'dcs-scheme'}
            aria-pressed={activeId === BUILTIN_SCHEME_ID}
            aria-label={t('a11y.schemeUse', { name: t('scheme.builtin') })}
            disabled={locked}
            onClick={() => store.selectScheme(BUILTIN_SCHEME_ID)}
          >
            <span className="dcs-swatch">
              <span style={{ background: CODEX_SEEDS.light.background }} />
              <span style={{ background: CODEX_SEEDS.light.text }} />
              <span style={{ background: CODEX_SEEDS.dark.background }} />
              <span style={{ background: CODEX_SEEDS.dark.text }} />
            </span>
            <span className="dcs-scheme-name">{t('scheme.builtin')}</span>
            <span className="dcs-badge is-muted">{t('scheme.builtinHint')}</span>
            {activeId === BUILTIN_SCHEME_ID ? <Icon path={ICONS.check} /> : null}
          </button>

          {schemes.length === 0 ? <p className="dcs-empty">{t('scheme.empty')}</p> : null}

          {schemes.map((candidate) => {
            const active = candidate.id === activeId
            return (
              <div key={candidate.id} className="dcs-row-wrap">
                <div className={active ? 'dcs-scheme is-active' : 'dcs-scheme'}>
                  <button
                    type="button"
                    className="dcs-scheme-select"
                    aria-pressed={active}
                    aria-label={t('a11y.schemeRow', { name: schemeName(candidate) })}
                    disabled={locked}
                    onClick={() => { store.selectScheme(candidate.id); setEditingId(candidate.id) }}
                  >
                    <span className="dcs-swatch">
                      <span style={{ background: candidate.background?.light ?? CODEX_SEEDS.light.background }} />
                      <span style={{ background: candidate.background?.dark ?? CODEX_SEEDS.dark.background }} />
                      <span style={{ background: candidate.accent ?? CODEX_SEEDS.light.accent }} />
                      <span style={{ background: candidate.text?.light ?? CODEX_SEEDS.light.text }} />
                    </span>
                    <span className="dcs-scheme-name">{schemeName(candidate)}</span>
                    {active ? <span className="dcs-badge">{t('scheme.inUse')}</span> : null}
                  </button>
                  <div className="dcs-scheme-actions">
                    <button type="button" className="dcs-icon-button" title={t('scheme.edit')} aria-label={t('scheme.edit')} disabled={locked} onClick={() => { store.selectScheme(candidate.id); setEditingId(candidate.id) }}>
                      <Icon path={ICONS.pencil} />
                    </button>
                    <button type="button" className="dcs-icon-button" title={t('scheme.duplicate')} aria-label={t('scheme.duplicate')} disabled={locked || schemes.length >= SCHEME_LIMIT} onClick={() => duplicate(candidate)}>
                      <Icon path={ICONS.copy} />
                    </button>
                    <button type="button" className="dcs-icon-button" title={t('scheme.delete')} aria-label={t('scheme.delete')} disabled={locked} onClick={() => remove(candidate)}>
                      <Icon path={ICONS.trash} />
                    </button>
                  </div>
                </div>

                {editorSchema !== undefined && editorSchema.id === candidate.id ? (
                  <SchemeEditor
                    t={t}
                    store={store}
                    scheme={candidate}
                    nameRef={nameRef}
                    disabled={locked}
                    onDone={() => setEditingId(null)}
                    onDuplicate={() => duplicate(candidate)}
                    onDelete={() => remove(candidate)}
                  />
                ) : null}
              </div>
            )
          })}
        </div>

        <div className="dcs-footer">
          <button type="button" className="dcs-button is-primary" disabled={locked || schemes.length >= SCHEME_LIMIT} onClick={create}>
            <Icon path={ICONS.plus} />
            {t('scheme.new')}
          </button>
          <p className="dcs-note">{t('scheme.limit', { limit: SCHEME_LIMIT })}</p>
        </div>
      </section>

      <section className="dcs-section" aria-labelledby="dcs-about">
        <div className="dcs-section-head">
          <h2 className="dcs-section-title" id="dcs-about">{t('section.about.title')}</h2>
        </div>
        <div className="dcs-about">
          <p>{t('about.description')}</p>
          <p>{t('about.disclaimer')}</p>
          <div className="dcs-about-meta">
            <span>{t('about.version')} {version}</span>
            <span>{t('about.license')} MIT</span>
          </div>
          <div className="dcs-about-links">
            <a className="dcs-link" href={links.repository} target="_blank" rel="noreferrer noopener">{t('about.repository')}</a>
            <a className="dcs-link" href={links.issues} target="_blank" rel="noreferrer noopener">{t('about.issues')}</a>
            <a className="dcs-link" href={links.market} target="_blank" rel="noreferrer noopener">{t('about.market')}</a>
          </div>
        </div>
      </section>

      {confirmDelete === null ? null : (
        <ConfirmDialog
          t={t}
          title={t('scheme.delete.title')}
          body={t('scheme.delete.body', { name: confirmDelete.name })}
          confirmLabel={t('common.delete')}
          onCancel={() => setConfirmDelete(null)}
          onConfirm={() => { store.deleteScheme(confirmDelete.id); setEditingId(null); setConfirmDelete(null) }}
        />
      )}
    </div>
  )
}

/* ------------------------------------------------------------------- editor */

function SchemeEditor({
  t,
  store,
  scheme,
  nameRef,
  disabled,
  onDone,
  onDuplicate,
  onDelete,
}: {
  t: Translate
  store: CodexStore
  scheme: PaletteScheme
  nameRef: RefObject<HTMLInputElement | null>
  disabled: boolean
  onDone: () => void
  onDuplicate: () => void
  onDelete: () => void
}): ReactElement {
  const [name, setName] = useState(scheme.name)
  useEffect(() => setName(scheme.name), [scheme.id, scheme.name])

  const commitName = (): void => {
    const next = name.trim()
    if (next.length === 0) {
      setName(scheme.name)
      return
    }
    if (next !== scheme.name) store.renameScheme(scheme.id, next)
  }

  const colorField = (
    field: 'background' | 'text' | 'code' | 'link',
    labelKey: TranslationKey,
  ): ReactElement => {
    const pair = scheme[field]
    const render = (mode: 'light' | 'dark'): ReactElement => (
      <ColorField
        key={mode}
        t={t}
        field={field}
        mode={mode}
        label={t(labelKey)}
        value={pair?.[mode]}
        disabled={disabled}
        onChange={(value) => store.setColor(scheme.id, field, mode, value)}
        onClear={() => store.setColor(scheme.id, field, mode, undefined)}
      />
    )
    return (
      <div className="dcs-field" key={field}>
        <span className="dcs-field-label">{t(labelKey)}</span>
        <div className="dcs-color-pair">
          {render('light')}
          {render('dark')}
        </div>
      </div>
    )
  }

  return (
    <div className="dcs-editor">
      <div className="dcs-field">
        <span className="dcs-field-label">{t('scheme.nameLabel')}</span>
        <input
          ref={nameRef}
          aria-label={t('scheme.nameLabel')}
          className="dcs-input"
          value={name}
          maxLength={24}
          placeholder={t('scheme.namePlaceholder')}
          disabled={disabled}
          onChange={(event) => setName(event.target.value)}
          onBlur={commitName}
          onKeyDown={(event) => {
            if (event.key === 'Enter') { event.preventDefault(); commitName(); event.currentTarget.blur() }
            if (event.key === 'Escape') { setName(scheme.name); event.currentTarget.blur() }
          }}
        />
      </div>

      <div className="dcs-colors">
        {colorField('background', 'scheme.color.background')}
        {colorField('text', 'scheme.color.text')}
        {colorField('code', 'scheme.color.code')}
        {colorField('link', 'scheme.color.link')}
      </div>

      <div className="dcs-field">
        <span className="dcs-field-label">
          {t('scheme.color.accent')}
          <span className="dcs-color-mode"> · {t('scheme.color.light')} / {t('scheme.color.dark')}</span>
        </span>
        <ColorField
          t={t}
          field="accent"
          mode="light"
          showMode={false}
          label={t('scheme.color.accent')}
          value={scheme.accent}
          disabled={disabled}
          onChange={(value) => store.setAccent(scheme.id, value)}
          onClear={() => store.setAccent(scheme.id, undefined)}
        />
      </div>

      <div className="dcs-field">
        <span className="dcs-field-label">{t('scheme.edges.label')}</span>
        <div className="dcs-segmented" role="radiogroup" aria-label={t('scheme.edges.label')}>
          {(['highlight', 'surface'] as Edges[]).map((value) => (
            <button
              key={value}
              type="button"
              role="radio"
              aria-checked={(scheme.edges ?? 'highlight') === value}
              className={(scheme.edges ?? 'highlight') === value ? 'dcs-segment is-active' : 'dcs-segment'}
              disabled={disabled}
              onClick={() => store.setEdges(scheme.id, value)}
            >
              {t(value === 'highlight' ? 'scheme.edges.highlight' : 'scheme.edges.surface')}
            </button>
          ))}
        </div>
        <p className="dcs-note">{t('scheme.edges.hint')}</p>
      </div>

      <div className="dcs-preview-row">
        <div>
          <span className="dcs-field-label">{t('scheme.preview.light')}</span>
          <ThemePreview scheme={scheme} mode="light" />
        </div>
        <div>
          <span className="dcs-field-label">{t('scheme.preview.dark')}</span>
          <ThemePreview scheme={scheme} mode="dark" />
        </div>
      </div>

      <div className="dcs-editor-actions">
        <button type="button" className="dcs-button" disabled={disabled} onClick={() => store.resetColors(scheme.id)}>
          {t('scheme.reset')}
        </button>
        <button type="button" className="dcs-button" disabled={disabled} onClick={onDuplicate}>
          <Icon path={ICONS.copy} />
          {t('scheme.duplicate')}
        </button>
        <span className="dcs-spacer" />
        <button type="button" className="dcs-button is-danger" disabled={disabled} onClick={onDelete}>
          <Icon path={ICONS.trash} />
          {t('scheme.delete')}
        </button>
        <button type="button" className="dcs-button is-primary" onClick={onDone}>{t('scheme.done')}</button>
      </div>
    </div>
  )
}
