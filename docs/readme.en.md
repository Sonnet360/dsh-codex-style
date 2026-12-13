# DSH Codex Style (English)

A Codex-inspired interface theme for DeepSeek Harness.

## Introduction

DSH Codex Style (package `dsh-codex-style`) is a web interface theme plugin for DeepSeek Harness, currently v1.0.0 and released under the MIT licence.

It brings the visual language of the OpenAI Codex desktop app into the DSH web GUI: restrained grey layers, hairline separators, generous whitespace and low-saturation accents. The plugin provides two complete appearances, **Codex Light** and **Codex Dark**, which repaint the whole interface rather than replacing a background colour.

This is a community project inspired by the Codex visual style. It has no affiliation with OpenAI and is not an official OpenAI product.

## Features

- **Two complete appearances**: Codex Light and Codex Dark, covering the sidebar, canvas, composer, menus, dialogs, settings page, code blocks, scrollbars and the rest of the interface.
- **Follows the host theme**: light, dark or follow system; the choice is stored by DeepSeek Harness and survives a restart.
- **Custom colour schemes**: start from the Codex palette and adjust five seed colours only — background, text, accent, code block and link. Every other shade is derived automatically. Up to 16 schemes can be saved.
- **Divider styles**: hairline and surface, set separately per scheme.
- **Paired light and dark editing**: background, text, code and link each have a light and a dark value; the accent colour is shared between both appearances.
- **Live previews**: each appearance card shows a thumbnail of its palette, and the scheme editor has light and dark previews.
- **Automatic interface language detection**: the plugin follows the host and system language, showing Simplified Chinese on Chinese systems and English on English ones. A manual choice is remembered.
- **Non-destructive install and uninstall**: the plugin works as a DSH plugin package and joins the host theme through a token override layer, without modifying DSH itself. Uninstalling it withdraws the palette.

## Themes

### Codex Light

White canvas, hairline separators and dark text. Default seeds: background `#ffffff`, text `#1a1c1f`, accent `#339cff`, code block `#fcfcfc`, link `#1c64c8`. Suited to bright rooms and long reading.

### Codex Dark

Charcoal canvas, a recessed sidebar and softened text. Default seeds: background `#181818`, text `#dfdfdf`, accent `#99ceff`, code block `#101010`, link `#99ceff`. The sidebar sits darker than the canvas while raised layers step lighter, producing Codex-style depth.

### What changes

The plugin works by overriding DSH's `--dsw-alias-*` and related theme tokens, so what changes is the colour of the whole interface, not one background:

- the canvas, the sidebar, overlays and each raised surface;
- primary, secondary, caption and placeholder text;
- borders, separators and input outlines;
- primary and secondary buttons, hover and selected states;
- menus, tooltips, toasts and modal dialogs;
- inline code, code blocks, code block headers and diff colours;
- semantic states such as success, warning, danger and done;
- scrollbars, selection and chart colours.

Every text colour is corrected for readability: body text keeps a contrast ratio of at least about 7:1 against its background, links and accent text at least about 4.5:1. A custom scheme with poor contrast is adjusted rather than left unreadable.

## Language detection

The plugin's own settings page defaults to **Follow system**. The following sources are tried in order, and the first one that matches wins:

1. the host interface language (the language DSH currently uses);
2. the desktop bridge language (a locale tag passed in by the native shell);
3. the operating-system language;
4. the browser language list.

Matching rules:

- tags starting with `zh` (such as `zh-CN`, `zh-TW`, `zh_CN`) are recognised as **Simplified Chinese**;
- tags starting with `en` (such as `en-US`, `en-GB`) are recognised as **English**;
- every other language falls back to **Simplified Chinese**.

Beyond automatic detection, the settings page offers **Follow system / 简体中文 / English**. A manual choice is written to the plugin configuration and remembered; choosing **Follow system** again restores automatic detection. The language setting applies to the plugin's own settings page and messages only; it does not change the interface language of DSH itself.

## Screenshots

These screenshots were captured from the plugin running in DeepSeek Harness: three per appearance, in English.

### Codex Light (light)

![Codex Light main view with the white canvas / Codex Light 浅色主界面](assets/screenshots/en-light-main.png)

![Codex Light settings page / Codex Light 设置页](assets/screenshots/en-light-settings.png)

![Codex Light editor with code block colours / Codex Light 代码编辑界面](assets/screenshots/en-light-editor.png)

### Codex Dark (dark)

![Codex Dark main view with the charcoal canvas / Codex Dark 深色主界面](assets/screenshots/en-dark-main.png)

![Codex Dark settings page / Codex Dark 设置页](assets/screenshots/en-dark-settings.png)

![Codex Dark editor with diff colours / Codex Dark 代码编辑界面](assets/screenshots/en-dark-editor.png)

## Installation

### Requirements

- DeepSeek Harness `>= 0.2.2-rc.3` (declared as `dsh.engines.dsh` in `package.json`);
- a working `dsh` command line, or the plugin manager built into the desktop app;
- `pnpm` available on the PATH when installing from the command line;
- Node.js and Git available when installing from a local clone.

