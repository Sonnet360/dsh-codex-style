/**
 * Interface dictionaries for DSH Codex Style.
 *
 * English is the reference dictionary: its keys define {@link TranslationKey},
 * and the Chinese dictionary is checked against the same key set, so a missing
 * translation is a type error and a test failure at once.
 *
 * Keys are flat and dotted (`section.palette.title`) rather than nested objects,
 * which keeps the two dictionaries easy to diff, search and compare key by key.
 * `scripts/gen-locale-json.mjs` expands exactly these keys into the nested
 * `locale/en.json` and `locale/zh.json` files shipped with the plugin. A key that
 * is both a leaf and the prefix of another key cannot be expanded as-is, so the
 * generator keeps the leaf value and emits its descendants as one compound child
 * key right after it: `scheme.reset` stays `reset`, and `scheme.reset.done`
 * becomes `"reset.done"` beside it. Colliding keys sit next to each other below,
 * so the generated JSON reads in the intended order.
 *
 * Strings use `{name}` placeholders, interpolated by `createTranslator`.
 */

/** Every translatable string of the plugin, keyed by dotted name. */
export type Translation = Record<string, string>

/** The reference dictionary. */
export const english: Translation = {
  "nav.title": "Codex Style",
  "page.title": "Codex Style",
  "page.subtitle": "A Codex-inspired look for DeepSeek Harness, with two complete appearances and your own color schemes.",
  "section.appearance.title": "Appearance",
  "section.appearance.hint": "Both appearances restyle the whole interface, not just the background.",
  "theme.light.name": "Codex Light",
  "theme.light.hint": "White canvas, hairline borders, dark labels.",
  "theme.dark.name": "Codex Dark",
  "theme.dark.hint": "Charcoal canvas, recessed sidebar, softened labels.",
  "theme.system.name": "Follow system",
  "theme.system.hint": "Follows the system appearance automatically.",
  "theme.active": "In use",
  "theme.switched": "Appearance changed to {name}.",
  "theme.unavailable": "This version of DeepSeek Harness does not expose the theme service, so the appearance cannot be switched here.",
  "section.language.title": "Interface language",
  "section.language.hint": "By default the language follows your system. Only Chinese and English have translations; the interface falls back to Simplified Chinese for any other language.",
  "language.system": "Follow system",
  "language.systemHint": "Detect the language automatically",
  "language.zh-CN": "简体中文",
  "language.en": "English",
  "language.fallbackHint": "Languages other than Chinese and English fall back to Simplified Chinese.",
  "language.changed": "Interface language changed.",
  "section.palette.title": "Color schemes",
  "section.palette.hint": "Start from the Codex palette and adjust the five key colors; every other shade is derived automatically.",
  "scheme.builtin": "Codex default",
  "scheme.builtinHint": "Built-in light and dark palettes",
  "scheme.custom": "Custom",
  "scheme.inUse": "In use",
  "scheme.new": "New scheme",
  "scheme.defaultName": "New scheme",
  "scheme.copySuffix": "Copy",
  "scheme.use": "Use",
  "scheme.duplicate": "Duplicate",
  "scheme.rename": "Rename",
  "scheme.delete": "Delete",
  "scheme.delete.title": "Delete this scheme?",
  "scheme.delete.body": "“{name}” will be removed permanently. If it is in use, the Codex default palette returns.",
  "scheme.edit": "Edit",
  "scheme.done": "Done",
  "scheme.reset": "Reset colors",
  "scheme.reset.done": "Colors reset to the Codex palette.",
  "scheme.empty": "No custom schemes yet. Create one to adjust the palette.",
  "scheme.limit": "You can keep up to {limit} custom schemes.",
  "scheme.nameLabel": "Scheme name",
  "scheme.namePlaceholder": "e.g. Ocean Blue",
  "scheme.color.background": "Background",
  "scheme.color.text": "Text",
  "scheme.color.accent": "Accent",
  "scheme.color.code": "Code block",
  "scheme.color.link": "Link",
  "scheme.color.light": "Light",
  "scheme.color.dark": "Dark",
  "scheme.edges.label": "Dividers",
  "scheme.edges.highlight": "Hairline",
  "scheme.edges.surface": "Surface",
  "scheme.edges.hint": "Hairline separates regions with thin rules; Surface uses background fills instead.",
  "scheme.preview.light": "Light preview",
  "scheme.preview.dark": "Dark preview",
  "scheme.created": "Created “{name}”.",
  "scheme.duplicated": "Duplicated as “{name}”.",
  "scheme.renamed": "Renamed to “{name}”.",
  "scheme.deleted": "Deleted “{name}”.",
  "scheme.error.name": "Enter a scheme name.",
  "scheme.error.color": "Enter a valid #rrggbb color.",
  "scheme.error.limit": "The scheme limit is reached. Delete a scheme first.",
  "section.about.title": "About",
  "about.description": "DSH Codex Style is an interface theme for DeepSeek Harness inspired by the visual language of the OpenAI Codex desktop app.",
  "about.disclaimer": "This is a community theme. It is not affiliated with OpenAI and is not an official OpenAI product.",
  "about.version": "Version",
  "about.license": "License",
  "about.repository": "Repository",
  "about.issues": "Report an issue",
  "about.market": "DSH Market",
  "warning.language": "The stored language was invalid and has been reset to “Follow system”.",
  "warning.schemes": "Some custom schemes were invalid and have been skipped.",
  "warning.activeScheme": "The selected scheme no longer exists, so the Codex default palette is in use.",
  "warning.loadFailed": "Saved settings could not be read, so defaults are in use for now.",
  "error.saveFailed": "Could not save the change. Please try again.",
  "common.cancel": "Cancel",
  "common.delete": "Delete",
  "common.save": "Save",
  "common.close": "Close",
  "a11y.themeCard": "Use the {name} appearance",
  "a11y.colorInput": "{field} color ({appearance})",
  "a11y.schemeUse": "Use the {name} scheme",
  "a11y.schemeRow": "Color scheme {name}",
  "meta.title": "DSH Codex Style",
  "meta.description": "A Codex-inspired interface theme for DeepSeek Harness with Codex Light and Codex Dark.",
}

