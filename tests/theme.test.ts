import { test } from "node:test";
import assert from "node:assert/strict";
import {
  CODEX_SEEDS,
  allOverrides,
  previewToken,
  schemeEdges,
  schemeSeeds,
  structureOverrides,
  tokenNames,
  tokenOverrides,
} from "../src/theme/theme.ts";
import { isHexColor } from "../src/core/color.ts";
import type { PaletteScheme } from "../src/core/scheme.ts";

const baseScheme = (extra: Partial<PaletteScheme> = {}): PaletteScheme => ({
  id: "custom",
  name: "Custom",
  base: "codex",
  ...extra,
});

const HEX = /^#[0-9a-f]{6}$/i;
const RGBA = /^rgba\(\d{1,3}, \d{1,3}, \d{1,3}, (?:0(?:\.\d+)?|1(?:\.0+)?)\)$/;

const assertCssColor = (value: string, label: string): void => {
  assert.equal(typeof value, "string", label);
  assert.ok(HEX.test(value) || RGBA.test(value), "not a plain CSS colour: " + label + " = " + value);
  assert.equal(/gradient|linear-|radial-/i.test(value), false, "gradient found in " + label);
};

test("CODEX_SEEDS ships both appearances with five valid hex colours each", () => {
  assert.deepEqual(Object.keys(CODEX_SEEDS).sort(), ["dark", "light"]);
  for (const mode of ["light", "dark"] as const) {
    const seeds = CODEX_SEEDS[mode];
    assert.deepEqual(Object.keys(seeds).sort(), ["accent", "background", "code", "link", "text"]);
    for (const [field, value] of Object.entries(seeds)) {
      assert.equal(isHexColor(value), true, mode + "." + field + " = " + value);
    }
  }
});

test("every host token is paired for light and dark and the name list is stable", () => {
  const overrides = tokenOverrides();
  const names = tokenNames();
  assert.ok(names.length > 100, "expected the full host token map, got " + names.length);
  assert.deepEqual(names, Object.keys(overrides));
  assert.deepEqual(tokenNames(), names);
  assert.deepEqual(tokenNames(baseScheme({ accent: "#ff0000" })), names);
  for (const name of names) {
    assert.equal(name.indexOf("--dsw-"), 0, "unexpected token prefix: " + name);
    assert.deepEqual(Object.keys(overrides[name]!).sort(), ["dark", "light"], name);
  }
  assert.equal(new Set(names).size, names.length);
});

test("every token value is a plain CSS colour, never a gradient", () => {
  const schemes = [undefined, baseScheme(), baseScheme({ accent: "#ff0000", background: { light: "#101010", dark: "#f0f0f0" } })];
  for (const scheme of schemes) {
    const overrides = tokenOverrides(scheme);
    for (const [name, entry] of Object.entries(overrides)) {
      assertCssColor(entry.light, name + ".light");
      assertCssColor(entry.dark, name + ".dark");
    }
  }
});

test("the built-in palette equals the seeds-derived defaults", () => {
  const overrides = tokenOverrides();
  assert.deepEqual(overrides["--dsw-alias-bg-base"], {
    light: CODEX_SEEDS.light.background,
    dark: CODEX_SEEDS.dark.background,
  });
  assert.deepEqual(overrides["--dsw-alias-markdown-code-block"], {
    light: CODEX_SEEDS.light.code,
    dark: CODEX_SEEDS.dark.code,
  });
  assert.deepEqual(overrides["--dsw-alias-link"], {
    light: CODEX_SEEDS.light.link,
    dark: CODEX_SEEDS.dark.link,
  });
  assert.deepEqual(overrides["--dsw-alias-bg-base"], { light: "#ffffff", dark: "#181818" });
});

test("schemeSeeds without a scheme returns the shipped seeds", () => {
  assert.deepEqual(schemeSeeds(), CODEX_SEEDS);
  assert.deepEqual(schemeSeeds(baseScheme()), CODEX_SEEDS);
});

test("schemeSeeds applies the five scheme colours with readability guards", () => {
  const seeds = schemeSeeds(baseScheme({
    accent: "#ff0000",
    background: { light: "#000000", dark: "#ffffff" },
    link: { light: "#00ff00", dark: "#0000ff" },
    code: { light: "#111111", dark: "#eeeeee" },
    text: { light: "#fafafa", dark: "#0a0a0a" },
  }));
  assert.equal(seeds.light.background, "#000000");
  assert.equal(seeds.dark.background, "#ffffff");
  assert.equal(seeds.light.accent, "#ff0000");
  assert.equal(seeds.dark.accent, "#ff0000");
  assert.equal(seeds.light.code, "#111111");
  assert.equal(seeds.dark.code, "#eeeeee");
  assert.equal(seeds.light.link, "#00ff00");
  assert.equal(seeds.light.text, "#fafafa");
  assert.equal(seeds.dark.text, "#0a0a0a");
});

