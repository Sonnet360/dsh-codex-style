/**
 * The Codex palette for DSH Codex Style.
 *
 * DSH paints its interface from a fixed set of `--dsw-alias-*` custom
 * properties. This module builds those tokens from a handful of Codex seeds, so
 * one coherent neutral ramp drives every surface, border and label in both
 * appearances, and a custom palette scheme only has to change five values.
 *
 * Every value is returned for the light and the dark appearance together,
 * because the host requires both halves for an override layer.
 */
import {
  darken,
  ensureContrast,
  isHexColor,
  lighten,
  mix,
  prefersDarkInk,
  toRgba,
} from '../core/color.ts'
import type { Edges, PaletteScheme } from '../core/scheme.ts'

/** One colour that differs between the light and the dark appearance. */
export interface TokenPair {
  light: string
  dark: string
}

/** A whole token map: host token name to light/dark pair. */
export type TokenOverrides = Record<string, TokenPair>

/** The five colours a scheme can change, per appearance. */
export interface PaletteSeeds {
  /** Canvas behind the whole workspace. */
  background: string
  /** Primary text colour. */
  text: string
  /** Accent used for focus rings, selections and small highlights. */
  accent: string
  /** Background of code blocks. */
  code: string
  /** Link colour. */
  link: string
}

/** Both appearances of the seed set. */
export interface SeedSet {
  light: PaletteSeeds
  dark: PaletteSeeds
}

/** Codex Light and Codex Dark, straight from the shipped product values. */
export const CODEX_SEEDS: SeedSet = {
  light: {
    background: '#ffffff',
    text: '#1a1c1f',
    accent: '#339cff',
    code: '#fcfcfc',
    link: '#1c64c8',
  },
  dark: {
    background: '#181818',
    text: '#dfdfdf',
    accent: '#99ceff',
    code: '#101010',
    link: '#99ceff',
  },
}

/** Semantic status colours, light / dark. */
const SUCCESS: TokenPair = { light: '#00a240', dark: '#40c977' }
const WARNING: TokenPair = { light: '#e25507', dark: '#ff8549' }
const DANGER: TokenPair = { light: '#e02e2a', dark: '#ff6764' }
const DONE: TokenPair = { light: '#7c3aed', dark: '#a78bfa' }

/** A colour that stays the same in both appearances. */
function constant(value: string): TokenPair {
  return { light: value, dark: value }
}

/** Compose a pair from the two appearances. */
function pair(light: string, dark: string): TokenPair {
  return { light, dark }
}

/** Mix a base colour toward black or white by an amount. */
function step(base: string, toward: string, amount: number): string {
  return mix(base, toward, amount)
}

/** Clip a colour into the WCAG range so it stays readable on a surface. */
function readable(foreground: string, background: string, minimum: number): string {
  return ensureContrast(foreground, background, minimum)
}

