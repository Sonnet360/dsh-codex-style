# Changelog / 更新日志

This file records released deliverables. Entries describe shipped versions rather than individual
commits; the history itself lives in the repository. Dates use the maintainer's local date (UTC+03:00).

本文件记录已经发布的成果。条目描述的是发布版本，而不是逐条提交记录；提交历史见仓库。
日期采用维护者本地时间（UTC+03:00）。

## [1.0.0] - 2026-12-13 — First stable release / 首个正式版本

First public release: the Claude/Clawd-inspired skin is replaced by a complete Codex-inspired
redesign of the DeepSeek Harness web interface, keeping the theme editor and adding bilingual
interface support.

首个公开发布：界面由此前的 Claude/Clawd 风格主题改为完整的 Codex 风格重绘，保留配色方案编辑器，
并新增中英双语界面支持。

### Added / 新增

- **Complete Codex-inspired redesign of the DSH web GUI.** The palette is delivered as one
  non-destructive override layer: 171 host design tokens (`--dsw-alias-*`, `--dsw-specific-*`,
  semantic status colours, `--shiki-token-*` syntax pairs) plus 28 structure/material tokens,
  199 values in total (palette tokens carry a light/dark pair, structure tokens are single
  values such as radii and blur).
  整套 DSH Web 界面以 Codex 视觉语言重绘：以 token 覆盖层实现，171 个配色 token + 28 个结构 token。
- **Two complete appearances with independent palettes:**
  - Codex Light — background `#ffffff`, text `#1a1c1f`, accent `#339cff`, code block `#fcfcfc`,
    link `#1c64c8`.
  - Codex Dark — background `#181818`, text `#dfdfdf`, accent `#99ceff`, code block `#101010`,
    link `#99ceff`; the sidebar sinks below the canvas and raised surfaces lighten step by step.
  - Semantic states for both: success `#00a240` / `#40c977`, warning `#e25507` / `#ff8549`,
    danger `#e02e2a` / `#ff6764`, done `#7c3aed` / `#a78bfa`.
  - 两套完整外观，各自独立的浅色与深色配色。
- **Preserved theme customisation.** The built-in Codex palette plus custom schemes: create,
  duplicate, rename (up to 24 characters), recolour the five seed colours (background, text,
  accent, code, link), pair each seed as a light/dark value (accent is shared), switch the edge
  treatment between hairline (`highlight`) and surface (`surface`), reset individual overrides,
  delete a scheme behind a confirmation dialog, and select the active scheme. The 16-scheme cap
  is enforced in both the page and the store. Schemes persist in the profile through the plugin's
  settings form (`language`, `schemes`, `activeScheme`) and are restored after restart.
  保留主题自定义能力：内置 Codex 配色 + 自定义方案（新建、复制、重命名、改色、改分隔风格、
  单色重置、删除、选用），最多 16 个，写入配置并在重启后恢复。
- **Automatic interface-language detection** for the plugin's own settings page: host UI language,
  then desktop bridge, then operating system, then the browser language list; `zh*` resolves to
  Simplified Chinese, `en*` to English, and every unsupported language falls back to Simplified
  Chinese, including an unsupported-locale fallback. A manual override (system / 简体中文 / English)
  is optional and remembered. 88 messages per language; locale JSON is generated from the
  dictionaries.
  自动检测界面语言（宿主 → 桌面桥接 → 系统 → 浏览器），中英之外的语种回退简体中文，可手动覆盖并记住。
- **Codex Style settings page** in the `settings.section` slot: appearance cards (light / dark /
  system) with an in-use badge, the language selector, the scheme list with per-scheme actions,
  a scheme editor with live light and dark previews, and an About panel with version and links.
  设置页包含外观、界面语言、配色方案、关于四部分，方案编辑器带浅色/深色实时预览。
- **Original icon set and screenshots:** SVG master plus 32 / 180 / 512 px PNGs documented in
  `assets/ICON.md`; screenshots for both languages and both appearances.
  原创图标（SVG + 三种尺寸 PNG）与两语言、两外观的截图。
