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
- **可读性有保障**：实测正文与画布对比度为 17.1:1（浅色）/ 13.3:1（深色），链接为 5.67:1 / 10.7:1，
  均高于 WCAG AA 的 4.5:1；三级元信息文字为 3.3:1 / 4.2:1（与 Codex 本身一致，仅用于非关键提示）。
- **无损安装与卸载**：卸载即撤销配色层，宿主恢复原样。

## 安装

### 环境要求

- DeepSeek Harness `>= 0.2.2-rc.3`（`package.json` 中 `dsh.engines.dsh` 的声明）；
- 可用的 `dsh` 命令行（或桌面端自带的插件管理界面）；
- 命令行安装需要 `pnpm` 可用；仓库已附带构建好的 `lib/`，不需要自己编译。

### 方式一：从 GitHub 仓库安装（已在 DSH 0.2.2-rc.5 上实测）

```bash
dsh plugin --profile web add "github:Sonnet360/dsh-codex-style"
```

实测结果：pnpm 从 GitHub 解析到 `dsh-codex-style 1.0.0` 并安装，插件在 `web` profile 中正常加载，
设置里出现「Codex 风格」，页面控制台没有报错。`--profile` 是必填项，请把 `web` 换成你实际使用的配置名；
命令会把参数交给该配置目录里的 pnpm，所以需要 `pnpm` 可用。

### 方式二：本地克隆安装（已在开发机上端到端验证）

```bash
git clone https://github.com/Sonnet360/dsh-codex-style.git
dsh plugin --profile web add "<克隆目录的绝对路径>"
```

仓库里已经带有构建好的 `lib/host/index.js` 与 `lib/client.js`，克隆后直接安装即可；只有你自己修改了 `src/`
时才需要执行 `npm install` 与 `npm run build` 重新生成入口文件。也可以打开桌面端的插件管理页面，
选择本地目录安装（该入口的名称随 DSH 版本变化）。

### 启用与重启

1. 打开 DSH 的插件页面，找到 **DSH Codex Style** 并启用；
2. 刷新页面（或重启 DSH）使客户端配色生效；
3. 在设置中打开 **Codex Style** 一栏，选择外观、界面语言与配色方案。

## 兼容性

| 项目 | 说明 |
| --- | --- |
| DeepSeek Harness | `engines.dsh` 为 `>=0.2.2-rc.3`；主题 token 依据 DSH `0.2.2-rc.5` 的源码核对 |
| 已验证版本 | DSH `0.2.2-rc.5`：插件加载、两套外观、两种语言、方案增删改与持久化、GitHub 安装 |
| 平台 | 仅 Web 界面（`dsh.client.platform` 为 `web`），桌面端内嵌同一套 Web 界面 |
| peer 依赖 | `@deepseek-ai/schemastery` `>=3.18.0`，`react` / `react-dom` `^18.2.0 \|\| ^19.0.0`（均由宿主提供） |

需要说明的是：`0.2.2-rc.5` 之外的 DSH 版本（包括之后的 `0.3.0-rc.x`）本次未验证；桌面插件管理界面里的
本地目录安装入口也未逐项实机验证。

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
- **Measured readability**: body text reaches 17.1:1 contrast against the canvas in light mode and
  13.3:1 in dark mode; links reach 5.67:1 and 10.7:1. Tertiary metadata text stays at 3.3:1 / 4.2:1,
  matching Codex itself, and is only used for non-essential hints.
- **Non-destructive install and uninstall**: removing the plugin retracts the palette layer and the
  host returns to its own appearance.

## Installation

### Requirements

- DeepSeek Harness `>= 0.2.2-rc.3` (declared as `dsh.engines.dsh` in `package.json`);
- a working `dsh` CLI (or the desktop app's plugin manager);
- `pnpm` on the PATH for the command-line route; the repository ships the built `lib/`, so nothing
  has to be compiled.

### Option 1: install from the GitHub repository (verified on DSH 0.2.2-rc.5)

```bash
dsh plugin --profile web add "github:Sonnet360/dsh-codex-style"
```

Measured result: pnpm resolves `dsh-codex-style 1.0.0` from GitHub and installs it, the plugin loads
in the `web` profile, **Codex Style** appears in the settings, and the page console stays clean.
`--profile` is required — replace `web` with the profile you use; the command forwards its arguments
to pnpm inside that profile directory, so `pnpm` must be on the PATH.

### Option 2: install from a local checkout (verified end to end on the development machine)

```bash
git clone https://github.com/Sonnet360/dsh-codex-style.git
dsh plugin --profile web add "<absolute path to the checkout>"
```

The repository ships the built `lib/host/index.js` and `lib/client.js`, so a fresh clone installs
as-is; rebuild with `npm install` and `npm run build` only if you change `src/` yourself. You can
also point the desktop app's plugin manager at the local directory (its label changes between DSH
versions).

### Enable and reload

1. Open the DSH Plugins page, find **DSH Codex Style** and enable it;
2. reload the page (or restart DSH) so the client palette takes effect;
3. open the **Codex Style** section in Settings to choose appearance, language and colour scheme.

## Compatibility

| Item | Detail |
| --- | --- |
| DeepSeek Harness | `engines.dsh` is `>=0.2.2-rc.3`; theme tokens were audited against the DSH `0.2.2-rc.5` sources |
| Verified version | DSH `0.2.2-rc.5`: plugin load, both appearances, both languages, scheme create/duplicate/rename/delete, persistence, GitHub install |
| Platform | web UI only (`dsh.client.platform` = `web`); the desktop app embeds the same web interface |
| Peer dependencies | `@deepseek-ai/schemastery` `>=3.18.0`, `react` / `react-dom` `^18.2.0 \|\| ^19.0.0`, all host-provided |

To be plain about coverage: DSH releases other than `0.2.2-rc.5` — including later `0.3.0-rc.x`
builds — were not verified for this release, and the local-directory entry of the desktop plugin
manager was not exercised.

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
