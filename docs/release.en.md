# DSH Codex Style v1.0.0 — 首个正式版本 / First Stable Release

> 为 DeepSeek Harness 打造的 Codex 风格 Web 界面主题：**Codex Light** 与 **Codex Dark** 两套完整外观，
> 保留配色方案编辑器，支持中英双语界面自动检测。

## 本次发布亮点

- **完整重绘的 Codex 风格界面**：侧边栏、画布、输入区、菜单、对话框、设置页、代码块与滚动条统一
  换用 Codex 视觉语言——克制的灰阶、细线分隔、充足留白、低饱和强调色。配色以宿主 token 覆盖层实现，
  不改动 DSH 本体文件。
- **两套独立配色**：Codex Light（背景 `#ffffff`、文字 `#1a1c1f`、强调色 `#339cff`）与 Codex Dark
  （背景 `#181818`、文字 `#dfdfdf`、强调色 `#99ceff`）；深色模式下属侧边栏比画布更暗，层级表面逐级提亮。
- **保留主题自定义**：内置 Codex 配色之外，可新建、复制、重命名、改色、切换分隔风格（细线 / 色块）、
  单色重置与删除自定义方案，最多 16 个；浅色与深色成对编辑，强调色共用；编辑器带实时预览。
- **界面语言自动检测**：按宿主界面语言 → 桌面端桥接语言 → 操作系统语言 → 浏览器语言列表依次匹配；
  中文（`zh*`）显示简体中文，英文（`en*`）显示 English，其他语种回退简体中文；也可手动指定并记住选择。
- **可读性有保障**：正文与其背景对比度约 7:1，链接与强调色不低于 4.5:1，自定义配色即使选得偏淡也不会
  难以辨认。
- **无损安装与卸载**：卸载即撤销配色层，宿主恢复原样。

## 安装

### 环境要求

- DeepSeek Harness `>= 0.2.2-rc.3`（`package.json` 中 `dsh.engines.dsh` 的声明）；
- 可用的 `dsh` 命令行（或桌面端自带的插件管理界面）；
- 仓库已附带构建好的 `lib/`，两条安装路线都不需要自己编译；只有修改 `src/` 时才需要 Node.js 与 npm。

### 方式一：从 GitHub 仓库安装

```bash\ndsh plugin --profile web add "github:Sonnet360/dsh-codex-style"\n```\n\nVerified on DSH 0.2.2-rc.5: pnpm fetches `dsh-codex-style 1.0.0` from GitHub, the plugin loads, **Codex Style**\nappears in the settings, and the console stays clean. The repository already ships the built `lib/`, so there is\nnothing to compile. `--profile` is required — replace `web` with the profile you use; the command forwards its\narguments to pnpm inside that profile directory, so `pnpm` must be on the PATH.

### 方式二：本地克隆安装（已在开发机上端到端验证）

```bash
git clone https://github.com/Sonnet360/dsh-codex-style.git
cd dsh-codex-style
npm install
npm run build
dsh plugin add <克隆目录的绝对路径>
```

仓库里已经带有构建好的 `lib/`，克隆后直接安装即可（修改 `src/` 后才需要重新构建）。若要安装到指定的 DSH 配置，
在 `dsh plugin` 后加 `--profile <配置名>`。也可以打开桌面端的插件管理页面，选择本地目录安装。

### 启用与重启

1. 打开 DSH 的插件页面，找到 **DSH Codex Style** 并启用；
2. 刷新页面（或重启 DSH）使客户端配色生效；
3. 在设置中打开 **Codex Style** 一栏，选择外观、界面语言与配色方案。

## 兼容性

| 项目 | 说明 |
| --- | --- |
| DeepSeek Harness | `engines.dsh` 为 `>=0.2.2-rc.3`；主题 token 依据 DSH `0.2.2-rc.5` 的源码核对 |
| 平台 | 仅 Web 界面（`dsh.client.platform` 为 `web`），桌面端内嵌同一套 Web 界面 |
| peer 依赖 | `@deepseek-ai/schemastery` `>=3.18.0`，`react` / `react-dom` `^18.2.0 \|\| ^19.0.0`（均由宿主提供） |

需要说明的是：GitHub 源码安装与包管理器安装路线已写入文档，但未逐项做回归验证；本地克隆路线已在
开发机上完整验证。除 `0.2.2-rc.5` 之外的 DSH 版本（包括之后的 `0.3.0-rc.x`）未在本次发布中验证。

## 卸载

在插件页面禁用或移除 **DSH Codex Style**，然后刷新页面（或重启 DSH）。配色层会被撤销，界面恢复
宿主默认外观；插件写入的配置随插件移除。

## 关于

本项目是社区作品，灵感来自 Codex 的视觉风格，但与 OpenAI 没有任何隶属关系，也不是 OpenAI 官方产品；
不包含 OpenAI 或 Anthropic 的商标、字体、图标或素材。图标为本项目原创，与代码一同以 MIT 许可证发布。