### From GitHub

```bash\ndsh plugin --profile web add "github:Sonnet360/dsh-codex-style"\n```\n\nVerified on DSH 0.2.2-rc.5: pnpm fetches `dsh-codex-style 1.0.0` from GitHub, the plugin loads, **Codex Style**\nappears in the settings, and the console stays clean. The repository already ships the built `lib/`, so there is\nnothing to compile. `--profile` is required — replace `web` with the profile you use; the command forwards its\narguments to pnpm inside that profile directory, so `pnpm` must be on the PATH.

The install command is filled in and verified by the maintainer before release. Until it is in place, use the local-directory route below.

### From a local directory (verified)

```bash
git clone https://github.com/Sonnet360/dsh-codex-style.git
dsh plugin --profile web add "D:\dsh-codex-style"
```

Replace `D:\dsh-codex-style` with the absolute path of the clone. `--profile` is required in DSH 0.2.2-rc.5: `dsh plugin --help` marks `--profile <name>` as required, and the CLI source declares it with `requiredOption`, so omitting it fails immediately. `web` is the target profile name; on the desktop app it is usually `web`, so replace it with the profile you actually use. The command forwards its arguments verbatim to pnpm inside that profile directory, so `pnpm` must be available.

> The repository ships the built `lib/host/index.js` and `lib/client.js`, so a fresh clone installs as-is. Only rebuild (`npm install`, `npm run build` in the checkout) if you change `src/` yourself.

It is also possible to skip the command line and install the local directory from the desktop plugin manager; the entry is named differently across DSH versions, so follow the interface you have.

### Enable the plugin and open the settings

1. On the **Plugins** page, confirm **Codex Style** (`dsh-codex-style`) is enabled.
2. Reload the page, or restart DSH.
3. Open **Settings → Codex Style** and choose the appearance, interface language and colour scheme there.

### About the npm package name (important)

A package named `dsh-codex-style` already exists on npm, but it is maintained by another publisher (`npm view dsh-codex-style` reports the repository `fegnze/dsh-codex-style`, the Zlib licence and version 0.1.4 as latest). It is unrelated to this project and is not a distribution channel for it; v1.0.0 of this project has not been published to npm. Install only through the GitHub address or the local-directory route above.

### What is verified, and what is expected

Verified in this repository:

- `package.json` declares the bundle patch, the engine range, the web client entry and the export map (`dsh.engines.dsh`, `dsh.bundle.patch`, `dsh.client`, `exports`);
- `dsh plugin --profile <name> add ...` forwards its arguments to pnpm inside the profile directory, and `--profile` is required;
- the plugin was installed into DSH profiles (`web`, `shots`) as a local `file:` dependency and loaded, rendering the screenshots on this page under DSH `0.2.2-rc.5`;
- `dsh plugin --profile web add "github:Sonnet360/dsh-codex-style"` installed the plugin straight from GitHub: pnpm resolved `dsh-codex-style 1.0.0`, the plugin loaded in the `web` profile, **Codex Style** appeared in the settings, and the console stayed clean.

Expected but not verified end to end here:

- the local-directory entry of the desktop plugin manager (its label changes between DSH versions);
- DSH versions other than `0.2.2-rc.5`.

## Compatibility

| Item | Notes |
| --- | --- |
| DSH version | `>= 0.2.2-rc.3`, see `dsh.engines.dsh` in `package.json` |
| Verified version | development, screenshots and local verification used DSH `0.2.2-rc.5` (`dsh --version`) |
| Platform | web only (`dsh.client.platform` is `web`); the web interface embedded in the desktop app counts as web |
| React | `^18.2.0` or `^19.0.0`, provided by the host; the plugin does not bundle it |
| @deepseek-ai/schemastery | `>= 3.18.0`, provided by the host; the plugin does not bundle it |
| Scope | the plugin settings page and the whole web interface palette; command-line TUI, headless and other non-web forms are not covered |

The minimum version is `0.2.2-rc.3` per `package.json`. The project keeps no version-by-version regression list; `0.2.2-rc.5` is the release this repository was developed and captured on, so confirm other versions by testing.

## Configuration and usage

### Opening the settings page

After installing and enabling the plugin, open **Settings → Codex Style**. The page has four parts: Appearance, Interface language, Color schemes and About.

### Appearance

Three cards: **Codex Light**, **Codex Dark** and **Follow system**. Click one to switch; the active card carries an **In use** badge. The switch is written to the host's theme preference and persisted by DSH, so it survives a restart. With **Follow system**, the interface follows the operating system's light and dark settings. If the host does not expose the theme service, a message reports that the appearance cannot be switched here.

### Interface language

A segmented control offers **Follow system / 简体中文 / English** and applies immediately. The choice is saved in the plugin configuration and is still in effect next time; choosing **Follow system** restores the detection rules above. A hint under the selector restates the default rule, and a note states that languages other than Chinese and English fall back to Simplified Chinese.

