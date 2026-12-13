/**
 * DSH Codex Style — Node half.
 *
 * The plugin is a pure interface theme: all rendering happens in the browser
 * half (see `src/client`). The Node half exists to
 *  - declare the persisted configuration schema, so the settings form has a
 *    place to write to and the values survive a restart, and
 *  - take ownership of the plugin's settings page, which the browser half
 *    renders itself instead of the auto-generated form.
 *
 * Importing nothing from the host runtime keeps the module small and free of
 * version-sensitive APIs.
 */
import type { Volatile } from '@deepseek-ai/cordis'
import z from '@deepseek-ai/schemastery'

/** Persisted plugin configuration. */
export interface Config {
  /** Language preference: `system`, `zh-CN` or `en`. */
  language: Volatile<string>
  /** Custom palette schemes, one JSON record per entry. */
  schemes: Volatile<string[]>
  /** Id of the selected scheme; an empty string selects the built-in palette. */
  activeScheme: Volatile<string>
}

/**
 * Configuration schema.
 *
 * Every field is `volatile()` — the settings form edits these values directly
 * and they are written to the profile patch, which is what makes them durable.
 * Values are stored flat (scheme records are JSON strings) so that one damaged
 * record cannot invalidate the whole settings object; the browser half repairs
 * and reports them individually.
 */
export const Config = z.object({
  language: z.string().default('system').volatile(),
  schemes: z.array(z.string()).default([]).volatile(),
  activeScheme: z.string().default('').volatile(),
})

/** Package name, also used as the client module id. */
export const name = 'dsh-codex-style'

/**
 * Register the plugin.
 * @param ctx Host plugin context.
 */
export function apply(ctx: any): void {
  // The browser half ships its own settings page, so the generated form is
  // switched off; without this the host would render an empty schema form.
  ctx.inject(['settings'], (child: any) => {
    child.effect(() => child.settings.configure({ auto: false }, ctx.fiber), 'codex-style: settings ownership')
  })
}