- **DSH packaging:** `dsh.bundle.patch` points at `cordis.patch.yml`, which registers the
  `ui-skin-codex-style` bundle; `dsh.client` exposes the web bundle (`immediately: true`);
  `exports` cover the host entry, the client bundle, generated locale JSON, screenshots and
  `skin.json`. `engines.dsh` is `>=0.2.2-rc.3`.
  DSH 打包：bundle 补丁、web 客户端入口、导出映射与 `engines.dsh` 声明。
- **Test suite:** 139 unit tests across seven files — colour maths, scheme parsing and limits,
  settings form handling, locale resolution, dictionary parity, theme token generation, and the
  client store. Measured with `node --test tests`: 139 tests, 139 pass, 0 fail.
  139 个单元测试全部通过（`node --test tests`）。
- **Documentation:** bilingual README (`docs/readme.zh.md`, `docs/readme.en.md`), bilingual release
  notes, `THIRD_PARTY_NOTICES.md`, and the DSH Market metadata draft.
  中英双语文档、第三方声明与市场元数据草稿。

### Changed / 变更

- **Radii tightened to Codex geometry:** `xs` 4 px, `sm` 6 px, `md` 8 px, `lg` 10 px, `xl` 12 px,
  panel 16 px — against the host's 4 / 8 / 12 / 16 / 20 / 28 px.
  圆角收窄为 4/6/8/10/12/16 px，接近 Codex 的克制比例。
- **Opaque overlays:** mask blur `none`, menu backdrop filter `none`, elevation stroke taken from
  `--dsw-alias-border-l3`, and contact shadows (`--dsw-shadow-lv2` / `lv3`) instead of surfaces
  floating far off the page.
  浮层改为不透明面板，去掉毛玻璃与远距离浮起阴影。
- **Contrast correction:** measured against the canvas, body text is 17.1:1 (light) and 13.3:1
  (dark), secondary text 5.5:1 and 7.1:1, links 5.67:1 and 10.7:1. Tertiary metadata text stays at
  3.3:1 (light) and 4.2:1 (dark), matching Codex itself, so it is only used for non-essential hints.
  实测对比度：正文 17.1:1 / 13.3:1，次级文字 5.5:1 / 7.1:1，链接 5.67:1 / 10.7:1；
  三级元信息文字为 3.3:1 / 4.2:1（与 Codex 一致），仅用于非关键提示。
- **Focus ring, syntax and icon greys:** per-appearance focus ring (`#2f8ee0` / `#339cff`), a
  rewritten Shiki syntax palette (9 token pairs), neutralised onboarding gradient rings, and fixed
  static DeepSeek icon greys (400 / 450 / 500).
  焦点环、代码高亮、引导页渐变光晕与静态图标灰阶按新配色重新定义。
- **Settings styling is plugin-owned:** 81 rule blocks, almost all scoped to `dcs-*` classes; the
  only global rules are a 200 ms body background/colour transition and `::selection`.
  设置页样式收敛到插件自己的 `dcs-*` 类上，全局规则仅保留 body 过渡与选区颜色。
- **Host auto form disabled:** `settings.configure({ auto: false })` lets the plugin render its own
  settings page instead of the host-generated form.
  关闭宿主自动表单，由插件自行渲染设置页。
- **Idempotent theme application:** overrides are skipped when the computed JSON is unchanged, and
  the new value is claimed before registering so the plugin's own `theme/change` listener cannot
  loop on itself.
  主题应用幂等：配色未变化时跳过注册，并先占位再写入，避免自身监听器反复触发。

### Removed / 移除

- **The original Claude/Clawd mascot and identity.** No pixel-crab mascot or animation, no
  Claude/Anthropic naming, palette, branding or branded surfaces anywhere in the UI.
  移除原有 Claude/Clawd 吉祥物与身份：不再有像素螃蟹形象、动画，也不使用 Claude/Anthropic 的
  命名、配色与品牌界面。
