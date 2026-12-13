import { test } from "node:test";
import assert from "node:assert/strict";
import {
  DICTIONARIES,
  chinese,
  createTranslator,
  emptyKeys,
  english,
  interpolate,
  missingKeys,
} from "../src/i18n/dictionaries.ts";

const englishKeys = Object.keys(english);
const chineseKeys = Object.keys(chinese);

test("english and chinese ship exactly the same key set", () => {
  assert.deepEqual(missingKeys(english, chinese), []);
  assert.deepEqual(missingKeys(chinese, english), []);
  assert.deepEqual(chineseKeys, englishKeys);
  assert.ok(englishKeys.length > 0);
});

test("every translation is a non-empty string", () => {
  assert.deepEqual(emptyKeys(english), []);
  assert.deepEqual(emptyKeys(chinese), []);
  for (const dictionary of [english, chinese]) {
    for (const [key, value] of Object.entries(dictionary)) {
      assert.equal(typeof value, "string", key);
      assert.ok(value.trim().length > 0, "empty value for " + key);
    }
  }
});

test("keys are dotted identifiers", () => {
  for (const key of englishKeys) {
    assert.ok(key.indexOf(".") > 0, "expected a dotted key, got " + key);
    assert.equal(key.trim(), key);
    assert.equal(/\s/.test(key), false, "key contains whitespace: " + key);
  }
});

test("translators never leak a raw key for a shipped key", () => {
  const keySet = new Set([...englishKeys, ...chineseKeys]);
  for (const language of ["en", "zh-CN"]) {
    const translator = createTranslator(language);
    for (const key of englishKeys) {
      const value = translator.t(key);
      assert.notEqual(value, key, language + " translated " + key + " to itself");
      assert.equal(keySet.has(value), false, "translation for " + key + " is another key");
    }
  }
});

test("every key without a placeholder resolves to a placeholder-free string", () => {
  const translator = createTranslator("en");
  for (const key of englishKeys) {
    if (english[key]!.indexOf("{") !== -1) continue;
    const value = translator.t(key);
    assert.equal(value.indexOf("{"), -1, "unexpected placeholder in " + key);
    assert.equal(value.indexOf("}"), -1, "unexpected placeholder in " + key);
  }
});

test("interpolate replaces named placeholders and stringifies numbers", () => {
  assert.equal(interpolate("Hello {name}", { name: "World" }), "Hello World");
  assert.equal(interpolate("{limit} schemes", { limit: 16 }), "16 schemes");
  assert.equal(interpolate("{a}/{b}", { a: "x", b: 2 }), "x/2");
  assert.equal(interpolate("no placeholders", { name: "X" }), "no placeholders");
});

test("interpolate leaves unknown placeholders untouched", () => {
  assert.equal(interpolate("Hello {name}", {}), "Hello {name}");
  assert.equal(interpolate("{known} {missing}", { known: "here" }), "here {missing}");
});

test("placeholder-bearing translations interpolate completely", () => {
  const values = { name: "Codex Dark", limit: 16, field: "Text", appearance: "Dark" };
  for (const dictionary of [english, chinese]) {
    const language = dictionary === english ? "en" : "zh-CN";
    const translator = createTranslator(language);
    for (const key of englishKeys) {
      const value = translator.t(key, values);
      assert.equal(value.indexOf("{"), -1, "leftover placeholder in " + language + " " + key);
      assert.equal(value.indexOf("}"), -1, "leftover placeholder in " + language + " " + key);
    }
  }
});

test("createTranslator reports its language and key coverage", () => {
  const en = createTranslator("en");
  assert.equal(en.language, "en");
  assert.equal(en.has("theme.switched"), true);
  assert.equal(en.has("not.a.key"), false);
  const zh = createTranslator("zh-CN");
  assert.equal(zh.language, "zh-CN");
  assert.equal(zh.has("theme.switched"), true);
});

test("createTranslator falls back to the Chinese dictionary for unknown languages", () => {
  const unknown = createTranslator("fr-FR");
  assert.equal(unknown.language, "fr-FR");
  assert.equal(unknown.t("common.save"), chinese["common.save"]);
  assert.equal(unknown.has("common.save"), true);
});

test("createTranslator falls back to the key for a key missing everywhere", () => {
  const translator = createTranslator("en");
  assert.equal(translator.t("does.not.exist"), "does.not.exist");
  assert.equal(translator.has("does.not.exist"), false);
});

test("createTranslator falls back to chinese when a key is missing from english", () => {
  const saved = english["common.save"];
  delete english["common.save"];
  try {
    assert.deepEqual(missingKeys(chinese, english), ["common.save"]);
    const translator = createTranslator("en");
    assert.equal(translator.t("common.save"), chinese["common.save"]);
    assert.equal(translator.has("common.save"), false);
  } finally {
    if (saved !== undefined) english["common.save"] = saved;
  }
});

test("product names are bilingual-invariant", () => {
  for (const dictionary of [english, chinese]) {
    assert.equal(dictionary["theme.light.name"], "Codex Light");
    assert.equal(dictionary["theme.dark.name"], "Codex Dark");
    assert.equal(dictionary["nav.title"]!.indexOf("Codex"), 0);
    assert.ok(dictionary["meta.title"]!.indexOf("Codex") >= 0);
  }
  assert.equal(createTranslator("zh-CN").t("theme.light.name"), "Codex Light");
  assert.equal(createTranslator("zh-CN").t("theme.dark.name"), "Codex Dark");
});

test("DICTIONARIES exposes exactly the two shipped languages", () => {
  assert.deepEqual(Object.keys(DICTIONARIES).sort(), ["en", "zh-CN"]);
  assert.equal(DICTIONARIES.en, english);
  assert.equal(DICTIONARIES["zh-CN"], chinese);
});

test("missingKeys compares by ownership, not by value", () => {
  assert.deepEqual(missingKeys({ a: "", b: "" }, { a: "" }), ["b"]);
  assert.deepEqual(missingKeys({ a: "", b: "" }, { a: "different", b: "different" }), []);
  assert.deepEqual(missingKeys({ a: "" }, { a: "", extra: "" }), []);
});