/** Build every token the host understands from one appearance's seeds. */
function appearanceTokens(seeds: PaletteSeeds, mode: 'light' | 'dark', edges: Edges): Record<string, string> {
  const isLight = mode === 'light'
  const bg = seeds.background
  const ink = seeds.text

  /* Surfaces: the Codex ramp recesses the sidebar and steps elevation up in the dark. */
  const canvas = bg
  const sidebar = isLight ? step(bg, '#000000', 0.025) : step(bg, '#000000', 0.8)
  const sunken = isLight ? step(bg, '#000000', 0.05) : step(bg, '#000000', 0.3)
  const elevated1 = isLight ? bg : step(bg, '#ffffff', 0.055)
  const elevated2 = isLight ? step(bg, '#000000', 0.07) : step(bg, '#ffffff', 0.1)
  const elevated3 = isLight ? step(bg, '#000000', 0.05) : step(bg, '#ffffff', 0.14)
  const overlay = isLight ? step(bg, '#000000', 0.028) : elevated1
  const userMessage = isLight ? step(bg, '#000000', 0.045) : step(bg, '#ffffff', 0.16)

  /* Text: never pure black or white, and always readable on the canvas. */
  const textPrimary = readable(ink, canvas, 7)
  const textSecondary = toRgba(textPrimary, isLight ? 0.66 : 0.7)
  const textTertiary = toRgba(textPrimary, 0.5)
  const textFaint = toRgba(textPrimary, 0.38)

  const accent = seeds.accent
  const accentText = readable(accent, canvas, 4.5)
  const onAccent = prefersDarkInk(accent, 0.45) ? '#0d0d0d' : '#ffffff'
  const link = readable(seeds.link, canvas, 4.5)

  const codeSurface = seeds.code
  const codeText = readable(textPrimary, codeSurface, 7)

  /* Codex hairlines: 8% ink by default, heavier for inputs, lighter for hover fills. */
  const borderL1 = toRgba(textPrimary, isLight ? 0.05 : 0.06)
  const borderL2 = toRgba(textPrimary, isLight ? 0.1 : 0.12)
  const borderL2Thin = toRgba(textPrimary, isLight ? 0.1 : 0.06)
  const borderL3 = toRgba(textPrimary, isLight ? 0.12 : 0.16)
  const borderL4 = toRgba(textPrimary, isLight ? 0.16 : 0.2)

  const hover = toRgba(textPrimary, isLight ? 0.05 : 0.06)
  const active = toRgba(textPrimary, isLight ? 0.08 : 0.1)
  const hoverAccent = toRgba(accent, isLight ? 0.1 : 0.16)
  const hoverDanger = toRgba(DANGER[mode], isLight ? 0.06 : 0.15)
  const hoverSolid = isLight ? step(bg, '#000000', 0.04) : step(bg, '#ffffff', 0.07)

  /* Primary actions are monochrome inverse, as in Codex; colour stays semantic. */
  const primaryFill = isLight ? textPrimary : '#ffffff'
  const primaryHover = isLight ? step(primaryFill, '#000000', 0.16) : step(primaryFill, '#000000', 0.1)
  const primaryDimmed = isLight ? step(primaryFill, '#ffffff', 0.62) : step(primaryFill, '#000000', 0.5)
  const inverseLabel = isLight ? '#ffffff' : '#0d0d0d'

  // Surface edges drop the hairline but keep a trace of separation: fully
  // transparent borders made panels read as if they had no outline at all.
  const separator = edges === 'surface' ? toRgba(textPrimary, isLight ? 0.05 : 0.08) : borderL2
  const hairline = edges === 'surface' ? toRgba(textPrimary, isLight ? 0.03 : 0.05) : borderL1

  const successTint = isLight ? step('#ffffff', SUCCESS[mode], 0.12) : step(bg, SUCCESS[mode], 0.18)
  const warningTint = isLight ? step('#ffffff', WARNING[mode], 0.12) : step(bg, WARNING[mode], 0.18)
  const diffAdded = toRgba(SUCCESS[mode], isLight ? 0.16 : 0.23)
  const diffDeleted = toRgba(DANGER[mode], isLight ? 0.15 : 0.23)

  const tooltipBg = isLight ? '#1f2124' : step(bg, '#ffffff', 0.14)
  const toastBg = isLight ? '#26282b' : step(bg, '#ffffff', 0.12)

  return {
    '--dsw-alias-bg-base': canvas,
    '--dsw-alias-bg-document-preview': isLight ? step(bg, '#000000', 0.03) : sunken,
    '--dsw-alias-bg-document-selection': toRgba(accent, isLight ? 0.12 : 0.28),
    '--dsw-alias-bg-presentation-stage': '#0d0d0d',
    '--dsw-alias-label-document-preview': textSecondary,
    '--dsw-alias-bg-layer-1': elevated1,
    '--dsw-alias-bg-layer-2': elevated2,
    '--dsw-alias-bg-layer-3': isLight ? '#f3f3f3' : elevated3,
    '--dsw-alias-bg-mask-1': isLight ? 'rgba(0, 0, 0, 0.24)' : 'rgba(0, 0, 0, 0.5)',
    '--dsw-alias-bg-mask-2': isLight ? 'rgba(0, 0, 0, 0.12)' : 'rgba(0, 0, 0, 0.2)',
    '--dsw-alias-bg-mask-3': 'rgba(0, 0, 0, 0.48)',
    '--dsw-alias-bg-mask-photo': 'rgba(0, 0, 0, 0.88)',
    '--dsw-alias-bg-mask-drop': isLight ? 'rgba(255, 255, 255, 0.7)' : 'rgba(24, 24, 24, 0.7)',
    '--dsw-alias-bg-module-platform': isLight ? step(bg, '#000000', 0.02) : step(bg, '#ffffff', 0.06),
    '--dsw-alias-appearance-selected-fill': toRgba(textPrimary, isLight ? 0.06 : 0.1),
    '--dsw-alias-appearance-selected-border': toRgba(textPrimary, 0.5),
    '--dsw-alias-bg-multi-select': isLight ? step(bg, '#000000', 0.03) : step(bg, '#ffffff', 0.07),
    '--dsw-alias-bg-overlay': overlay,
    '--dsw-alias-bg-skeleton': isLight ? 'rgba(0, 0, 0, 0.04)' : 'rgba(255, 255, 255, 0.06)',
    '--dsw-alias-border-inverted': isLight ? 'rgba(255, 255, 255, 0.08)' : 'rgba(13, 13, 13, 0.08)',
    '--dsw-alias-border-inverted2': isLight ? 'rgba(255, 255, 255, 0.12)' : 'rgba(13, 13, 13, 0.12)',
    '--dsw-alias-border-l1': hairline,
    '--dsw-alias-border-l2-darkmode-thin': borderL2Thin,
    '--dsw-alias-border-l2': separator,
    '--dsw-alias-border-l3': edges === 'surface' ? toRgba(textPrimary, isLight ? 0.06 : 0.1) : borderL3,
    '--dsw-alias-border-l4': edges === 'surface' ? borderL2 : borderL4,
    '--dsw-alias-border-selected': accentText,
    '--dsw-alias-brand-primary-invert': isLight ? canvas : '#0d0d0d',
    '--dsw-alias-brand-primary-new-color': accentText,
    '--dsw-alias-brand-primary': primaryFill,
    '--dsw-alias-brand-text': textPrimary,
    '--dsw-alias-button-contrast-fill': isLight ? step('#0d0d0d', '#ffffff', 0.18) : step('#ffffff', '#000000', 0.12),
    '--dsw-alias-button-elevated-fill': isLight ? bg : elevated1,
    '--dsw-alias-button-floating-fill': isLight ? bg : elevated2,
    '--dsw-alias-button-floating-hover': isLight ? step(bg, '#000000', 0.04) : step(bg, '#ffffff', 0.1),
    '--dsw-alias-button-ghost-active-border': toRgba(textPrimary, 0.24),
    '--dsw-alias-button-ghost-active-fill': toRgba(textPrimary, isLight ? 0.06 : 0.1),
    '--dsw-alias-button-ghost-active-hover': toRgba(textPrimary, isLight ? 0.09 : 0.14),
    '--dsw-alias-button-info-fill': primaryFill,
    '--dsw-alias-button-info-hover': primaryHover,
    '--dsw-alias-button-primary-dimmed': primaryDimmed,
    '--dsw-alias-button-primary-fill': primaryFill,
    '--dsw-alias-button-primary-hover': primaryHover,
    '--dsw-alias-button-tool-bar-fill-invisible': 'rgba(31, 31, 31, 0.36)',
    '--dsw-alias-button-tool-bar-fill': toRgba(textPrimary, 0.45),
    '--dsw-alias-button-tool-bar-hover': toRgba(textPrimary, 0.58),
    '--dsw-alias-card-fill': isLight ? step(bg, '#000000', 0.02) : elevated2,
    '--dsw-alias-card-fill-hover': isLight ? step(bg, '#000000', 0.04) : elevated3,
    '--dsw-alias-card-tile-fill': isLight ? 'rgba(255, 255, 255, 0.6)' : toRgba('#ffffff', 0.05),
    '--dsw-alias-chart-messages': accentText,
    '--dsw-alias-chart-system': toRgba(textPrimary, 0.45),
    '--dsw-alias-chart-tools': DONE[mode],
    '--dsw-alias-hovercard-bg': tooltipBg,
    '--dsw-alias-hovercard-label-primary': '#ffffff',
    '--dsw-alias-hovercard-label-secondary': 'rgba(255, 255, 255, 0.78)',
    '--dsw-alias-hovercard-label-tertiary': 'rgba(255, 255, 255, 0.6)',
    '--dsw-alias-hovercard-state-done': DONE.dark,
    '--dsw-alias-hovercard-state-error': DANGER.dark,
    '--dsw-alias-illustration-background': isLight ? step(bg, '#000000', 0.03) : step(bg, '#ffffff', 0.1),
    '--dsw-alias-illustration-backing': isLight ? step(bg, '#000000', 0.12) : step(bg, '#ffffff', 0.2),
    '--dsw-alias-illustration-detail': isLight ? step(bg, '#000000', 0.16) : step(bg, '#ffffff', 0.28),
    '--dsw-alias-illustration-inset': isLight ? step(bg, '#000000', 0.05) : step(bg, '#ffffff', 0.14),
    '--dsw-alias-illustration-shadow': isLight ? step(bg, '#000000', 0.05) : step(bg, '#ffffff', 0.14),
    '--dsw-alias-illustration-surface': isLight ? step(bg, '#000000', 0.06) : step(bg, '#ffffff', 0.18),
    '--dsw-alias-interactive-bg-active': active,
    '--dsw-alias-interactive-bg-hover-accent': hoverAccent,
    '--dsw-alias-interactive-bg-hover-danger': hoverDanger,
    '--dsw-alias-interactive-bg-hover-solid': hoverSolid,
    '--dsw-alias-interactive-bg-hover': hover,
    '--dsw-alias-json-tree-hover': hover,
    '--dsw-alias-json-tree-icon': textSecondary,
    '--dsw-alias-json-tree-keyword': isLight ? '#1c00cf' : '#99c8ff',
    '--dsw-alias-json-tree-number': isLight ? '#1c00cf' : '#99c8ff',
    '--dsw-alias-json-tree-property': isLight ? '#881391' : '#5db0d7',
    '--dsw-alias-json-tree-punctuation': textPrimary,
    '--dsw-alias-json-tree-string': isLight ? '#c41a16' : '#f28b82',
    '--dsw-alias-label-caption': textTertiary,
    '--dsw-alias-label-deep-diving': accentText,
    '--dsw-alias-label-deep-diving-shimmer': toRgba(accentText, 0.35),
    '--dsw-alias-label-dimmed': isLight ? step(bg, '#000000', 0.12) : step(bg, '#ffffff', 0.1),
    '--dsw-alias-label-on-color': onAccent,
    '--dsw-alias-label-primary-bluish': isLight ? accentText : textPrimary,
    '--dsw-alias-label-primary-dimmed': textPrimary,
    '--dsw-alias-label-primary-foreground': inverseLabel,
    '--dsw-alias-label-primary-inverted': inverseLabel,
    '--dsw-alias-label-primary': textPrimary,
    '--dsw-alias-label-secondary': textSecondary,
    '--dsw-alias-label-shimmer': toRgba(textPrimary, isLight ? 0.3 : 0.45),
    '--dsw-alias-label-tertiary': textTertiary,
    '--dsw-alias-menu-icon': textSecondary,
    '--dsw-alias-link': link,
    '--dsw-alias-markdown-citation': isLight ? step(bg, '#000000', 0.06) : step(bg, '#ffffff', 0.08),
    '--dsw-alias-markdown-code-block-banner': isLight ? step(codeSurface, '#000000', 0.02) : step(codeSurface, '#ffffff', 0.05),
    '--dsw-alias-markdown-code-block': codeSurface,
    '--dsw-alias-markdown-code-segment-selected': isLight ? codeSurface : step(bg, '#ffffff', 0.1),
    '--dsw-alias-markdown-code-segment-unselected': isLight ? step(bg, '#000000', 0.03) : step(bg, '#000000', 0.2),
    '--dsw-alias-markdown-inline-code': isLight ? step(bg, '#000000', 0.07) : step(bg, '#ffffff', 0.06),
    '--dsw-alias-markdown-placeholder': toRgba(textPrimary, 0.12),
    '--dsw-alias-markdown-tag': isLight ? step(bg, '#000000', 0.06) : step(bg, '#ffffff', 0.08),
    '--dsw-alias-scrollbar-bg-l1': toRgba(textPrimary, isLight ? 0.18 : 0.22),
    '--dsw-alias-scrollbar-bg-l2': toRgba(textPrimary, isLight ? 0.18 : 0.22),
    '--dsw-alias-scrollbar-hover-l1': toRgba(textPrimary, isLight ? 0.28 : 0.32),
    '--dsw-alias-scrollbar-hover-l2': toRgba(textPrimary, isLight ? 0.28 : 0.32),
    '--dsw-alias-state-business-primary': accentText,
    '--dsw-alias-state-business-tertiary': hoverAccent,
    '--dsw-alias-code-diff-added': diffAdded,
    '--dsw-alias-code-diff-deleted': diffDeleted,
    '--dsw-alias-file-diff-added-bg': isLight ? step('#ffffff', SUCCESS[mode], 0.14) : step(bg, SUCCESS[mode], 0.16),
    '--dsw-alias-file-diff-added-gutter': isLight ? step('#ffffff', SUCCESS[mode], 0.09) : step(bg, SUCCESS[mode], 0.11),
    '--dsw-alias-file-diff-added-marker': isLight ? '#007a35' : SUCCESS.dark,
    '--dsw-alias-file-diff-deleted-bg': isLight ? step('#ffffff', DANGER[mode], 0.13) : step(bg, DANGER[mode], 0.16),
    '--dsw-alias-file-diff-deleted-gutter': isLight ? step('#ffffff', DANGER[mode], 0.08) : step(bg, DANGER[mode], 0.11),
    '--dsw-alias-file-diff-deleted-marker': DANGER[mode],
    '--dsw-alias-state-done-primary': DONE[mode],
    '--dsw-alias-state-error-primary': DANGER[mode],
    '--dsw-alias-state-error-secondary': DANGER[mode],
    '--dsw-alias-state-idle-primary': isLight ? '#8c8d8f' : step(bg, '#ffffff', 0.2),
    '--dsw-alias-state-success-primary': SUCCESS[mode],
    '--dsw-alias-state-success-secondary': isLight ? '#007a30' : SUCCESS.dark,
    '--dsw-alias-state-success-tertiary': successTint,
    '--dsw-alias-state-warn-label': isLight ? '#b8480a' : WARNING.dark,
    '--dsw-alias-state-warn-primary': WARNING[mode],
    '--dsw-alias-state-warn-secondary': WARNING[mode],
    '--dsw-alias-state-warn-tertiary': warningTint,
    '--dsw-alias-switch-thumb': isLight ? '#ffffff' : step(bg, '#ffffff', 0.85),
    '--dsw-alias-toast-action': isLight ? lighten(accentText, 0.35) : accentText,
    '--dsw-alias-toast-bg': toastBg,
    '--dsw-alias-toast-label': '#ffffff',
    '--dsw-alias-tooltip-bg': tooltipBg,
    '--dsw-alias-tooltip-key-bg': step(tooltipBg, '#ffffff', 0.18),
    '--dsw-alias-tooltip-label': '#ffffff',
    '--dsw-alias-trajectory-accent': accentText,
    '--dsw-alias-turn-trigger-bg': hover,
    '--dsw-alias-turn-trigger-bg-hover': active,
    '--dsw-specific-bubble-highlight': isLight ? step(bg, '#000000', 0.07) : step(bg, '#ffffff', 0.12),
    '--dsw-specific-bubble': isLight ? step(bg, '#000000', 0.04) : step(bg, '#ffffff', 0.08),
    '--dsw-specific-file-upload-track': 'rgba(0, 0, 0, 0.08)',
    '--dsw-specific-guide-hero': isLight ? step(bg, '#000000', 0.08) : step(bg, '#ffffff', 0.1),
    '--dsw-specific-sidebar-right-flash': accentText,
    '--dsw-specific-input-major': isLight ? bg : elevated1,
    '--dsw-specific-login-input': isLight ? step(bg, '#000000', 0.02) : step(bg, '#ffffff', 0.03),
    '--dsw-menu-surface-fill': isLight ? 'rgba(255, 255, 255, 0.86)' : 'rgba(33, 33, 33, 0.88)',
    '--dsw-alias-menu-group-header-fill': isLight ? 'rgba(252, 252, 252, 0.94)' : 'rgba(33, 33, 33, 0.94)',
    '--dsw-specific-menu': isLight ? 'rgba(255, 255, 255, 0.86)' : 'rgba(33, 33, 33, 0.88)',
    '--dsw-specific-selector': isLight ? step(bg, '#000000', 0.04) : step(bg, '#ffffff', 0.08),
    '--dsw-specific-sidebar-fill': sidebar,
    '--dsw-specific-sidebar-nav-item-active-accent': toRgba(accent, isLight ? 0.1 : 0.16),
    '--dsw-specific-sidebar-nav-item-active': toRgba(textPrimary, isLight ? 0.06 : 0.1),
    '--dsw-specific-tip': isLight ? step(bg, '#000000', 0.04) : step(bg, '#ffffff', 0.08),

    /* Aliases the host base stylesheet still resolves from its own palette: every
       one of them is a surface or label the interface paints, so leaving them on
       the host value leaks DeepSeek blue into a Codex screen. */
    '--dsw-alias-bg-layer-4': elevated3,
    '--dsw-alias-bg-l1': elevated1,
    '--dsw-alias-bg-l2': elevated2,
    '--dsw-alias-label-quaternary': textFaint,
    '--dsw-alias-separator-primary': separator,
    '--dsw-alias-label-error': DANGER[mode],
    '--dsw-alias-fill-tsp-secondary': hover,
    '--dsw-alias-settings-card-fill': elevated2,
    '--dsw-alias-settings-card-stroke': edges === 'surface' ? borderL2 : borderL1,
    '--dsw-alias-onboarding-accent': accentText,
    '--dsw-alias-onboarding-card-fill': elevated1,
    '--dsw-alias-onboarding-secondary-fill': elevated2,
    '--dsw-alias-onboarding-checkbox-border': borderL2,
    /* The host tints its sidebar with a violet wash and a frosted glass layer.
       Codex keeps the navigation column solid, so the wash is cleared and the
       glass resolves to the sidebar surface itself. */
    '--dsw-specific-sidebar-glass-fill': toRgba(sidebar, isLight ? 0.72 : 0.86),
    '--dsw-specific-sidebar-glass-hover': hover,
    '--dsw-specific-sidebar-glass-collapsed-fill': 'rgba(0, 0, 0, 0)',
    '--dsw-specific-sidebar-glass-collapsed-hover': hover,
    '--dsw-specific-sidebar-tint': sidebar,
    '--dsw-specific-sidebar-wash-top': 'rgba(0, 0, 0, 0)',
    '--dsw-specific-sidebar-wash-top-clear': 'rgba(0, 0, 0, 0)',
    '--dsw-specific-sidebar-wash-bottom': 'rgba(0, 0, 0, 0)',
    '--dsw-specific-sidebar-wash-bottom-clear': 'rgba(0, 0, 0, 0)',
  }
}

