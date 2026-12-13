import { test } from "node:test";
import assert from "node:assert/strict";
import {
  BUILTIN_SCHEME_ID,
  DEFAULT_SCHEME_NAME,
  DEFAULT_SETTINGS,
  activeScheme,
  addScheme,
  copyScheme,
  languageOrDefault,
  parseSettings,
  parseStoredScheme,
  removeScheme,
  renameStoredScheme,
  resetSchemeColors,
  selectScheme,
  serializeSchemes,
  setSchemeColor,
  setSchemeEdges,
  type CodexSettings,
} from "../src/core/settings.ts";
import { SCHEME_LIMIT, type ColorPair, type PaletteScheme } from "../src/core/scheme.ts";

const makeScheme = (id: string, name: string, extra: Partial<PaletteScheme> = {}): PaletteScheme => ({
  id,
  name,
  base: "codex",
  ...extra,
});

const fixture = (): CodexSettings => ({
  language: "system",
  schemes: [makeScheme("a", "A"), makeScheme("b", "B")],
  activeScheme: "a",
});

const settingsWith = (schemes: PaletteScheme[], active = "", language: CodexSettings["language"] = "system"): CodexSettings => ({
  language,
  schemes,
  activeScheme: active,
});

const uniqueRows = (count: number): string[] => {
  const rows: string[] = [];
  for (let index = 0; index < count; index += 1) {
    rows.push(JSON.stringify({ id: "s" + index, name: "S" + index, base: "codex" }));
  }
  return rows;
};

test("settings defaults and constants are stable", () => {
  assert.equal(BUILTIN_SCHEME_ID, "");
  assert.equal(DEFAULT_SCHEME_NAME, "Codex");
  assert.deepEqual(DEFAULT_SETTINGS, { language: "system", schemes: [], activeScheme: BUILTIN_SCHEME_ID });
});

test("parseSettings falls back to defaults for missing or non-object input", () => {
  for (const raw of [undefined, null, "text", 42, [], true]) {
    const parsed = parseSettings(raw);
    assert.deepEqual(parsed.settings, DEFAULT_SETTINGS);
    assert.deepEqual(parsed.warnings, []);
  }
});

test("parseSettings keeps a fully valid snapshot untouched", () => {
  const parsed = parseSettings({
    language: "en",
    schemes: [JSON.stringify({ id: "ocean", name: "Ocean", base: "codex" })],
    activeScheme: "ocean",
  });
  assert.deepEqual(parsed.warnings, []);
  assert.equal(parsed.settings.language, "en");
  assert.deepEqual(parsed.settings.schemes, [{ id: "ocean", name: "Ocean", base: "codex" }]);
  assert.equal(parsed.settings.activeScheme, "ocean");
});

test("parseSettings repairs an invalid language and warns once", () => {
  for (const value of ["fr", "EN", "zh-cn", "", 42, null, {}]) {
    const parsed = parseSettings({ language: value });
    assert.equal(parsed.settings.language, "system", "input " + JSON.stringify(value));
    assert.deepEqual(parsed.warnings, [{ field: "language", reason: "invalid" }]);
  }
  for (const value of ["system", "zh-CN", "en"]) {
    assert.deepEqual(parseSettings({ language: value }).warnings, []);
  }
  assert.deepEqual(parseSettings({ language: undefined }).warnings, []);
});

test("parseSettings reports a non-array schemes field", () => {
  for (const value of ["nope", 42, {}, null]) {
    const parsed = parseSettings({ schemes: value });
    assert.deepEqual(parsed.settings.schemes, []);
    assert.deepEqual(parsed.warnings, [{ field: "schemes", reason: "invalid" }]);
  }
});

test("parseSettings reports dropped scheme rows and keeps the readable ones", () => {
  const parsed = parseSettings({
    schemes: ["broken", JSON.stringify({ id: "ocean", name: "Ocean", base: "codex" }), 7],
  });
  assert.deepEqual(parsed.settings.schemes, [{ id: "ocean", name: "Ocean", base: "codex" }]);
  assert.deepEqual(parsed.warnings, [{ field: "schemes", reason: "dropped-rows" }]);
});

