import { test } from "node:test";
import assert from "node:assert/strict";
import {
  FALLBACK_LANGUAGE,
  LANGUAGE_LABELS,
  LANGUAGE_PREFERENCES,
  isEligiblePreference,
  isLanguagePreference,
  matchLanguage,
  normalizeLanguagePreference,
  normalizeLocaleTag,
  resolveLanguage,
} from "../src/i18n/locale.ts";

test("locale constants expose the two shipped languages and the Chinese fallback", () => {
  assert.equal(FALLBACK_LANGUAGE, "zh-CN");
  assert.deepEqual(LANGUAGE_PREFERENCES, ["system", "zh-CN", "en"]);
  assert.deepEqual(LANGUAGE_LABELS, { "zh-CN": "简体中文", en: "English" });
});

test("isLanguagePreference and normalizeLanguagePreference accept only canonical values", () => {
  for (const value of ["system", "zh-CN", "en"]) {
    assert.equal(isLanguagePreference(value), true);
    assert.equal(normalizeLanguagePreference(value), value);
  }
  for (const value of ["EN", "en-US", "zh", "zh-cn", "zh_CN", "fr", "", null, undefined, 42, ["en"]]) {
    assert.equal(isLanguagePreference(value), false, "input " + JSON.stringify(value));
    assert.equal(normalizeLanguagePreference(value), "system");
  }
});

test("normalizeLocaleTag trims, lowercases and converts underscores", () => {
  assert.equal(normalizeLocaleTag(" en-US "), "en-us");
  assert.equal(normalizeLocaleTag("ZH_cn"), "zh-cn");
  assert.equal(normalizeLocaleTag("en.UTF-8"), "en.utf-8");
  assert.equal(normalizeLocaleTag(""), null);
  assert.equal(normalizeLocaleTag("   "), null);
  assert.equal(normalizeLocaleTag(42), null);
  assert.equal(normalizeLocaleTag(null), null);
  assert.equal(normalizeLocaleTag(undefined), null);
});

test("matchLanguage maps every Chinese and English tag variant", () => {
  const cases = [
    ["en", "en"],
    ["en-US", "en"],
    ["en-GB", "en"],
    ["EN_us", "en"],
    ["en-US.UTF-8", "en"],
    ["zh", "zh-CN"],
    ["zh-CN", "zh-CN"],
    ["zh-Hans", "zh-CN"],
    ["zh-Hant", "zh-CN"],
    ["ZH_cn", "zh-CN"],
    ["  zh-TW  ", "zh-CN"],
  ];
  for (const [input, expected] of cases) {
    assert.equal(matchLanguage(input), expected, "input " + input);
  }
});

test("matchLanguage rejects unsupported, empty and non-string tags", () => {
  for (const input of ["fr-FR", "fr", "de", "ja-JP", "es", "", "   ", "x", 42, null, undefined, {}]) {
    assert.equal(matchLanguage(input), null, "input " + JSON.stringify(input));
  }
});

test("an explicit plugin preference always wins over detection", () => {
  assert.equal(resolveLanguage("en", { host: "zh-CN", navigator: ["zh-CN"] }), "en");
  assert.equal(resolveLanguage("zh-CN", { host: "en-US", navigator: ["en-US"] }), "zh-CN");
  assert.equal(resolveLanguage("en", { host: "fr-FR", navigator: ["zh-CN"] }), "en");
});

test("system detection prefers the host locale over the browser languages", () => {
  assert.equal(resolveLanguage("system", { host: "en-US", navigator: ["zh-CN"] }), "en");
  assert.equal(resolveLanguage("system", { host: "zh-CN", navigator: ["en-US"] }), "zh-CN");
  assert.equal(resolveLanguage("system", { host: "en-GB" }), "en");
});

test("the bridge and system sources are consulted only when the host reports nothing", () => {
  assert.equal(resolveLanguage("system", { bridge: "en-GB" }), "en");
  assert.equal(resolveLanguage("system", { bridge: "zh-CN" }), "zh-CN");
  assert.equal(resolveLanguage("system", { system: "en-US" }), "en");
  // A host locale that reports an untranslated language wins the priority
  // order, so it falls back to zh-CN rather than deferring to bridge or system.
  assert.equal(resolveLanguage("system", { host: "fr-FR", bridge: "en-GB" }), "zh-CN");
  assert.equal(resolveLanguage("system", { host: "fr-FR", bridge: "de", system: "en-US" }), "zh-CN");
});

test("the browser language list is the last resort and its first tag decides", () => {
  assert.equal(resolveLanguage("system", { navigator: ["en-US", "zh-CN"] }), "en");
  assert.equal(resolveLanguage("system", { navigator: ["zh-CN", "en-US"] }), "zh-CN");
  assert.equal(resolveLanguage("system", { navigator: ["fr-FR", "en-US"] }), "zh-CN");
  assert.equal(resolveLanguage("system", { navigator: ["fr-FR", "zh-CN"] }), "zh-CN");
  assert.equal(resolveLanguage("system", { navigator: [] }), "zh-CN");
  assert.equal(resolveLanguage("system", { navigator: "en-US" as unknown as string[] }), "zh-CN");
  // The browser list never overrides an authoritative host locale.
  assert.equal(resolveLanguage("system", { host: "ru", navigator: ["en-US"] }), "zh-CN");
});

test("empty sources are ignored while parsing continues", () => {
  assert.equal(resolveLanguage("system", { host: "", bridge: "   ", navigator: ["", "zh-CN"] }), "zh-CN");
  assert.equal(resolveLanguage("system", { host: null, bridge: null, system: null, navigator: null }), "zh-CN");
});

test("unsupported host locales fall back to zh-CN when nothing else matches", () => {
  assert.equal(resolveLanguage("system", { host: "fr-FR" }), "zh-CN");
  assert.equal(resolveLanguage("system", { host: "ja-JP", navigator: ["fr-FR"] }), "zh-CN");
  assert.equal(resolveLanguage("system"), "zh-CN");
  assert.equal(resolveLanguage("system", {}), "zh-CN");
});

test("a supported host locale still wins when the bridge disagrees", () => {
  assert.equal(resolveLanguage("system", { host: "en", bridge: "zh-CN" }), "en");
  assert.equal(resolveLanguage("system", { host: "zh-CN", bridge: "en" }), "zh-CN");
});

test("isEligiblePreference mirrors the accepted preference list", () => {
  assert.equal(isEligiblePreference("system"), true);
  assert.equal(isEligiblePreference("zh-CN"), true);
  assert.equal(isEligiblePreference("en"), true);
  assert.equal(isEligiblePreference("fr" as unknown as Parameters<typeof isEligiblePreference>[0]), false);
});
