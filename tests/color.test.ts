import { test } from "node:test";
import assert from "node:assert/strict";
import {
  HEX_COLOR_RE,
  contrastRatio,
  darken,
  ensureContrast,
  isHexColor,
  lighten,
  mix,
  parseHex,
  prefersDarkInk,
  relativeLuminance,
  toHex,
  toRgba,
} from "../src/core/color.ts";

const closeTo = (actual: number, expected: number, tolerance = 1e-9): void => {
  assert.ok(Math.abs(actual - expected) <= tolerance, "expected " + actual + " to be within " + tolerance + " of " + expected);
};

test("isHexColor accepts three- and six-digit hex in any case and trims whitespace", () => {
  const accepted = ["#fff", "#FFF", "#ffffff", "#A1B2C3", " #123456 ", "\t#abc\n"];
  for (const value of accepted) {
    assert.equal(isHexColor(value), true, "expected " + JSON.stringify(value) + " to be accepted");
  }
});

test("isHexColor rejects malformed, alpha, named and non-string values", () => {
  const rejected = [
    "fff",
    "#ff",
    "#ffff",
    "#fffffff",
    "#ffffff80",
    "#ggg",
    "",
    "   ",
    "red",
    "rgb(0, 0, 0)",
    "#12 456",
    12,
    null,
    undefined,
    ["#fff"],
    { hex: "#fff" },
  ];
  for (const value of rejected) {
    assert.equal(isHexColor(value), false, "expected " + JSON.stringify(value) + " to be rejected");
  }
});

test("HEX_COLOR_RE anchors the whole string so surrounding text cannot leak in", () => {
  assert.equal(HEX_COLOR_RE.test("#abc"), true);
  assert.equal(HEX_COLOR_RE.test("#aabbcc"), true);
  assert.equal(HEX_COLOR_RE.test(" #abc "), false);
  assert.equal(HEX_COLOR_RE.test("#abcd"), false);
  assert.equal(HEX_COLOR_RE.test("x#abc"), false);
  assert.equal(HEX_COLOR_RE.test("#abc\n"), false);
});

test("parseHex expands three-digit shorthand to full channels", () => {
  assert.deepEqual(parseHex("#abc"), { r: 170, g: 187, b: 204 });
  assert.deepEqual(parseHex("  #FFF "), { r: 255, g: 255, b: 255 });
  assert.deepEqual(parseHex("#000"), { r: 0, g: 0, b: 0 });
});

test("parseHex reads six-digit colours case-insensitively", () => {
  assert.deepEqual(parseHex("#A1B2C3"), { r: 161, g: 178, b: 195 });
  assert.deepEqual(parseHex("#a1b2c3"), { r: 161, g: 178, b: 195 });
});

test("parseHex returns null for anything that is not a hex colour", () => {
  assert.equal(parseHex(""), null);
  assert.equal(parseHex("#12"), null);
  assert.equal(parseHex("#1234"), null);
  assert.equal(parseHex("#12345g"), null);
  assert.equal(parseHex("blue"), null);
  assert.deepEqual(parseHex(" #abc"), { r: 170, g: 187, b: 204 });
});

test("toHex clamps, rounds and lowercases channels", () => {
  assert.equal(toHex({ r: 1, g: 2, b: 3 }), "#010203");
  assert.equal(toHex({ r: 255, g: 0, b: 128 }), "#ff0080");
  assert.equal(toHex({ r: -10, g: 300, b: Number.NaN }), "#00ff00");
  assert.equal(toHex({ r: 1.6, g: 2.4, b: 0 }), "#020200");
  assert.equal(toHex(parseHex("#AbCdEf")!), "#abcdef");
});

test("toRgba formats channels and clamps opacity", () => {
  assert.equal(toRgba("#339cff", 0.5), "rgba(51, 156, 255, 0.5)");
  assert.equal(toRgba("#339cff", 2), "rgba(51, 156, 255, 1)");
  assert.equal(toRgba("#339cff", -1), "rgba(51, 156, 255, 0)");
  assert.equal(toRgba("#339cff", 0.123456), "rgba(51, 156, 255, 0.1235)");
  assert.equal(toRgba("not-a-color", 0.5), "not-a-color");
});

test("mix interpolates channels and clamps the ratio", () => {
  assert.equal(mix("#000000", "#ffffff", 0), "#000000");
  assert.equal(mix("#000000", "#ffffff", 1), "#ffffff");
  assert.equal(mix("#000000", "#ffffff", 0.5), "#808080");
  assert.equal(mix("#000000", "#ffffff", -5), "#000000");
  assert.equal(mix("#000000", "#ffffff", 5), "#ffffff");
  assert.equal(mix("bad", "#ffffff", 0.5), "#ffffff");
  assert.equal(mix("#000000", "bad", 0.5), "#000000");
});

test("lighten and darken move toward white and black", () => {
  assert.equal(lighten("#000000", 1), "#ffffff");
  assert.equal(lighten("#000000", 0), "#000000");
  assert.equal(darken("#ffffff", 1), "#000000");
  assert.equal(darken("#ffffff", 0), "#ffffff");
});

test("relativeLuminance matches the WCAG extremes", () => {
  assert.equal(relativeLuminance("#000000"), 0);
  closeTo(relativeLuminance("#ffffff"), 1);
  assert.equal(relativeLuminance("nope"), 0);
});

test("contrastRatio covers the 1..21 range", () => {
  closeTo(contrastRatio("#ffffff", "#000000"), 21, 1e-6);
  closeTo(contrastRatio("#000000", "#ffffff"), 21, 1e-6);
  closeTo(contrastRatio("#336699", "#336699"), 1);
  assert.ok(contrastRatio("#777777", "#ffffff") > 1);
});

test("prefersDarkInk picks ink for light and dark backgrounds", () => {
  assert.equal(prefersDarkInk("#ffffff"), true);
  assert.equal(prefersDarkInk("#000000"), false);
  assert.equal(prefersDarkInk("#f5f5f5"), true);
  assert.equal(prefersDarkInk("#111111"), false);
});

test("ensureContrast leaves passing colours alone and repairs failing ones", () => {
  assert.equal(ensureContrast("#000000", "#ffffff", 4.5), "#000000");
  const repaired = ensureContrast("#777777", "#ffffff", 4.5);
  assert.equal(isHexColor(repaired), true);
  assert.ok(contrastRatio(repaired, "#ffffff") >= 4.5);
  assert.equal(ensureContrast("red", "#ffffff"), "red");
  assert.equal(ensureContrast("#000000", "red"), "#000000");
});

test("parseHex and toHex round-trip a mixed-case colour", () => {
  const parsed = parseHex("#AbCdEf");
  assert.ok(parsed);
  assert.equal(toHex(parsed), "#abcdef");
});
