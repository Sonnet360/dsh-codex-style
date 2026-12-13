import { test } from "node:test";
import assert from "node:assert/strict";
import {
  BASE_PRESET_ID,
  BASE_PRESET_IDS,
  DEFAULT_SCHEME_NAME,
  EDGE_VALUES,
  SCHEME_COLOR_FIELDS,
  SCHEME_ID_MAX,
  SCHEME_LIMIT,
  SCHEME_NAME_MAX,
  SCHEME_VERSION,
  createScheme,
  deleteScheme,
  duplicateScheme,
  findScheme,
  isPairField,
  isSchemeId,
  makeUniqueId,
  newSchemeId,
  normalizeSchemeList,
  normalizeSchemeName,
  overrideCount,
  parseScheme,
  renameScheme,
  serializeScheme,
  slugify,
  type PaletteScheme,
} from "../src/core/scheme.ts";

test("scheme constants match the documented limits", () => {
  assert.equal(SCHEME_VERSION, 1);
  assert.equal(SCHEME_LIMIT, 16);
  assert.equal(SCHEME_NAME_MAX, 24);
  assert.equal(SCHEME_ID_MAX, 24);
  assert.equal(BASE_PRESET_ID, "codex");
  assert.deepEqual(BASE_PRESET_IDS, ["codex"]);
  assert.equal(DEFAULT_SCHEME_NAME, "Codex");
  assert.deepEqual(EDGE_VALUES, ["highlight", "surface"]);
  assert.deepEqual(SCHEME_COLOR_FIELDS, ["background", "text", "accent", "code", "link"]);
});

test("isSchemeId enforces the lowercase slug shape and length", () => {
  for (const value of ["a", "ocean", "ocean-blue", "a1", "1abc", "a-b-c", "abc-", "a".repeat(24)]) {
    assert.equal(isSchemeId(value), true, "expected " + value + " to be accepted");
  }
  for (const value of ["", "Ocean", "-abc", "abc_def", "a b", "a".repeat(25), 7, null, undefined]) {
    assert.equal(isSchemeId(value), false, "expected " + JSON.stringify(value) + " to be rejected");
  }
});

test("normalizeSchemeName trims, collapses inner spacing and caps", () => {
  assert.equal(normalizeSchemeName("  Ocean  "), "Ocean");
  assert.equal(normalizeSchemeName("x".repeat(30)), "x".repeat(SCHEME_NAME_MAX));
  assert.equal(normalizeSchemeName(""), "");
  assert.equal(normalizeSchemeName(42), "");
  assert.equal(normalizeSchemeName(null), "");
  assert.equal(normalizeSchemeName(undefined), "");
  // Repeated inner runs collapse to a single space, and tabs/newlines count too.
  assert.equal(normalizeSchemeName("  Ocean   Blue  "), "Ocean Blue");
  assert.equal(normalizeSchemeName("Ocean\t\nBlue"), "Ocean Blue");
});

test("parseScheme normalises a complete record", () => {
  const text = JSON.stringify({
    id: "ocean-blue",
    name: "  Ocean Blue  ",
    base: "codex",
    accent: "#AABBCC",
    background: { light: "#FFFFFF", dark: "#101010" },
    text: { light: "#111111", dark: "#EEEEEE" },
    code: { light: "#FAFAFA", dark: "#050505" },
    link: { light: "#0000EE", dark: "#8888FF" },
    edges: "surface",
    unknownField: true,
    version: 99,
  });
  assert.deepEqual(parseScheme(text), {
    id: "ocean-blue",
    name: "Ocean Blue",
    base: "codex",
    accent: "#aabbcc",
    background: { light: "#ffffff", dark: "#101010" },
    text: { light: "#111111", dark: "#eeeeee" },
    code: { light: "#fafafa", dark: "#050505" },
    link: { light: "#0000ee", dark: "#8888ff" },
    edges: "surface",
  });
});

test("parseScheme fills in defaults for optional and missing fields", () => {
  assert.deepEqual(parseScheme(JSON.stringify({ id: "a" })), { id: "a", name: "", base: "codex" });
  assert.deepEqual(parseScheme(JSON.stringify({ id: "a", name: null, base: 5 })), { id: "a", name: "", base: "codex" });
  const scheme = parseScheme(JSON.stringify({ id: "a", name: "A", accent: "#abcdef" }));
  assert.equal("background" in scheme, false);
  assert.equal("text" in scheme, false);
  assert.equal("code" in scheme, false);
  assert.equal("link" in scheme, false);
  assert.equal("edges" in scheme, false);
});