test("parseSettings reports the scheme limit overflow", () => {
  const parsed = parseSettings({ schemes: uniqueRows(SCHEME_LIMIT + 2) });
  assert.equal(parsed.settings.schemes.length, SCHEME_LIMIT);
  assert.deepEqual(parsed.warnings, [{ field: "schemes", reason: "limit" }]);
});

test("parseSettings repairs a dangling activeScheme", () => {
  const parsed = parseSettings({ activeScheme: "ghost" });
  assert.equal(parsed.settings.activeScheme, BUILTIN_SCHEME_ID);
  assert.deepEqual(parsed.warnings, [{ field: "activeScheme", reason: "unknown-scheme" }]);
  assert.deepEqual(parseSettings({ activeScheme: 42 }).warnings, []);
  assert.deepEqual(parseSettings({ activeScheme: "" }).warnings, []);
});

test("parseSettings repairs several problems in one pass, in field order", () => {
  const parsed = parseSettings({ language: "fr", schemes: ["bad"], activeScheme: "ghost" });
  assert.deepEqual(parsed.warnings, [
    { field: "language", reason: "invalid" },
    { field: "schemes", reason: "dropped-rows" },
    { field: "activeScheme", reason: "unknown-scheme" },
  ]);
  assert.equal(parsed.settings.language, "system");
  assert.deepEqual(parsed.settings.schemes, []);
  assert.equal(parsed.settings.activeScheme, "");
});

test("parseSettings accepts object rows as well as serialized strings", () => {
  const parsed = parseSettings({ schemes: [{ id: "obj", name: "Obj", base: "codex" }] });
  assert.deepEqual(parsed.settings.schemes, [{ id: "obj", name: "Obj", base: "codex" }]);
  assert.deepEqual(parsed.warnings, []);
});

test("selectScheme accepts stored ids and the built-in palette only", () => {
  const settings = fixture();
  assert.equal(selectScheme(settings, "b").activeScheme, "b");
  assert.equal(selectScheme(settings, BUILTIN_SCHEME_ID).activeScheme, "");
  assert.equal(selectScheme(settings, "ghost"), settings);
  assert.equal(settings.activeScheme, "a");
});

test("addScheme appends and selects a derived scheme", () => {
  const settings = fixture();
  const next = addScheme(settings, "Ocean");
  assert.equal(next.schemes.length, 3);
  assert.deepEqual(next.schemes[2], { id: "ocean", name: "Ocean", base: "codex" });
  assert.equal(next.activeScheme, "ocean");
  assert.equal(addScheme(settings, "").schemes[2]!.name, DEFAULT_SCHEME_NAME);
  assert.equal(settings.schemes.length, 2);
});

test("addScheme refuses to exceed the scheme limit", () => {
  const settings = settingsWith([]);
  for (let index = 0; index < SCHEME_LIMIT; index += 1) {
    settings.schemes.push(makeScheme("s" + index, "S" + index));
  }
  assert.equal(addScheme(settings, "Overflow"), settings);
});

test("copyScheme duplicates the source, renames it and selects it", () => {
  const source = makeScheme("a", "A", { accent: "#abcdef" });
  const settings = settingsWith([source], "a");
  const next = copyScheme(settings, "a", "  Copy  ");
  assert.equal(next.schemes.length, 2);
  assert.deepEqual(next.schemes[1], { id: "copy", name: "Copy", base: "codex", accent: "#abcdef" });
  assert.equal(next.activeScheme, "copy");
  assert.equal(copyScheme(settings, "ghost", "X"), settings);
});

test("copyScheme refuses to exceed the scheme limit", () => {
  const settings = settingsWith([], "s0");
  for (let index = 0; index < SCHEME_LIMIT; index += 1) {
    settings.schemes.push(makeScheme("s" + index, "S" + index));
  }
  assert.equal(copyScheme(settings, "s0", "Copy"), settings);
});

test("renameStoredScheme normalises the name and ignores empty names", () => {
  const settings = fixture();
  const renamed = renameStoredScheme(settings, "a", "  Renamed  ");
  assert.equal(renamed.schemes[0]!.name, "Renamed");
  assert.equal(renamed.schemes[1]!.name, "B");
  assert.equal(renameStoredScheme(settings, "a", "   "), settings);
  assert.deepEqual(renameStoredScheme(settings, "ghost", "X").schemes, settings.schemes);
});