### Color schemes

The first row is **Codex default**, the built-in light and dark palette, which cannot be deleted. Custom schemes follow:

- **New scheme** creates a scheme starting from the Codex palette and opens it for editing;
- **Use** switches to a scheme by clicking its row;
- **Duplicate** copies the current scheme and appends a suffix to the name;
- **Rename** through the **Scheme name** field in the editor; press Enter or leave the field to save. Names are at most 24 characters;
- **Delete** asks for confirmation first. If the deleted scheme is in use, the interface returns to the Codex default palette;
- **Reset colors** clears every colour override in the scheme and returns it to the Codex palette; the scheme itself stays.

The editor holds five seed colours:

- **Background**, **Text**, **Code block** and **Link** each provide a light and a dark value;
- **Accent** is one colour shared by both appearances;
- each value can be chosen with a colour picker or typed as a `#rrggbb` hex value; the small button beside it clears that override and restores the derived value.

**Dividers** offers **Hairline** and **Surface**: hairline draws very thin separators, surface separates panels with background levels instead. Two live previews, light and dark, sit below the editor.

### Saving and restoring

All changes are written immediately to DSH's plugin configuration (kept in the profile) and need no separate Save button; they remain after restarting DeepSeek Harness. At most 16 custom schemes can be saved; once the limit is reached, **New scheme** and **Duplicate** are disabled.

## Troubleshooting

### 1. Codex Style is missing from Settings and the interface is unchanged

First confirm the plugin is installed and enabled: open **Plugins** and check the entry's state, then open **Settings → Codex Style**. A fresh install usually needs DSH restarted or the page reloaded. If the settings page reports "This version of DeepSeek Harness does not expose the theme service, so the appearance cannot be switched here.", the host's theme service is unavailable; upgrade to `>= 0.2.2-rc.3` and try again.

Also make sure the npm package of the same name was not installed by mistake: this project must be installed from its own repository (see "About the npm package name" above).

### 2. The interface language is not the one expected

Check the **Interface language** option. Under **Follow system**, the plugin detects the host language, then the system language, then the browser languages; systems in neither Chinese nor English fall back to Simplified Chinese. Choosing **简体中文** fixes the language immediately. After changing the system language, DSH may need a restart before detection runs again.

### 3. Changes are not saved and "Could not save the change. Please try again." appears

This usually means the write to the DSH configuration was rejected: a read-only configuration file, insufficient permissions on the profile directory, or a settings form that is not ready yet. Confirm the configuration file is writable and retry. If the whole settings page is read-only, the inputs are disabled and the configuration permissions on the host side must be fixed first.

### 4. The New scheme button is greyed out

Custom schemes are limited to 16. Delete a scheme you no longer need, and you can create more; **Duplicate** is also unavailable once the limit is reached.

### 5. How do I restore the default appearance and colours

Choose **Codex default** under **Color schemes** to return to the built-in palette; **Reset colors** inside a scheme clears only that scheme's colour overrides; choosing **Follow system** under **Appearance** hands light and dark back to the system; choosing **Follow system** for the language restores automatic detection.

### 6. Deleting the scheme in use returned the palette to the default

This is expected. Deleting a scheme that is in use returns the interface to the Codex default palette so there is always a usable palette; select another scheme to continue.

### 7. My custom colours make text hard to read

The plugin corrects contrast automatically: body text against its background is kept at about 7:1 or better, links and accent text at about 4.5:1 or better. If the result still looks off, adjust only the background and text seeds and let the plugin derive the rest, which is usually more stable.

### 8. How do I uninstall the plugin and fully revert

Disable or uninstall the plugin on the **Plugins** page, then restart DSH. The plugin contributes a theme token override layer, which is withdrawn on disable, so the interface returns to DSH's default theme; the plugin configuration is removed together with its entry. From the command line:

```bash
dsh plugin --profile web remove dsh-codex-style
```

## License

Released under the [MIT licence](LICENSE). Copyright (c) 2026 Sonnet360.

Third-party note: the project contains no OpenAI, Anthropic or Claude trademarks, icons or interface assets, and reuses no Anthropic or Claude resources. The Codex style is an independent implementation of a public visual language — colour values, grey levels and separator treatment — used as a stylistic homage. At runtime the plugin uses the React provided by the host and bundles no third-party UI assets.

## Links and credits

- Repository: <https://github.com/Sonnet360/dsh-codex-style>
- Issues: <https://github.com/Sonnet360/dsh-codex-style/issues>
- DeepSeek Harness: the host environment; the plugin relies on its theme service and plugin mechanism — <https://github.com/deepseek-ai/deepseek-harness>
- DSH Market: the community plugin market; the **About** block of the settings page links to it — <https://github.com/DeepSeek-Harness/dsh-market>
- OpenAI Codex: the source of the visual inspiration. Again, this project is not affiliated with OpenAI and is not an official product.

Thanks to DeepSeek Harness for the extensible theme and plugin interfaces, and to everyone who reported issues and suggestions.