test("parseScheme rejects corrupt records with a readable reason", () => {
  const cases = [
    { text: "not json", message: "the scheme record is not valid JSON" },
    { text: "[]", message: "the scheme record is not an object" },
    { text: "null", message: "the scheme record is not an object" },
    { text: "42", message: "the scheme record is not an object" },
    { text: JSON.stringify("text"), message: "the scheme record is not an object" },
    { text: "{}", message: "the scheme id is not 1-24 lowercase letters, digits or hyphens" },
    { text: JSON.stringify({ id: "Bad Id" }), message: "the scheme id is not 1-24 lowercase letters, digits or hyphens" },
    { text: JSON.stringify({ id: "a".repeat(25) }), message: "the scheme id is not 1-24 lowercase letters, digits or hyphens" },
    { text: JSON.stringify({ id: "a", base: "unknown" }), message: "the scheme base is not a known preset" },
    { text: JSON.stringify({ id: "a", accent: "red" }), message: "the accent is not a #rrggbb colour" },
    { text: JSON.stringify({ id: "a", background: "#ffffff" }), message: "background is not a colour pair" },
    { text: JSON.stringify({ id: "a", background: {} }), message: "background is not a #rrggbb pair" },
    { text: JSON.stringify({ id: "a", background: { light: "#fff", dark: "red" } }), message: "background is not a #rrggbb pair" },
    { text: JSON.stringify({ id: "a", text: { light: "#fff" } }), message: "text is not a #rrggbb pair" },
    { text: JSON.stringify({ id: "a", edges: "dotted" }), message: "edges is not one of highlight, surface" },
  ];
  for (const item of cases) {
    assert.throws(() => parseScheme(item.text), { message: item.message });
  }
});

test("parseScheme accepts bases listed by the caller", () => {
  const text = JSON.stringify({ id: "brand", base: "brand-x" });
  assert.equal(parseScheme(text, ["codex", "brand-x"]).base, "brand-x");
  assert.throws(() => parseScheme(text), { message: "the scheme base is not a known preset" });
});

test("serializeScheme round-trips through parseScheme", () => {
  const schemes: PaletteScheme[] = [
    { id: "a", name: "", base: "codex" },
    { id: "ocean", name: "Ocean", base: "codex", accent: "#339cff" },
    {
      id: "full",
      name: "Full",
      base: "codex",
      accent: "#abcdef",
      background: { light: "#ffffff", dark: "#101010" },
      text: { light: "#111111", dark: "#eeeeee" },
      code: { light: "#fafafa", dark: "#050505" },
      link: { light: "#0000ee", dark: "#8888ff" },
      edges: "surface",
    },
  ];
  for (const scheme of schemes) {
    assert.deepEqual(parseScheme(serializeScheme(scheme)), scheme);
  }
});

test("serializeScheme omits fields the scheme does not override", () => {
  assert.deepEqual(
    JSON.parse(serializeScheme({ id: "a", name: "", base: "codex" })),
    { id: "a", name: "", base: "codex" },
  );
  assert.deepEqual(
    JSON.parse(serializeScheme({ id: "a", name: "A", base: "codex", accent: "#abcdef" })),
    { id: "a", name: "A", base: "codex", accent: "#abcdef" },
  );
});

test("normalizeSchemeList drops unreadable rows and keeps valid objects", () => {
  const validA = JSON.stringify({ id: "a", name: "A", base: "codex" });
  const result = normalizeSchemeList([validA, "broken", null, undefined, 42, { id: "b", name: "B", base: "codex" }]);
  assert.deepEqual(result.schemes, [
    { id: "a", name: "A", base: "codex" },
    { id: "b", name: "B", base: "codex" },
  ]);
  assert.equal(result.dropped, 2);
  assert.equal(result.overflow, 0);
});

test("normalizeSchemeList treats duplicate ids as dropped rows", () => {
  const row = JSON.stringify({ id: "a", name: "First", base: "codex" });
  const again = JSON.stringify({ id: "a", name: "Second", base: "codex" });
  const result = normalizeSchemeList([row, again]);
  assert.equal(result.schemes.length, 1);
  assert.equal(result.schemes[0]!.name, "First");
  assert.equal(result.dropped, 1);
  assert.equal(result.overflow, 0);
});

test("normalizeSchemeList caps at SCHEME_LIMIT and reports overflow", () => {
  const rows = [];
  for (let index = 0; index < SCHEME_LIMIT + 4; index += 1) {
    rows.push(JSON.stringify({ id: "s" + index, name: "S" + index, base: "codex" }));
  }
  const result = normalizeSchemeList(rows);
  assert.equal(result.schemes.length, SCHEME_LIMIT);
  assert.equal(result.schemes[0]!.id, "s0");
  assert.equal(result.schemes[SCHEME_LIMIT - 1]!.id, "s" + (SCHEME_LIMIT - 1));
  assert.equal(result.dropped, 0);
  assert.equal(result.overflow, 4);
});

