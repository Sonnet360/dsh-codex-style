# DSH Codex Style

为 DeepSeek Harness 打造的 Codex 风格界面主题。

[中文](#dsh-codex-style) · [English](#english)

## 项目简介

DSH Codex Style（包名 `dsh-codex-style`）是一款 DeepSeek Harness 的 Web 界面主题插件，当前版本 v1.0.0，以 MIT 许可证开源。

它把 OpenAI Codex 桌面应用的视觉语言带进 DSH 的 Web 界面：克制的灰阶层次、细线分隔、充足的留白、低饱和的强调色。插件提供两套完整外观 **Codex Light** 与 **Codex Dark**，它们会重新绘制整个界面，而不只是替换背景颜色。

本项目是社区作品，灵感来自 Codex 的视觉风格，但与 OpenAI 没有任何隶属关系，也不是 OpenAI 官方产品。

## 功能特性

- **两套完整外观**：Codex Light 与 Codex Dark，覆盖侧边栏、画布、输入区、菜单、对话框、设置页、代码块、滚动条等整套界面。
- **跟随宿主主题**：可选择浅色、深色或跟随系统，选择由 DeepSeek Harness 保存，重启后保留。
- **自定义配色方案**：以 Codex 配色为基准，只需调整背景、文字、强调色、代码块、链接五个种子颜色，其余色阶由插件自动推导；最多保存 16 个方案。
- **分隔线风格**：支持“细线”与“色块”两种分隔方式，按方案单独设置。
- **浅色与深色成对编辑**：背景、文字、代码块、链接分别提供浅色和深色取值，强调色在两个外观间共用。
- **实时预览**：外观卡片与配色方案编辑器中都提供浅色、深色缩略预览。
- **界面语言自动检测**：默认跟随宿主与系统语言，中文系统显示简体中文，英文系统显示 English；也可以在插件设置页手动指定并记住选择。
- **无损安装与卸载**：插件以 DSH 插件包的形式存在，通过 token 覆盖层接入宿主主题，不需要改动 DSH 本体文件；卸载后配色自动撤销。

## 主题说明

### Codex Light

白色画布、细线分隔、深色文字。默认种子颜色为：背景 `#ffffff`、文字 `#1a1c1f`、强调色 `#339cff`、代码块 `#fcfcfc`、链接 `#1c64c8`。适合明亮环境与长时间阅读文档。

### Codex Dark

炭灰画布、下沉式侧边栏、柔和文字。默认种子颜色为：背景 `#181818`、文字 `#dfdfdf`、强调色 `#99ceff`、代码块 `#101010`、链接 `#99ceff`。侧边栏比画布更暗，层级表面则逐级提亮，形成 Codex 式的纵深。

### 具体改变了什么

插件通过覆盖 DSH 的 `--dsw-alias-*` 与相关主题 token 来工作，因此改变的是整套界面的取色，而不是某一处背景：

- 画布、侧边栏、浮层与各级抬升表面；
- 主文字、次级文字、说明文字与占位符；
- 边框、分隔线与输入框描边；
- 主按钮、次级按钮、悬停与选中态；
- 菜单、提示气泡、Toast 与模态对话框；
- 行内代码、代码块、代码块标题栏与 diff 配色；
- 成功、警告、错误、完成等语义状态色；
- 滚动条、选区与各类图表颜色。

所有文字颜色都会按可读性校正：正文与其背景的对比度不低于约 7:1，链接和强调色不低于约 4.5:1，自定义配色即使选得对比度不足，界面也不会变得难以辨认。

## 语言检测

插件自身设置页的界面语言默认“跟随系统”，按以下来源依次尝试，第一个能匹配的语言生效：

1. 宿主界面语言（DSH 当前使用的界面语言）；
2. 桌面端桥接语言（由原生外壳传入的语言标记）；
3. 操作系统语言；
4. 浏览器语言列表。

匹配规则：

- 以 `zh` 开头（如 `zh-CN`、`zh-TW`、`zh_CN`）识别为**简体中文**；
- 以 `en` 开头（如 `en-US`、`en-GB`）识别为 **English**；
- 其他语言一律**回退为简体中文**。

自动检测之外，插件设置页提供“跟随系统 / 简体中文 / English”三个选项。手动选择会写入插件配置并被记住；重新选择“跟随系统”即恢复自动检测。语言设置只作用于插件自己的设置页与提示文案，不会改变 DSH 宿主自身的界面语言。

## 截图

下列截图取自本插件在 DeepSeek Harness 中的实际界面，浅色与深色各三张。

### Codex Light（浅色 / light）

![Codex Light 主界面：白色画布与细线分隔 / Codex Light main view with the white canvas](assets/screenshots/zh-light-main.png)

![Codex Light 设置页：外观、界面语言、配色方案、关于 / Codex Light settings page](assets/screenshots/zh-light-settings.png)

![Codex Light 代码编辑与代码块配色 / Codex Light editor with code block colors](assets/screenshots/zh-light-editor.png)

### Codex Dark（深色 / dark）

![Codex Dark 主界面：炭灰画布与下沉式侧边栏 / Codex Dark main view with the charcoal canvas](assets/screenshots/zh-dark-main.png)

![Codex Dark 设置页 / Codex Dark settings page](assets/screenshots/zh-dark-settings.png)

![Codex Dark 代码编辑与 diff 配色 / Codex Dark editor with diff colors](assets/screenshots/zh-dark-editor.png)

## 安装方法

### 环境要求

- DeepSeek Harness `>= 0.2.2-rc.3`（`package.json` 中的 `dsh.engines.dsh` 声明）；
- 可用的 `dsh` 命令行，或桌面端自带的插件管理界面；
- 使用命令行安装时需要 `pnpm` 可用；
- 使用本地目录安装时需要 Node.js 与 Git（用于克隆）。

### 从 GitHub 安装

```bash\ndsh plugin --profile web add "github:Sonnet360/dsh-codex-style"\n```\n\n这条命令已在 DSH 0.2.2-rc.5 上实测通过：pnpm 从 GitHub 取到 `dsh-codex-style 1.0.0`，插件正常加载，\n设置里出现「Codex 风格」，控制台没有报错。仓库里已经包含构建好的 `lib/`，不需要自己编译。`--profile`\n是必填项，请把 `web` 换成你实际使用的配置名；命令会把参数交给该配置目录里的 pnpm，因此需要 `pnpm` 可用。

这里的安装命令由维护者在发布前填入并实测。在它被填入之前，请使用下面的本地目录方式。

### 从本地目录安装（已验证）

```bash
git clone https://github.com/Sonnet360/dsh-codex-style.git
dsh plugin --profile web add "D:\dsh-codex-style"
```

把最后一行里的 `D:\dsh-codex-style` 换成克隆目录的绝对路径。`--profile` 在 DSH 0.2.2-rc.5 中是必填项（`dsh plugin --help` 显示 `--profile <name>` 为必填，CLI 源码里也标了 required），不带会直接报错；`web` 是目标 profile 名称，桌面端通常就是 `web`，请按实际使用的 profile 替换。命令会把参数原样转交给该 profile 目录下的 pnpm，所以需要 `pnpm` 可用。

> 仓库里带有构建好的 `lib/host/index.js` 与 `lib/client.js`，克隆后直接安装即可。只有你自己修改了 `src/` 时才需要在克隆目录执行 `npm install` 与 `npm run build` 重新生成入口文件。

也可以不走命令行：在桌面端的插件管理界面选择该本地目录安装（入口名称随 DSH 版本不同，请以实际界面为准）。

### 启用插件并打开设置

1. 在 **插件** 页确认 **Codex Style**（`dsh-codex-style`）已启用；
2. 刷新页面，或重启 DSH；
3. 打开 **设置 → Codex Style**，在其中选择外观、界面语言与配色方案。

### 关于 npm 包名（重要）

npm 上已经存在一个同名的 `dsh-codex-style` 包，但它由另一位发布者维护（`npm view dsh-codex-style` 显示：仓库 `fegnze/dsh-codex-style`、许可证 Zlib、最新版本 0.1.4），与本项目无关，也不是本插件的发布渠道。本项目 v1.0.0 尚未发布到 npm，请只使用上面的 GitHub 地址或本地目录方式安装。

### 已核验与预期

已核验：

- `package.json` 声明了 bundle patch、引擎范围、Web 客户端入口与导出映射（`dsh.engines.dsh`、`dsh.bundle.patch`、`dsh.client`、`exports`）；
- `dsh plugin --profile <name> add ...` 会把参数转交给 profile 目录下的 pnpm，且 `--profile` 为必填项；
- 本插件以本地 `file:` 依赖安装进 DSH profile（`web` / `shots`），并在 DSH `0.2.2-rc.5` 上加载、渲染出本页截图；
- `dsh plugin --profile web add "github:Sonnet360/dsh-codex-style"` 从 GitHub 安装成功：pnpm 解析到 `dsh-codex-style 1.0.0`，插件在 `web` profile 中加载，设置里出现「Codex 风格」，控制台无报错。

预期但未逐项实机核验：

- 桌面端插件管理界面中的本地目录安装入口（入口名称随 DSH 版本变化）；
- 除 `0.2.2-rc.5` 之外的其他 DSH 版本。

## 兼容性

| 项目 | 说明 |
| --- | --- |
| DSH 版本 | `>= 0.2.2-rc.3`，见 `package.json` 的 `dsh.engines.dsh` |
| 已验证版本 | 本仓库的开发、截图与本地验证使用 DSH `0.2.2-rc.5`（`dsh --version`） |
| 运行平台 | 仅 Web 界面（`dsh.client.platform` 为 `web`），桌面应用内嵌的 Web 界面同样适用 |
| React | `^18.2.0` 或 `^19.0.0`（由宿主提供，插件不打包） |
| @deepseek-ai/schemastery | `>= 3.18.0`（由宿主提供，插件不打包） |
| 界面范围 | 插件设置页与整套 Web 界面配色；命令行 TUI、headless 等无 Web 界面的形态不适用 |

最低版本按 `package.json` 声明为 `0.2.2-rc.3`。项目中没有逐版本回归的版本清单；上表的 `0.2.2-rc.5` 是本仓库实际开发与截图所用版本，其他版本上的表现请以实际测试为准。

## 配置与使用

### 打开设置页

安装并启用插件后，进入 **设置 → Codex 风格**。整个页面分为“外观 / 界面语言 / 配色方案 / 关于”四部分。

### 外观

三张卡片：**Codex Light**、**Codex Dark**、**跟随系统**。点击即可切换，当前生效的卡片带有“使用中”标记。切换会写入宿主的主题偏好，由 DSH 持久化；选择“跟随系统”时，界面会随操作系统的浅色/深色设置自动变化。

### 界面语言

分段选择器提供 **跟随系统 / 简体中文 / English** 三个选项，点击立即生效。选择结果保存在插件配置中，下次打开仍然是同一个语言；选回“跟随系统”即恢复上面的自动检测规则。

### 配色方案

列表第一项是 **Codex 默认**，即内置的浅色与深色配色，不可删除。下面是自定义方案：

- **新建方案**：从 Codex 配色出发新建一个方案，并直接进入编辑状态；
- **使用**：点击方案行即可切换到该方案；
- **复制**：以当前方案为模板复制一份，名称自动追加后缀；
- **重命名**：在编辑器的“方案名称”输入框中修改，按回车或移开焦点即可保存，名称最长 24 个字符；
- **删除**：删除前会弹出确认对话框；如果删除的是正在使用的方案，界面会回到 Codex 默认配色；
- **恢复默认颜色**：清空该方案的所有颜色覆盖，回到 Codex 配色，方案本身保留。

编辑器中的五个种子颜色：

- **背景**、**文字**、**代码块**、**链接**：分别提供浅色与深色两个取值；
- **强调色**：两个外观共用同一个颜色；
- 每项都可以用取色器选色，也可以直接输入 `#rrggbb` 十六进制值；旁边的小按钮可清除该覆盖项，恢复为自动推导值。

**分隔方式**提供“细线”与“色块”两种：细线使用极细的分隔线；“色块”则改用背景色阶区分区域。编辑器下方还有浅色、深色两个实时预览。

### 保存与恢复

所有改动都会即时写入 DSH 的插件配置（保存在 profile 中），不需要额外的“保存”按钮，重启 DeepSeek Harness 后依然有效。最多可保存 16 个自定义方案；达到上限后“新建方案”与“复制”按钮会变为禁用。

## 常见问题

### 1. 设置里找不到“Codex 风格”，界面也没有变化

先确认插件已安装并启用：打开 **插件** 页，检查对应条目是否处于启用状态；再从 **设置 → Codex 风格** 打开设置页。刚安装完通常需要重启 DSH 或刷新页面。如果设置页出现“当前版本的 DeepSeek Harness 未提供主题服务，无法在此切换外观。”的提示，说明宿主的主题服务不可用，请升级到 `>= 0.2.2-rc.3` 后再试。

另外确认没有误装 npm 上的同名包：本项目的安装地址必须是本仓库（见上文“关于 npm 包名”）。

### 2. 界面语言不是简体中文

检查设置页“界面语言”的选项。处于“跟随系统”时，插件会按宿主语言、系统语言、浏览器语言的顺序检测，非中文、非英文的系统会回退为简体中文。手动选择“简体中文”可以立即固定语言；系统的语言设置变更后，可能需要重启 DSH 才会重新检测。

### 3. 修改没有保存，提示“保存失败，请重试”

这通常表示写入 DSH 配置被拒绝，例如配置文件只读、profile 目录权限不足，或设置表单尚未就绪。确认配置文件可写后重试；如果设置页整体处于只读状态，输入控件会被禁用，需要先解决宿主侧的配置权限问题。

### 4. 无法新建方案，按钮是灰的

自定义方案最多 16 个。删除不再需要的方案后即可继续新建；方案数量达到上限时，“复制”同样不可用。

### 5. 想恢复默认外观与配色

在“配色方案”中选择 **Codex 默认** 回到内置配色；在某个方案内点击“恢复默认颜色”只清空该方案的颜色覆盖；在“外观”中选择 **跟随系统** 可以交还给系统控制浅色/深色；语言选择 **跟随系统** 即可恢复自动检测。

### 6. 删除正在使用的方案后界面变回了默认配色

这是预期行为。删除方案时如果它正在使用，界面会回到 Codex 默认配色，避免出现无配色可用的状态。重新选择一个方案即可。

### 7. 自定义颜色看不清文字

插件会自动校正对比度：正文与背景至少约 7:1，链接与强调色至少约 4.5:1。如果仍然觉得不协调，建议只调整背景与文字两个种子颜色，其余色阶交给插件推导，通常更稳定。

### 8. 卸载插件后如何彻底还原

在 **插件** 页停用或卸载插件，然后重启 DSH。插件注入的是主题 token 覆盖层，停用后会自行撤销，界面回到 DSH 默认主题；插件配置随插件条目一起移除。命令行卸载：

```bash
dsh plugin --profile web remove dsh-codex-style
```

## 许可证

本项目以 [MIT 许可证](LICENSE) 发布，Copyright (c) 2026 Sonnet360。

第三方说明：项目不包含 OpenAI、Anthropic 或 Claude 的商标、图标与界面素材，也没有复用任何 Anthropic/Claude 相关资源。Codex 风格来自对公开视觉语言的独立实现（配色数值、灰阶层次与分隔方式），仅作风格致敬；插件运行时使用宿主提供的 React，不打包第三方 UI 资源。

## 链接与致谢

- 代码仓库：<https://github.com/Sonnet360/dsh-codex-style>
- 问题反馈：<https://github.com/Sonnet360/dsh-codex-style/issues>
- DeepSeek Harness：本插件的宿主环境，插件依赖其主题服务与插件机制；
- DSH Market：社区插件市场，插件设置页的“关于”区域提供了入口；
- OpenAI Codex：视觉灵感来源。再次说明，本项目与 OpenAI 无隶属关系，也不是官方产品。

感谢 DeepSeek Harness 提供可扩展的主题与插件接口，也感谢所有提交问题与建议的使用者。

---

<a id="english"></a>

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