/** Read one half of a scheme colour, falling back to the Codex default. */
function half(value: { light: string; dark: string } | undefined, mode: 'light' | 'dark', fallback: string): string {
  const candidate = value?.[mode]
  return isHexColor(candidate) ? candidate : fallback
}

/**
 * Turn a palette scheme into a seed set.
 *
 * A scheme only carries the five colours it wants to change; everything else is
 * derived from them, so a half-finished scheme still produces a coherent theme
 * instead of a mix of unrelated surfaces.
 */
export function schemeSeeds(scheme?: PaletteScheme): SeedSet {
  if (scheme === undefined) return CODEX_SEEDS

  const accent = isHexColor(scheme.accent) ? scheme.accent : undefined

  const build = (mode: 'light' | 'dark'): PaletteSeeds => {
    const base = CODEX_SEEDS[mode]
    const background = half(scheme.background, mode, base.background)
    let text = half(scheme.text, mode, base.text)
    // A user-supplied canvas may be dark in the light appearance or vice versa;
    // keep the label readable instead of trusting the stored text colour.
    text = ensureContrast(text, background, 7)
    const linkSeed = half(scheme.link, mode, base.link)
    const code = half(scheme.code, mode, mode === 'light' ? step(background, '#000000', 0.012) : step(background, '#000000', 0.33))
    return {
      background,
      text,
      accent: accent ?? base.accent,
      code,
      link: ensureContrast(linkSeed, background, 4.5),
    }
  }

  return { light: build('light'), dark: build('dark') }
}

