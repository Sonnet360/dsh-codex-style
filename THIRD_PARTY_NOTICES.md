# Third-Party Notices / 第三方声明

DSH Codex Style (`dsh-codex-style`) is an independent, clean-room implementation. This file
records what was audited, what was not copied, and the licences of the toolchain used to build
the plugin.

DSH Codex Style（`dsh-codex-style`）为独立实现（clean-room）。本文件说明审计范围、未复制的
内容，以及构建工具链的许可证。

## 1. Clean-room statement / 独立实现说明

- This plugin was written from scratch for DeepSeek Harness. Its source tree contains no code,
  markup, stylesheet, image, font or copy text copied from another theme plugin.
- There is **no dependency on `dsh-claude-style`** (the skin this release replaces). It is neither
  listed in `dependencies`/`peerDependencies` nor imported anywhere in `src/`.
- The Codex visual language was **reimplemented from publicly observable design** — restrained
  grey scales, hairline separators, generous spacing, low-saturation accents, a tight radius scale —
  not traced, extracted or copied from artwork. Colour values in `src/theme/theme.ts` are the
  project's own seeds, chosen to approximate that look.
- No OpenAI, Codex, Anthropic or Claude logo, icon, wordmark, screenshot, font file or proprietary
  asset is included. The plugin icon and all UI artwork in `assets/` are original (see
  `assets/ICON.md`).
- 本项目为独立实现：不包含任何来自其他主题插件的代码、样式、图片、字体或文案；不依赖
  `dsh-claude-style`；Codex 视觉风格是依据公开可见的设计特征重新实现的；不包含 OpenAI、Codex、
  Anthropic 或 Claude 的商标、图标、字体或专有素材。

## 2. Audit of the original skin / 原皮肤审计

Audited package: `dsh-claude-style` 0.23.0, installed at
`C:\Users\User\.dsh\profiles\desktop\node_modules\dsh-claude-style` (author Nwflower, repository
`https://github.com/Nwflower/dsh-claude-style`). Its `package.json` declares `"license": "MIT"`,
but its `LICENSE` file (`C:\Users\User\.dsh\profiles\desktop\node_modules\dsh-claude-style\LICENSE`,
61 lines) carries additional notices that must be respected:

审计对象：`dsh-claude-style` 0.23.0（作者 Nwflower）。其 `package.json` 声明 MIT，但 `LICENSE`
文件另有附加声明：

| Component | Licence stated in its `LICENSE` | Used by this plugin |
| --- | --- | --- |
| Package as a whole | MIT (© 2026 Nwflower) | No |
| Sodium rendering engine (`packages/client/src/features/sodium/`, `packages/engine/src/sheet-rewrite.ts`) | PolyForm Shield License 1.0.0 (not MIT; releases up to 0.17.0 were MIT) | No — no engine is bundled |
| Anthropic web fonts (`AnthropicSansWebText.ttf`, `AnthropicSerifWebText.ttf`, `AnthropicMonoWeb.ttf`) | Anthropic proprietary; the notice says they were extracted from Anthropic web products, are for personal use only, and are not shipped in the npm package | No |
| Bundled fonts in `lib/fonts/`: `InterVariable`, `JetBrainsMonoVariable`, `JetBrainsMonoItalicVariable`, `NotoSerifVariable`, `ClaudeStylePixel` (PoxiaoPixel subset) | SIL Open Font License 1.1 | No — no webfonts are bundled or referenced |
| Clawd pixel-crab artwork | The notice states it is an Anthropic character taken from Claude Code's own animation, not covered by MIT, and unofficial fan work | No — the mascot was removed in this release |

That package also ships `lib/claude-mark.svg` and 22 PNGs under `lib/assets/`; none of those files
exist in this repository, and no Claude-branded surface remains in the UI.

该皮肤还包含 `lib/claude-mark.svg` 与 `lib/assets/` 下的 22 张 PNG，本项目均未使用。

**Verification performed:** a content search over `*.ts`, `*.tsx`, `*.css`, `*.json`, `*.md` and
`*.yml` for `@font-face`, `.woff`, `.ttf`, `Inter`, `JetBrains`, `NotoSerif`, `Sodium` and
`PolyForm` returns no matches other than the ordinary word "Interface". No font files, no engine
modules, and no imported third-party skin exist in the repository.

**核查方式：** 在 `*.ts`、`*.tsx`、`*.css`、`*.json`、`*.md`、`*.yml` 中检索 `@font-face`、
`.woff`、`.ttf`、`Inter`、`JetBrains`、`NotoSerif`、`Sodium`、`PolyForm`，除普通单词
"Interface" 外无匹配；仓库中没有字体文件、引擎模块或对第三方皮肤的引用。