/** Simplified Chinese, the primary audience of this plugin. */
export const chinese: Translation = {
  "nav.title": "Codex 风格",
  "page.title": "Codex 风格",
  "page.subtitle": "为 DeepSeek Harness 打造的 Codex 风格界面，提供两套完整外观与可自定义的配色方案。",
  "section.appearance.title": "外观",
  "section.appearance.hint": "两套外观都会重绘整个界面，而不只是背景颜色。",
  "theme.light.name": "Codex Light",
  "theme.light.hint": "白色画布、细线分隔、深色文字。",
  "theme.dark.name": "Codex Dark",
  "theme.dark.hint": "炭灰画布、下沉式侧边栏、柔和文字。",
  "theme.system.name": "跟随系统",
  "theme.system.hint": "随系统外观自动切换。",
  "theme.active": "使用中",
  "theme.switched": "已切换为“{name}”。",
  "theme.unavailable": "当前版本的 DeepSeek Harness 未提供主题服务，无法在此切换外观。",
  "section.language.title": "界面语言",
  "section.language.hint": "默认跟随系统语言。目前仅提供中文和英文翻译，其他语言会回退为简体中文。",
  "language.system": "跟随系统",
  "language.systemHint": "自动检测界面语言",
  "language.zh-CN": "简体中文",
  "language.en": "English",
  "language.fallbackHint": "除中文和英文外的其他语言将回退为简体中文。",
  "language.changed": "界面语言已切换。",
  "section.palette.title": "配色方案",
  "section.palette.hint": "以 Codex 配色为基础，只需调整五个关键颜色，其余色阶会自动推导。",
  "scheme.builtin": "Codex 默认",
  "scheme.builtinHint": "内置的浅色与深色配色",
  "scheme.custom": "自定义",
  "scheme.inUse": "使用中",
  "scheme.new": "新建方案",
  "scheme.defaultName": "新方案",
  "scheme.copySuffix": "副本",
  "scheme.use": "使用",
  "scheme.duplicate": "复制",
  "scheme.rename": "重命名",
  "scheme.delete": "删除",
  "scheme.delete.title": "删除此方案？",
  "scheme.delete.body": "“{name}”将被永久删除。如果正在使用，界面将恢复为 Codex 默认配色。",
  "scheme.edit": "编辑",
  "scheme.done": "完成",
  "scheme.reset": "恢复默认颜色",
  "scheme.reset.done": "颜色已恢复为 Codex 默认配色。",
  "scheme.empty": "还没有自定义方案。新建一个方案即可调整配色。",
  "scheme.limit": "最多可保存 {limit} 个自定义方案。",
  "scheme.nameLabel": "方案名称",
  "scheme.namePlaceholder": "例如：海洋蓝",
  "scheme.color.background": "背景",
  "scheme.color.text": "文字",
  "scheme.color.accent": "强调色",
  "scheme.color.code": "代码块",
  "scheme.color.link": "链接",
  "scheme.color.light": "浅色",
  "scheme.color.dark": "深色",
  "scheme.edges.label": "分隔方式",
  "scheme.edges.highlight": "细线",
  "scheme.edges.surface": "色块",
  "scheme.edges.hint": "“细线”用极细的分隔线划分区域；“色块”则改用背景色阶区分。",
  "scheme.preview.light": "浅色预览",
  "scheme.preview.dark": "深色预览",
  "scheme.created": "已创建“{name}”。",
  "scheme.duplicated": "已复制为“{name}”。",
  "scheme.renamed": "已重命名为“{name}”。",
  "scheme.deleted": "已删除“{name}”。",
  "scheme.error.name": "请填写方案名称。",
  "scheme.error.color": "请输入有效的 #rrggbb 颜色。",
  "scheme.error.limit": "已达到方案数量上限，请先删除一个方案。",
  "section.about.title": "关于",
  "about.description": "DSH Codex Style 是一款为 DeepSeek Harness 打造的界面主题，灵感来自 OpenAI Codex 桌面应用的视觉风格。",
  "about.disclaimer": "本项目为社区主题，与 OpenAI 无隶属关系，也并非 OpenAI 官方产品。",
  "about.version": "版本",
  "about.license": "许可证",
  "about.repository": "代码仓库",
  "about.issues": "问题反馈",
  "about.market": "DSH Market",
  "warning.language": "已保存的语言设置无效，已重置为“跟随系统”。",
  "warning.schemes": "部分自定义方案数据无效，已自动跳过。",
  "warning.activeScheme": "之前选择的方案已不存在，已改用 Codex 默认配色。",
  "warning.loadFailed": "无法读取已保存的设置，暂时使用默认值。",
  "error.saveFailed": "保存失败，请重试。",
  "common.cancel": "取消",
  "common.delete": "删除",
  "common.save": "保存",
  "common.close": "关闭",
  "a11y.themeCard": "使用“{name}”外观",
  "a11y.colorInput": "{field}颜色（{appearance}）",
  "a11y.schemeUse": "使用方案“{name}”",
  "a11y.schemeRow": "配色方案“{name}”",
  "meta.title": "DSH Codex Style",
  "meta.description": "为 DeepSeek Harness 打造的 Codex 风格界面主题，包含 Codex Light 与 Codex Dark。",
}