/** Read the edge treatment of a scheme, defaulting to Codex hairlines. */
export function schemeEdges(scheme?: PaletteScheme): Edges {
  return scheme?.edges === 'surface' ? 'surface' : 'highlight'
}

/**
 * Build the complete override layer for a scheme.
 *
 * The result is exactly what `ctx.theme.overrideTokens` wants: one entry per
 * host token, each holding the light and the dark value.
 */
export function tokenOverrides(scheme?: PaletteScheme): TokenOverrides {
  const seeds = schemeSeeds(scheme)
  const edges = schemeEdges(scheme)
  const light = appearanceTokens(seeds.light, 'light', edges)
  const dark = appearanceTokens(seeds.dark, 'dark', edges)
  const result: TokenOverrides = {}
  for (const name of Object.keys(light)) {
    result[name] = pair(light[name] as string, dark[name] as string)
  }
  return result
}

/** The host tokens this theme owns, in generation order. */
export function tokenNames(scheme?: PaletteScheme): string[] {
  return Object.keys(tokenOverrides(scheme))
}

/**
 * Structure and material tokens.
 *
 * These are not palette colours: they carry Codex's tighter corner scale, its
 * flat opaque popovers and a monochrome syntax palette. They live in their own
 * layer because {@link tokenOverrides} promises one plain colour per token per
 * appearance, and a length or a shadow list would break that contract.
 */
