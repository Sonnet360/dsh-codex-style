/**
 * Colour helpers for DSH Codex Style.
 *
 * Everything here is pure and dependency-free so it can run in the browser
 * bundle and under `node --test` alike. Only #rrggbb / #rgb input is accepted;
 * alpha is expressed separately through rgba() helpers.
 */

/** A colour as 8-bit channels. */
export interface Rgb {
  r: number
  g: number
  b: number
}

/** Matches a three- or six-digit hex colour. */
export const HEX_COLOR_RE = /^#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/

/** Whether the value is a colour literal this project accepts. */
export function isHexColor(value: unknown): value is string {
  return typeof value === 'string' && HEX_COLOR_RE.test(value.trim())
}

/** Parse a hex colour into channels; returns null for anything else. */
export function parseHex(value: string): Rgb | null {
  const text = value.trim()
  if (!HEX_COLOR_RE.test(text)) return null
  const body = text.slice(1)
  const expanded = body.length === 3 ? body.split('').map((c) => c + c).join('') : body
  return {
    r: Number.parseInt(expanded.slice(0, 2), 16),
    g: Number.parseInt(expanded.slice(2, 4), 16),
    b: Number.parseInt(expanded.slice(4, 6), 16),
  }
}

/** Format channels as a lowercase #rrggbb colour, clamping out-of-range values. */
export function toHex({ r, g, b }: Rgb): string {
  const channel = (n: number): string => {
    const clamped = Math.max(0, Math.min(255, Math.round(Number.isFinite(n) ? n : 0)))
    return clamped.toString(16).padStart(2, '0')
  }
  return '#' + channel(r) + channel(g) + channel(b)
}

/** Format channels as an rgba() colour literal for a given opacity. */
export function toRgba(value: string, alpha: number): string {
  const rgb = parseHex(value)
  if (!rgb) return value
  const a = Math.max(0, Math.min(1, alpha))
  return `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, ${Number(a.toFixed(4))})`
}

/** Linear interpolation between two colours; t=0 returns a, t=1 returns b. */
export function mix(a: string, b: string, t: number): string {
  const left = parseHex(a)
  const right = parseHex(b)
  if (!left || !right) return isHexColor(a) ? a : b
  const ratio = Math.max(0, Math.min(1, t))
  return toHex({
    r: left.r + (right.r - left.r) * ratio,
    g: left.g + (right.g - left.g) * ratio,
    b: left.b + (right.b - left.b) * ratio,
  })
}

/** Mix toward white; amount is 0..1. */
export function lighten(value: string, amount: number): string {
  return mix(value, '#ffffff', amount)
}

/** Mix toward black; amount is 0..1. */
export function darken(value: string, amount: number): string {
  return mix(value, '#000000', amount)
}

/** WCAG relative luminance of a hex colour, 0 (black) .. 1 (white). */
export function relativeLuminance(value: string): number {
  const rgb = parseHex(value)
  if (!rgb) return 0
  const convert = (channel: number): number => {
    const c = channel / 255
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
  }
  return 0.2126 * convert(rgb.r) + 0.7152 * convert(rgb.g) + 0.0722 * convert(rgb.b)
}

/** WCAG contrast ratio between two colours, 1..21. */
export function contrastRatio(a: string, b: string): number {
  const la = relativeLuminance(a)
  const lb = relativeLuminance(b)
  const lighter = Math.max(la, lb)
  const darker = Math.min(la, lb)
  return (lighter + 0.05) / (darker + 0.05)
}

/** Whether a colour reads better with dark ink on top of it. */
export function prefersDarkInk(background: string, threshold = 0.45): boolean {
  return relativeLuminance(background) > threshold
}

/** Push `foreground` toward black or white until it reaches `minimum` contrast. */
export function ensureContrast(foreground: string, background: string, minimum = 4.5): string {
  if (!isHexColor(foreground) || !isHexColor(background)) return foreground
  if (contrastRatio(foreground, background) >= minimum) return foreground
  const toward = prefersDarkInk(background, 0.35) ? '#000000' : '#ffffff'
  for (let step = 1; step <= 20; step += 1) {
    const candidate = mix(foreground, toward, step / 20)
    if (contrastRatio(candidate, background) >= minimum) return candidate
  }
  return toward
}