test("normalizeSchemeList returns empty reports for empty and null-only input", () => {
  assert.deepEqual(normalizeSchemeList([]), { schemes: [], dropped: 0, overflow: 0 });
  assert.deepEqual(normalizeSchemeList([null, undefined]), { schemes: [], dropped: 0, overflow: 0 });
});

test("createScheme derives a unique id and normalises the name", () => {
  assert.deepEqual(createScheme("ocean", "Ocean"), { id: "ocean", name: "Ocean", base: "codex" });
  assert.deepEqual(
    createScheme("ocean", "Ocean", "codex", [{ id: "ocean", name: "Old", base: "codex" }]),
    { id: "ocean-2", name: "Ocean", base: "codex" },
  );
  assert.equal(createScheme("x", "x".repeat(30)).name, "x".repeat(SCHEME_NAME_MAX));
  assert.equal(createScheme("!!!", "Odd").id, "scheme");
  assert.equal(createScheme("x", "X", "brand-x").base, "brand-x");
});

test("slugify strips punctuation and caps the id length", () => {
  assert.equal(slugify("Ocean Blue!"), "ocean-blue");
  assert.equal(slugify("  --Hello__World--  "), "hello-world");
  assert.equal(slugify("!!!"), "scheme");
  assert.equal(slugify("!!!"), "scheme");
  assert.equal(slugify("A".repeat(40)).length, SCHEME_ID_MAX);
  assert.equal(slugify("", "custom"), "custom");
});

test("makeUniqueId and newSchemeId avoid collisions", () => {
  assert.equal(makeUniqueId("ocean"), "ocean");
  assert.equal(makeUniqueId("ocean", ["ocean"]), "ocean-2");
  assert.equal(makeUniqueId("ocean", ["ocean", "ocean-2"]), "ocean-3");
  assert.equal(newSchemeId("", []), "scheme");
  assert.equal(newSchemeId("Ocean", [{ id: "ocean", name: "Ocean", base: "codex" }]), "ocean-2");
});

test("duplicateScheme keeps overrides and renames the copy", () => {
  const source: PaletteScheme = {
    id: "a",
    name: "A",
    base: "codex",
    accent: "#123456",
    background: { light: "#ffffff", dark: "#101010" },
    edges: "surface",
  };
  const copy = duplicateScheme(source, "  Copy  ", [source]);
  assert.equal(copy.id, "copy");
  assert.equal(copy.name, "Copy");
  assert.equal(copy.accent, "#123456");
  assert.deepEqual(copy.background, { light: "#ffffff", dark: "#101010" });
  assert.equal(copy.edges, "surface");
  assert.equal(source.name, "A");
});

test("renameScheme only touches the matching id", () => {
  const schemes = [
    { id: "a", name: "A", base: "codex" },
    { id: "b", name: "B", base: "codex" },
  ];
  const renamed = renameScheme(schemes, "a", "  New  ");
  assert.deepEqual(renamed, [
    { id: "a", name: "New", base: "codex" },
    { id: "b", name: "B", base: "codex" },
  ]);
  assert.equal(schemes[0]!.name, "A");
  assert.deepEqual(renameScheme(schemes, "missing", "X"), schemes);
});

test("deleteScheme removes one id and findScheme locates records", () => {
  const schemes = [
    { id: "a", name: "A", base: "codex" },
    { id: "b", name: "B", base: "codex" },
  ];
  assert.deepEqual(deleteScheme(schemes, "a"), [{ id: "b", name: "B", base: "codex" }]);
  assert.deepEqual(deleteScheme(schemes, "missing"), schemes);
  assert.equal(findScheme(schemes, "b")!.name, "B");
  assert.equal(findScheme(schemes, "missing"), undefined);
});

test("overrideCount counts colour overrides plus edges", () => {
  assert.equal(overrideCount({ id: "a", name: "A", base: "codex" }), 0);
  assert.equal(
    overrideCount({
      id: "a",
      name: "A",
      base: "codex",
      accent: "#123456",
      background: { light: "#ffffff", dark: "#101010" },
      edges: "surface",
    }),
    3,
  );
  assert.equal(
    overrideCount({
      id: "a",
      name: "A",
      base: "codex",
      accent: "#123456",
      background: { light: "#ffffff", dark: "#101010" },
      text: { light: "#111111", dark: "#eeeeee" },
      code: { light: "#fafafa", dark: "#050505" },
      link: { light: "#0000ee", dark: "#8888ff" },
      edges: "surface",
    }),
    6,
  );
});

test("isPairField only exempts the accent", () => {
  assert.equal(isPairField("accent"), false);
  for (const field of ["background", "text", "code", "link"] as const) {
    assert.equal(isPairField(field), true);
  }
});