- **No bundled webfonts.** The previous skin shipped Inter, JetBrains Mono, Noto Serif and a pixel
  font; this release inherits host/system typography instead.
  不再内置 Web 字体（Inter、JetBrains Mono、Noto Serif 与像素字体均未随包分发），文字继承宿主字体。
- **No bundled rendering engine, no third-party UI runtime, and no dependency on the earlier skin.**
  不内置渲染引擎、不引入第三方 UI 运行时，也不依赖此前的皮肤包。
- **No package-manager publication accompanies this release.** Distribution is the GitHub
  repository only.
  本发布不通过包管理器分发，仅通过 GitHub 仓库分发。

### Fixed / 修复

All items below were found and fixed before the first release; there is no earlier public version.
以下问题均在首个版本发布前发现并修复，此前没有公开版本。

- **Theme-registration re-entrancy loop:** applying overrides fires the host's `theme/change` event,
  which re-entered the plugin's listener. The computed JSON is now claimed before the theme service
  is touched, so the layer registers once per real change.
  修复主题注册自触发循环。
- **Corrupted scheme list from one bad row:** invalid rows are dropped individually, duplicate ids
  are removed, and overflow past the cap is counted instead of losing the whole list.
  修复单个损坏方案导致整个列表失效的问题。
- **Unreadable user palettes:** low-contrast user choices are corrected at apply time instead of
  rendering unreadable text.
  修复用户自选低对比度配色导致文字不可读的问题。
- **Stale appearance after an external theme change:** the store now syncs when the host switches
  theme from outside the plugin.
  修复宿主主题在插件之外切换后外观不更新的问题。
- **False success on refused writes:** a rejected settings write rolls the UI back and reports
  `error.saveFailed` instead of showing an unsaved state as applied.
  修复配置写入被拒绝时界面状态不真实的问题。
- **Missing or empty translations:** dictionary parity is asserted by tests so no key can ship
  untranslated in either language.
  修复缺失或空白的翻译条目。

### Compatibility / 兼容性

- **DeepSeek Harness:** `engines.dsh` = `>=0.2.2-rc.3`. Theme token names were audited against the
  DSH 0.2.2-rc.5 theme sources. Other releases — including later `0.3.0-rc.x` builds — were not
  verified for this release.
- **DSH 版本：** `engines.dsh` 为 `>=0.2.2-rc.3`；主题 token 依据 0.2.2-rc.5 的源码核对。
  其他版本（包括之后的 `0.3.0-rc.x`）未在本次发布中验证。
- **Platform:** web UI only (`dsh.client.platform` = `web`); the desktop app embeds the same web
  interface.
- **平台：** 仅 Web 界面；桌面端内嵌同一套 Web 界面。
- **Host-provided peer dependencies:** `@deepseek-ai/schemastery` `>=3.18.0`, `react` / `react-dom`
  `^18.2.0 || ^19.0.0`.
- **宿主提供的 peer 依赖：** `@deepseek-ai/schemastery`、`react`、`react-dom`。
- **Installation routes:** a local checkout of the repository, or the GitHub repository through the
  DSH plugin command. The local-checkout route was exercised end to end; the GitHub-source route is
  documented but was not regression-tested one by one. The plugin must be enabled on the Plugins
  page and DSH reloaded (or restarted) afterwards.
- **安装方式：** 本地克隆或通过 DSH 插件命令从 GitHub 安装。本地克隆路线已做端到端验证；
  GitHub 源码安装路线已写入文档，但未逐项回归验证。安装后需在插件页面启用并刷新（或重启）DSH。
- **Licence:** MIT, © 2026 Sonnet360. No OpenAI or Anthropic assets, fonts, icons or trademarks are
  included; the visual language is an independent implementation of publicly observable design.
- **许可：** MIT，© 2026 Sonnet360。不包含 OpenAI 或 Anthropic 的素材、字体、图标或商标。