test("changing a scheme background changes the base token", () => {
  const custom = tokenOverrides(baseScheme({ background: { light: "#112233", dark: "#aabbcc" } }));
  assert.deepEqual(custom["--dsw-alias-bg-base"], { light: "#112233", dark: "#aabbcc" });
  assert.notDeepEqual(custom["--dsw-alias-bg-base"], tokenOverrides()["--dsw-alias-bg-base"]);
});

test("changing the scheme accent changes accent-derived tokens", () => {
  const defaults = tokenOverrides();
  const custom = tokenOverrides(baseScheme({ accent: "#ff0000" }));
  const accentTokens = [
    "--dsw-alias-brand-primary-new-color",
    "--dsw-alias-border-selected",
    "--dsw-alias-label-deep-diving",
  ];
  for (const name of accentTokens) {
    assert.notDeepEqual(custom[name], defaults[name], name + " should follow the accent");
  }
});

test("changing the scheme code surface changes the code token", () => {
  const custom = tokenOverrides(baseScheme({ code: { light: "#123456", dark: "#654321" } }));
  assert.deepEqual(custom["--dsw-alias-markdown-code-block"], { light: "#123456", dark: "#654321" });
});

test("schemeEdges defaults to highlight and accepts surface", () => {
  assert.equal(schemeEdges(), "highlight");
  assert.equal(schemeEdges(baseScheme()), "highlight");
  assert.equal(schemeEdges(baseScheme({ edges: "surface" })), "surface");
});

test("surface edges replace hairlines with a faint trace of separation", () => {
  const highlight = tokenOverrides();
  const surface = tokenOverrides(baseScheme({ edges: "surface" }));
  const faint = surface["--dsw-alias-border-l2"] ?? { light: "", dark: "" };
  const strong = highlight["--dsw-alias-border-l2"] ?? { light: "", dark: "" };
  // Panels must still read as panels: a fully transparent border made the
  // settings page look like it had no dividers at all.
  assert.notEqual(faint.light, strong.light);
  assert.notEqual(faint.light, "rgba(0, 0, 0, 0)");
  assert.match(faint.light, /^rgba\(/);
});

test("previewToken reads one appearance and falls back to transparent", () => {
  assert.equal(previewToken("--dsw-alias-bg-base", undefined, "light"), "#ffffff");
  assert.equal(previewToken("--dsw-alias-bg-base", undefined, "dark"), "#181818");
  assert.equal(previewToken("--dsw-alias-bg-base", baseScheme({ background: { light: "#010203", dark: "#030201" } }), "light"), "#010203");
  assert.equal(previewToken("--dsw-alias-bg-base", baseScheme({ background: { light: "#010203", dark: "#030201" } }), "dark"), "#030201");
  assert.equal(previewToken("--dsw-alias-nope", undefined, "light"), "transparent");
});

test("token values stay deterministic across repeated calls", () => {
  assert.deepEqual(tokenOverrides(), tokenOverrides());
  assert.deepEqual(tokenOverrides(baseScheme({ accent: "#abcdef" })), tokenOverrides(baseScheme({ accent: "#abcdef" })));
});

test("the brand alias keeps the host token name, not a concatenated duplicate", () => {
  const names = tokenNames();
  assert.ok(names.includes("--dsw-alias-brand-primary-new-color"), "the host alias must keep its real name");
  for (const name of names) {
    assert.equal(name.includes("colorprimary"), false, "duplicated token name: " + name);
  }
});

test("structure overrides carry geometry, focus and syntax tokens as light/dark pairs", () => {
  const structure = structureOverrides();
  for (const name of ["--dsw-radius-sm", "--dsw-radius-panel", "--dsw-focus-ring-color", "--shiki-token-comment", "--dsw-menu-backdrop-filter"]) {
    assert.ok(Object.hasOwn(structure, name), name + " is missing from the structure layer");
  }
  for (const [name, entry] of Object.entries(structure)) {
    assert.equal(name.indexOf("--"), 0, "token names start with --: " + name);
    assert.equal(typeof entry.light, "string", name + ".light");
    assert.equal(typeof entry.dark, "string", name + ".dark");
    assert.ok(entry.light.length > 0 && entry.dark.length > 0, name + " must not be empty");
  }
  for (const name of ["--dsw-radius-sm", "--dsw-corner-shape", "--shiki-token-comment"]) {
    assert.equal(Object.hasOwn(tokenOverrides(), name), false, name + " is structure, not palette");
  }
});

test("allOverrides merges the palette layer with the structure layer", () => {
  const all = allOverrides();
  const palette = tokenOverrides();
  const structure = structureOverrides();
  assert.equal(Object.keys(all).length, Object.keys(palette).length + Object.keys(structure).length);
  assert.deepEqual(all["--dsw-alias-bg-base"], palette["--dsw-alias-bg-base"]);
  assert.deepEqual(all["--dsw-radius-sm"], structure["--dsw-radius-sm"]);
});