## 3. Runtime dependencies / 运行时依赖

**None beyond the DeepSeek Harness host.** The plugin ships compiled code only (`lib/`) and talks to
the host through its plugin APIs (`slots`, `theme`, `configForms`, `locale`, `settings`). It
bundles no UI framework and no third-party runtime library.

`package.json` declares three **peer dependencies**, all supplied by the host installation and
never bundled by this plugin:

- `@deepseek-ai/schemastery` `>=3.18.0` — MIT.
- `react` `^18.2.0 || ^19.0.0` — host-provided; its licence is the host's.
- `react-dom` `^18.2.0 || ^19.0.0` — host-provided; its licence is the host's.

`react` and `react-dom` are not present in this repository's `node_modules`, so their licence files
could not be read here; nothing from them is redistributed by this project.

**运行时依赖：** 除 DeepSeek Harness 宿主 API 外没有其他运行时依赖；`react`/`react-dom` 由宿主提供，
本项目不再分发。

## 4. Development dependencies / 开发依赖

Used only to build and type-check the plugin; none of them is bundled into the shipped `lib/`
output or the published file list (`lib`, `locale`, `assets`, `skin.json`, `screenshots.json`,
`cordis.patch.yml`, documentation).

| Package | Version in `node_modules` | Licence | Licence file read |
| --- | --- | --- | --- |
| `esbuild` | 0.25.12 | MIT (© 2020 Evan Wallace) | `node_modules/esbuild/LICENSE.md` |
| `typescript` | 5.9.3 | Apache-2.0 | `node_modules/typescript/LICENSE.txt` |
| `@types/node` | 22.20.8 | MIT (© Microsoft Corporation) | `node_modules/@types/node/LICENSE` |
| `@types/react` | 19.3.3 | MIT (© Microsoft Corporation) | `node_modules/@types/react/LICENSE` |
| `@types/react-dom` | 19.3.0 | MIT (© Microsoft Corporation) | `node_modules/@types/react-dom/LICENSE` |
| `@deepseek-ai/cordis` | 4.2.0 | MIT (© 2021-present Shigma) | `node_modules/@deepseek-ai/cordis/LICENSE` |
| `@deepseek-ai/schemastery` | 3.20.0 | MIT (© 2021-present Shigma) | `node_modules/@deepseek-ai/schemastery/LICENSE` |

The Apache-2.0 licence of TypeScript applies to the compiler used at build time; the plugin's own
code is MIT and the compiler is not redistributed.

**开发依赖：** 仅用于构建与类型检查，不进入分发包；许可证已在各自的 `LICENSE` 文件中核对。

## 5. Typeface / 字体

No font files are bundled. The interface uses whatever typography DeepSeek Harness provides, so
the plugin adds no font licence obligations of its own.

**字体：** 不内置字体文件，界面沿用宿主提供的字体。

## 6. Icons and artwork / 图标与素材

`assets/icon.svg`, `assets/icon-32.png`, `assets/icon-180.png`, `assets/icon-512.png` and the UI
artwork in `src/client/styles.ts` are original works by the project author, documented in
`assets/ICON.md`, and are licensed under the same MIT licence as this project.

`assets/screenshots/*.png` are screenshots of DeepSeek Harness's own interface with this theme
applied. They contain only DSH's user interface, not third-party branding.

**图标与素材：** 图标为本项目原创，随项目以 MIT 许可发布；截图是应用本主题后的 DSH 界面截图。

## 7. Host / 宿主

DeepSeek Harness (`@deepseek-ai/dsh`, MIT) is the host application and is not redistributed by
this project. The plugin interacts with it only through documented plugin APIs.

**宿主：** DeepSeek Harness 本身不在本项目中分发；插件只通过其公开插件 API 接入。

## 8. Trademarks / 商标

"OpenAI", "Codex", "Anthropic" and "Claude" are trademarks of their respective owners. This
plugin is a community project inspired by the look of Codex; it is not affiliated with, endorsed
by, or sponsored by OpenAI or Anthropic, and it includes no third-party marks, logos, fonts or
assets.

**商标：** 本项目为受 Codex 外观启发的社区作品，与 OpenAI、Anthropic 无隶属或背书关系，
不包含任何第三方商标、标识、字体或素材。

## 9. Licence of this project / 本项目许可

MIT — see [`LICENSE`](./LICENSE), © 2026 Sonnet360.