- 许可证：MIT，© 2026 Sonnet360（见仓库中的 `LICENSE`）
- 第三方声明：见仓库中的 `THIRD_PARTY_NOTICES.md`
- 仓库：https://github.com/Sonnet360/dsh-codex-style

---

# DSH Codex Style v1.0.0 — First Stable Release

> A Codex-inspired interface theme for DeepSeek Harness, with two complete appearances —
> **Codex Light** and **Codex Dark** — the theme customiser kept, and automatic zh-CN / English
> interface detection.

## Highlights

- **A complete Codex-inspired redesign**: sidebar, canvas, composer, menus, dialogs, settings page,
  code blocks and scrollbars all follow Codex's visual language — restrained greys, hairline
  separators, generous spacing, low-saturation accents. The palette is delivered as a host token
  override layer, so no DSH file is modified.
- **Two independent palettes**: Codex Light (background `#ffffff`, text `#1a1c1f`, accent `#339cff`)
  and Codex Dark (background `#181818`, text `#dfdfdf`, accent `#99ceff`); in dark mode the sidebar
  sits below the canvas and raised surfaces lighten step by step.
- **Theme customisation preserved**: on top of the built-in Codex palette you can create, duplicate,
  rename, recolour, change the edge treatment (hairline / surface), reset individual colours and
  delete custom schemes — up to 16. Light and dark values are edited in pairs, the accent is
  shared, and the editor shows live previews.
- **Automatic interface language detection**: host UI language, then the desktop bridge, then the
  operating system, then the browser language list; `zh*` resolves to Simplified Chinese, `en*` to
  English, and other languages fall back to Simplified Chinese. A manual choice is remembered.
- **Readability guaranteed**: body text stays near 7:1 contrast against its canvas and links or
  accents at no less than 4.5:1, so a pale user palette still stays legible.
- **Non-destructive install and uninstall**: removing the plugin retracts the palette layer and the
  host returns to its own appearance.

## Installation

### Requirements

- DeepSeek Harness `>= 0.2.2-rc.3` (declared as `dsh.engines.dsh` in `package.json`);
- a working `dsh` CLI (or the desktop app's plugin manager);
- Node.js and npm for the local-checkout route, to build `lib/`.

### Option 1: install from the GitHub repository

```bash\ndsh plugin --profile web add "github:Sonnet360/dsh-codex-style"\n```\n\n这条命令已在 DSH 0.2.2-rc.5 上实测通过：pnpm 从 GitHub 取到 `dsh-codex-style 1.0.0`，插件正常加载，\n设置里出现「Codex 风格」，控制台没有报错。仓库里已经包含构建好的 `lib/`，不需要自己编译。`--profile`\n是必填项，请把 `web` 换成你实际使用的配置名；命令会把参数交给该配置目录里的 pnpm，因此需要 `pnpm` 可用。

### Option 2: install from a local checkout (verified end to end on the development machine)

```bash
git clone https://github.com/Sonnet360/dsh-codex-style.git
cd dsh-codex-style
npm install
npm run build
dsh plugin add <absolute path to the checkout>
```

The repository publishes source code, not build output, so build `lib/` before installing. To
target a specific DSH profile, add `--profile <profile-name>` after `dsh plugin`. You can also use
the desktop app's plugin manager and point it at the local directory.

### Enable and reload

1. Open the DSH Plugins page, find **DSH Codex Style** and enable it;
2. reload the page (or restart DSH) so the client palette takes effect;
3. open the **Codex Style** section in Settings to choose appearance, language and colour scheme.

## Compatibility

| Item | Detail |
| --- | --- |
| DeepSeek Harness | `engines.dsh` is `>=0.2.2-rc.3`; theme tokens were audited against the DSH `0.2.2-rc.5` sources |
| Platform | web UI only (`dsh.client.platform` = `web`); the desktop app embeds the same web interface |
| Peer dependencies | `@deepseek-ai/schemastery` `>=3.18.0`, `react` / `react-dom` `^18.2.0 \|\| ^19.0.0`, all host-provided |

To be plain about coverage: the GitHub-source and package-manager install routes are documented but
were not regression-tested one by one, while the local-checkout route was verified end to end on the
development machine. DSH releases other than `0.2.2-rc.5` — including later `0.3.0-rc.x` builds —
were not verified for this release.

## Uninstall

Disable or remove **DSH Codex Style** on the Plugins page, then reload the page (or restart DSH).
The palette layer is retracted and the host's own appearance returns; the settings the plugin wrote
are removed with it.

## About

This is a community project inspired by the look of Codex. It is not affiliated with OpenAI and is
not an official OpenAI product; it contains no OpenAI or Anthropic trademarks, fonts, icons or
assets. The icons are original and are released under the MIT licence together with the code.

- Licence: MIT, © 2026 Sonnet360 (see `LICENSE` in the repository)
- Third-party notices: see `THIRD_PARTY_NOTICES.md` in the repository
- Repository: https://github.com/Sonnet360/dsh-codex-style