test("removeScheme deletes one scheme and falls back when the selected one goes", () => {
  const settings = fixture();
  const removedOther = removeScheme(settings, "b");
  assert.deepEqual(removedOther.schemes, [settings.schemes[0]]);
  assert.equal(removedOther.activeScheme, "a");
  const removedActive = removeScheme(settings, "a");
  assert.equal(removedActive.activeScheme, BUILTIN_SCHEME_ID);
  assert.equal(removedActive.schemes.length, 1);
  assert.equal(removeScheme(settings, "ghost"), settings);
});

test("setSchemeColor stores a valid accent and rejects an invalid one", () => {
  const settings = fixture();
  const next = setSchemeColor(settings, "a", "accent", "#AABBCC");
  assert.equal(next.schemes[0]!.accent, "#AABBCC");
  assert.equal(setSchemeColor(settings, "a", "accent", "red"), settings);
  assert.equal(setSchemeColor(settings, "a", "accent", "#12"), settings);
});

test("setSchemeColor stores a valid light/dark pair and rejects a broken one", () => {
  const settings = fixture();
  const next = setSchemeColor(settings, "a", "background", { light: "#FFFFFF", dark: "#101010" });
  assert.deepEqual(next.schemes[0]!.background, { light: "#FFFFFF", dark: "#101010" });
  assert.equal(setSchemeColor(settings, "a", "background", { light: "#ffffff", dark: "red" }), settings);
  assert.equal(
    setSchemeColor(settings, "a", "background", { light: "#ffffff" } as unknown as ColorPair),
    settings,
  );
});

test("setSchemeColor with undefined clears an override", () => {
  const source = makeScheme("a", "A", { accent: "#abcdef", background: { light: "#ffffff", dark: "#101010" } });
  const settings = settingsWith([source], "a");
  const noAccent = setSchemeColor(settings, "a", "accent", undefined);
  assert.equal("accent" in noAccent.schemes[0]!, false);
  const noBackground = setSchemeColor(settings, "a", "background", undefined);
  assert.equal("background" in noBackground.schemes[0]!, false);
});

test("setSchemeEdges sets and clears the separator treatment", () => {
  const settings = fixture();
  const withEdges = setSchemeEdges(settings, "a", "surface");
  assert.equal(withEdges.schemes[0]!.edges, "surface");
  const cleared = setSchemeEdges(withEdges, "a", undefined);
  assert.equal("edges" in cleared.schemes[0]!, false);
  assert.equal(withEdges.schemes[1]!.edges, undefined);
});

test("resetSchemeColors keeps identity and drops every override", () => {
  const source = makeScheme("a", "A", {
    accent: "#abcdef",
    background: { light: "#ffffff", dark: "#101010" },
    edges: "surface",
  });
  const settings = settingsWith([source], "a");
  assert.deepEqual(resetSchemeColors(settings, "a").schemes, [{ id: "a", name: "A", base: "codex" }]);
});

test("activeScheme resolves the selected record", () => {
  const settings = fixture();
  assert.deepEqual(activeScheme(settings), settings.schemes[0]);
  assert.equal(activeScheme({ ...settings, activeScheme: "" }), undefined);
  assert.equal(activeScheme({ ...settings, activeScheme: "ghost" }), undefined);
});

test("serializeSchemes and parseStoredScheme stay in sync", () => {
  const settings = fixture();
  const rows = serializeSchemes(settings.schemes);
  assert.equal(rows.length, 2);
  for (const row of rows) {
    assert.equal(typeof row, "string");
  }
  assert.deepEqual(parseStoredScheme(rows[0]), settings.schemes[0]);
  assert.equal(parseStoredScheme("broken"), undefined);
  assert.equal(parseStoredScheme(42), undefined);
  assert.equal(parseStoredScheme(undefined), undefined);
});

test("languageOrDefault reports the language used before host detection", () => {
  assert.equal(languageOrDefault({ ...DEFAULT_SETTINGS, language: "system" }), "zh-CN");
  assert.equal(languageOrDefault({ ...DEFAULT_SETTINGS, language: "en" }), "en");
  assert.equal(languageOrDefault({ ...DEFAULT_SETTINGS, language: "zh-CN" }), "zh-CN");
});