export function structureOverrides(): TokenOverrides {
  return {
    /* Codex radii: 4/6/8/10/12/16 against the host's rounder 4/8/12/16/20/28. */
    '--dsw-radius-xs': pair('4px', '4px'),
    '--dsw-radius-sm': pair('6px', '6px'),
    '--dsw-radius-md': pair('8px', '8px'),
    '--dsw-radius-lg': pair('10px', '10px'),
    '--dsw-radius-xl': pair('12px', '12px'),
    '--dsw-radius-panel': pair('16px', '16px'),
    '--dsw-corner-shape': pair('round', 'round'),
    /* Codex popovers are opaque panes, not frosted glass. */
    '--dsw-mask-blur': pair('none', 'none'),
    '--dsw-menu-backdrop-filter': pair('none', 'none'),
    /* The host builds its elevation stack out of this one colour, so recolouring
       it re-tints every panel shadow without replacing the shadow list. */
    '--dsw-elevation-stroke-color': pair('var(--dsw-alias-border-l3)', 'var(--dsw-alias-border-l3)'),
    /* Contact shadows only: Codex never floats a surface far off the page. */
    '--dsw-shadow-lv2': pair(
      '0 1px 2px rgba(0, 0, 0, 0.06), 0 4px 12px rgba(0, 0, 0, 0.05)',
      '0 1px 2px rgba(0, 0, 0, 0.4), 0 4px 12px rgba(0, 0, 0, 0.35)',
    ),
    '--dsw-shadow-lv3': pair(
      '0 0 1px rgba(0, 0, 0, 0.18), 0 8px 24px rgba(0, 0, 0, 0.1)',
      '0 0 1px rgba(0, 0, 0, 0.5), 0 12px 32px rgba(0, 0, 0, 0.5)',
    ),
    /* Keyboard focus. Codex blue, darkened in light mode so the 2 px ring keeps
       the 3:1 non-text minimum against white. */
    '--dsw-focus-ring-color': pair('#2f8ee0', '#339cff'),
    /* File-type icons still paint the host's brand blue straight from the static
       palette; these three primitives are only consumed by those icons. */
    '--dsw-static-deepseek-400': pair('#a9adb2', '#c6cacf'),
    '--dsw-static-deepseek-450': pair('#8b8f96', '#b0b4b9'),
    '--dsw-static-deepseek-500': pair('#7d8186', '#9a9ea4'),
    /* Syntax highlighting: the host palette is five hues at 4.5:1 or worse. */
    '--shiki-token-constant': pair('#0b5fae', '#4dabf7'),
    '--shiki-token-string': pair('#1a7f3d', '#69db7c'),
    '--shiki-token-comment': pair('#6b7075', '#adb5bd'),
    '--shiki-token-keyword': pair('#b02852', '#faa2c1'),
    '--shiki-token-parameter': pair('#a8470a', '#ffa94d'),
    '--shiki-token-function': pair('#5b3cc4', '#b197fc'),
    '--shiki-token-string-expression': pair('#1f6b34', '#8ce99a'),
    '--shiki-token-punctuation': pair('#3d4146', '#ced4da'),
    '--shiki-token-link': pair('#1c64c8', '#74c0fc'),
    /* Onboarding hero rings: the host conic gradients glow violet, blue and cyan. */
    '--dsw-gradient-onboarding-blue-stops': pair(
      '#8b8f96 18.75%, #b9bcc0 51.78%, #e4e5e7 86.252%, #8b8f96',
      '#4b4e53 18.75%, #7d8085 51.78%, #c9cacd 86.252%, #4b4e53',
    ),
    '--dsw-gradient-onboarding-violet-stops': pair(
      '#6f7378 33.102%, #a3a6aa 50.954%, #dcdde0 85.326%, #6f7378',
      '#585b60 33.102%, #8f9297 50.954%, #d3d4d7 85.326%, #585b60',
    ),
    '--dsw-gradient-onboarding-cyan-stops': pair(
      '#7c8084 21.154%, #aeb1b5 50.954%, #e2e3e5 85.326%, #7c8084',
      '#54575c 21.154%, #8b8e93 50.954%, #d0d1d4 85.326%, #54575c',
    ),
  }
}

/** Every token layer the plugin owns, in one record ready for the host service. */
export function allOverrides(scheme?: PaletteScheme): TokenOverrides {
  return { ...tokenOverrides(scheme), ...structureOverrides() }
}

/** A single token value for one appearance, used by the in-app preview. */
export function previewToken(name: string, scheme: PaletteScheme | undefined, mode: 'light' | 'dark'): string {
  const overrides = tokenOverrides(scheme)
  const entry = overrides[name]
  if (entry === undefined) return 'transparent'
  return entry[mode]
}