/** All shipped dictionaries keyed by BCP-47 language tag. */
export const DICTIONARIES: Record<string, Translation> = {
  'zh-CN': chinese,
  en: english,
}

/** Every key the plugin may translate. */
export type TranslationKey = keyof typeof english

/** Interpolate `{name}` placeholders in a template. */
export function interpolate(template: string, values: Record<string, string | number>): string {
  return template.replace(/\{([a-zA-Z0-9_]+)\}/g, (match, key: string) => {
    const value = values[key]
    return value === undefined ? match : String(value)
  })
}

/** A translate function bound to one language. */
export interface Translator {
  /** Active language tag. */
  language: string
  /** Translate a key, interpolating placeholders. */
  t: (key: TranslationKey, values?: Record<string, string | number>) => string
  /** Whether the key exists in this language. */
  has: (key: string) => boolean
}

/** Build a translator, falling back to Simplified Chinese and then to the key. */
export function createTranslator(language: string): Translator {
  const table = DICTIONARIES[language] ?? chinese
  const fallback = chinese
  return {
    language,
    has: (key: string) => Object.prototype.hasOwnProperty.call(table, key),
    t: (key, values) => {
      const template = table[key] ?? fallback[key] ?? String(key)
      return values === undefined ? template : interpolate(template, values)
    },
  }
}

/** Keys present in one dictionary but missing from another. */
export function missingKeys(reference: Translation, candidate: Translation): string[] {
  return Object.keys(reference).filter((key) => !Object.prototype.hasOwnProperty.call(candidate, key))
}

/** Keys that exist with an empty value. */
export function emptyKeys(dictionary: Translation): string[] {
  return Object.entries(dictionary).filter(([, value]) => value.trim().length === 0).map(([key]) => key)
}
