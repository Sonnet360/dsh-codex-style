import { test } from "node:test";
import assert from "node:assert/strict";
import {
  BODY_ATTRIBUTE,
  FALLBACK,
  SETTINGS_FORM_ID,
  TOKEN_SOURCE,
  createCodexStore,
  detectLanguage,
  isAppearancePreference,
  type CodexStore,
  type ConfigFormLike,
  type ConfigFormSnapshot,
  type LocaleLike,
  type ThemeLike,
} from "../src/client/store.ts";
import { SCHEME_LIMIT } from "../src/core/scheme.ts";
import type { TokenOverrides } from "../src/theme/theme.ts";

// The store only touches document.body, through the body marker attribute.
const bodyAttributes: Record<string, string> = {};
const fakeDocument = {
  body: {
    setAttribute(name: string, value: string) {
      bodyAttributes[name] = String(value);
    },
    removeAttribute(name: string) {
      delete bodyAttributes[name];
    },
  },
};
(globalThis as unknown as Record<string, unknown>).document = fakeDocument;

const flush = async (): Promise<void> => {
  for (let index = 0; index < 25; index += 1) await Promise.resolve();
};

async function withSilencedErrors<T>(run: () => Promise<T>): Promise<T> {
  const original = console.error;
  console.error = () => {};
  try {
    return await run();
  } finally {
    console.error = original;
  }
}

type FormCall = [field: string, value: unknown];

interface FormOptions {
  status?: ConfigFormSnapshot["status"];
  writable?: boolean;
  failOn?: string;
}

interface FormHarness extends ConfigFormLike {
  snapshot: ConfigFormSnapshot;
  calls: FormCall[];
  fire: () => void;
  replace: (next: unknown) => void;
}

// The fake form behaves like the host form: an accepted write applies the
// value to its snapshot and notifies subscribers before resolving true.
function makeForm(value: unknown = {}, options: FormOptions = {}): FormHarness {
  const snapshot: ConfigFormSnapshot = {
    status: options.status ?? "ready",
    value,
    revision: 1,
    writable: options.writable ?? true,
  };
  const calls: FormCall[] = [];
  let listener: (() => void) | null = null;
  return {
    snapshot,
    calls,
    getSnapshot: () => snapshot,
    subscribe: (fn: () => void) => {
      listener = fn;
      return () => {
        if (listener === fn) listener = null;
      };
    },
    set: async (field, next) => {
      calls.push([field, next]);
      if (options.failOn === field) return false;
      const current =
        typeof snapshot.value === "object" && snapshot.value !== null
          ? (snapshot.value as Record<string, unknown>)
          : {};
      snapshot.value = { ...current, [field]: next };
      listener?.();
      return true;
    },
    fire: () => listener?.(),
    replace: (next) => {
      snapshot.value = next;
    },
  };
}

interface ThemeState {
  preference: string;
  active: { colorScheme?: "light" | "dark" };
}

interface ThemeHarness extends ThemeLike {
  theme: ThemeState;
  setThemeCalls: string[];
  overrides: Array<{ source: string; tokens: TokenOverrides }>;
  disposals: string[];
}

function makeTheme(preference = "system", colorScheme: "light" | "dark" = "light"): ThemeHarness {
  const theme: ThemeState = { preference, active: { colorScheme } };
  const setThemeCalls: string[] = [];
  const overrides: Array<{ source: string; tokens: TokenOverrides }> = [];
  const disposals: string[] = [];
  return {
    theme,
    setThemeCalls,
    overrides,
    disposals,
    getTheme: () => ({ preference: theme.preference, active: { ...theme.active } }),
    setTheme: (id: string) => {
      setThemeCalls.push(id);
      theme.preference = id;
      theme.active = { colorScheme: id === "dark" ? "dark" : "light" };
      return true;
    },
    overrideTokens: (source: string, tokens: TokenOverrides) => {
      overrides.push({ source, tokens });
      return () => disposals.push(source);
    },
  };
}

interface LocaleState {
  active: string | null;
}

interface LocaleHarness extends LocaleLike {
  state: LocaleState;
  fire: () => void;
  set: (next: string) => void;
}

function makeLocale(active: string | null = "zh-CN"): LocaleHarness {
  const state: LocaleState = { active };
  let listener: (() => void) | null = null;
  return {
    state,
    getSnapshot: () => ({ active: state.active }),
    subscribe: (fn: () => void) => {
      listener = fn;
      return () => {
        if (listener === fn) listener = null;
      };
    },
    fire: () => listener?.(),
    set: (next: string) => {
      state.active = next;
    },
  };
}

const schemeRow = (id: string, name: string, extra: Record<string, unknown> = {}): string =>
  JSON.stringify({ id, name, base: "codex", ...extra });

interface StoreOptions {
  value?: unknown;
  form?: ConfigFormLike | null;
  formOptions?: FormOptions;
  theme?: ThemeLike | null;
  locale?: LocaleLike | null;
  navigatorLanguages?: readonly string[];
}

function makeStore(options: StoreOptions = {}): {
  form: FormHarness;
  theme: ThemeHarness;
  locale: LocaleHarness;
  store: CodexStore;
} {
  const form =
    options.form === undefined ? makeForm(options.value ?? {}, options.formOptions ?? {}) : options.form;
  const theme = options.theme === undefined ? makeTheme() : options.theme;
  const locale = options.locale === undefined ? makeLocale() : options.locale;
  const store = createCodexStore({
    form,
    theme,
    locale,
    navigatorLanguages: options.navigatorLanguages ?? [],
  });
  return {
    form: form as unknown as FormHarness,
    theme: theme as unknown as ThemeHarness,
    locale: locale as unknown as LocaleHarness,
    store,
  };
}

// The store persists schemes as an array of serialized rows, so each write of
// the schemes field must be parsed row by row rather than as one JSON string.
const parseRows = (call: FormCall | undefined): Array<Record<string, unknown>> => {
  assert.ok(call, "expected a form write");
  const rows = call[1] as string[];
  return rows.map((row) => JSON.parse(row) as Record<string, unknown>);
};

test("store constants and appearance guards are stable", () => {
  assert.equal(SETTINGS_FORM_ID, "ui-skin-codex-style");
  assert.equal(TOKEN_SOURCE, "dsh-codex-style.tokens");
  assert.equal(BODY_ATTRIBUTE, "data-dsh-codex-style");
  assert.equal(FALLBACK, "zh-CN");
  assert.equal(isAppearancePreference("light"), true);
  assert.equal(isAppearancePreference("dark"), true);
  assert.equal(isAppearancePreference("system"), true);
  assert.equal(isAppearancePreference("auto"), false);
  assert.equal(isAppearancePreference(null), false);
});

test("detectLanguage follows the preference, host and navigator precedence", () => {
  assert.equal(detectLanguage("en", "zh-CN", ["zh-CN"]), "en");
  assert.equal(detectLanguage("system", "en-US", ["zh-CN"]), "en");
  assert.equal(detectLanguage("system", "fr-FR", ["en-US"]), "zh-CN");
  assert.equal(detectLanguage("system", undefined, ["en-US"]), "en");
  assert.equal(detectLanguage("system", undefined, undefined), "zh-CN");
  assert.equal(detectLanguage("system", "zh-Hans", undefined), "zh-CN");
});

test("a fresh store mirrors the form, theme and locale snapshots", () => {
  const { store } = makeStore();
  const state = store.getSnapshot();
  assert.equal(state.status, "ready");
  assert.equal(state.writable, true);
  assert.deepEqual(state.settings, { language: "system", schemes: [], activeScheme: "" });
  assert.equal(state.scheme, undefined);
  assert.equal(state.languagePreference, "system");
  assert.equal(state.language, "zh-CN");
  assert.equal(state.appearance, "system");
  assert.equal(state.colorScheme, "light");
  assert.deepEqual(state.warnings, []);
  assert.equal(state.error, null);
  assert.equal(state.notice, null);
  assert.equal(state.busy, false);
  assert.equal(bodyAttributes[BODY_ATTRIBUTE], "light");
});

test("a corrupt stored value is repaired and reported in warnings", () => {
  const { store } = makeStore({ value: { language: "fr", schemes: "nope", activeScheme: "ghost" } });
  const state = store.getSnapshot();
  assert.equal(state.settings.language, "system");
  assert.deepEqual(state.settings.schemes, []);
  assert.equal(state.settings.activeScheme, "");
  assert.deepEqual(state.warnings, [
    { field: "language", reason: "invalid" },
    { field: "schemes", reason: "invalid" },
    { field: "activeScheme", reason: "unknown-scheme" },
  ]);
});

test("the store reads a valid stored snapshot and paints its scheme", () => {
  const { store, theme } = makeStore({
    value: {
      language: "en",
      schemes: [schemeRow("ocean", "Ocean", { accent: "#ff0000" })],
      activeScheme: "ocean",
    },
  });
  const state = store.getSnapshot();
  assert.equal(state.languagePreference, "en");
  assert.equal(state.language, "en");
  assert.equal(state.scheme!.id, "ocean");
  assert.equal(theme.overrides.length, 1);
  assert.equal(theme.overrides[0]!.source, TOKEN_SOURCE);
  assert.equal(theme.overrides[0]!.tokens["--dsw-alias-bg-base"]!.light, "#ffffff");
});

test("a missing form service makes the store read-only and error on write", async () => {
  const { store } = makeStore({ form: null });
  assert.equal(store.getSnapshot().status, "unavailable");
  assert.equal(store.getSnapshot().writable, false);
  store.createScheme("Ocean");
  await flush();
  assert.equal(store.getSnapshot().error, "error.saveFailed");
  assert.equal(store.getSnapshot().settings.schemes.length, 0);
});

test("an unwritable form refuses writes with error.saveFailed", async () => {
  const { store, form } = makeStore({ formOptions: { writable: false } });
  store.createScheme("Ocean");
  await flush();
  assert.equal(store.getSnapshot().error, "error.saveFailed");
  assert.equal(form.calls.length, 0);
});

test("setLanguage persists the preference and restores detection for system", async () => {
  const { store, form } = makeStore();
  store.setLanguage("en");
  await flush();
  assert.deepEqual(form.calls, [["language", "en"]]);
  assert.equal(store.getSnapshot().languagePreference, "en");
  assert.equal(store.getSnapshot().language, "en");
  assert.deepEqual(store.getSnapshot().notice, { kind: "language" });
  form.calls.length = 0;
  store.setLanguage("system");
  await flush();
  assert.deepEqual(form.calls, [["language", "system"]]);
  assert.equal(store.getSnapshot().languagePreference, "system");
  assert.equal(store.getSnapshot().language, "zh-CN");
});

test("an unsupported host locale falls back to Simplified Chinese, not the browser language", async () => {
  const { store } = makeStore({ locale: makeLocale("fr-FR"), navigatorLanguages: ["en-US"] });
  assert.equal(store.getSnapshot().language, "zh-CN");
  store.setLanguage("en");
  await flush();
  assert.equal(store.getSnapshot().language, "en");
  store.setLanguage("system");
  await flush();
  assert.equal(store.getSnapshot().language, "zh-CN");
});

test("navigator languages decide the language when the host reports none", async () => {
  const { store } = makeStore({ locale: makeLocale(null), navigatorLanguages: ["en-US"] });
  assert.equal(store.getSnapshot().language, "en");
});

test("setLanguage with the current preference is a no-op", async () => {
  const { store, form } = makeStore();
  store.setLanguage("system");
  await flush();
  assert.equal(form.calls.length, 0);
  assert.equal(store.getSnapshot().notice, null);
});

test("setAppearance delegates to the theme service and updates the snapshot", () => {
  const { store, theme, form } = makeStore();
  store.setAppearance("dark");
  assert.deepEqual(theme.setThemeCalls, ["dark"]);
  assert.equal(store.getSnapshot().appearance, "dark");
  assert.equal(store.getSnapshot().colorScheme, "dark");
  assert.deepEqual(store.getSnapshot().notice, { kind: "appearance", appearance: "dark" });
  assert.equal(bodyAttributes[BODY_ATTRIBUTE], "dark");
  assert.equal(form.calls.length, 0);
});

test("setAppearance reports theme.unavailable when the host has no theme or refuses", () => {
  const { store } = makeStore({ theme: null });
  store.setAppearance("dark");
  assert.equal(store.getSnapshot().error, "theme.unavailable");
  const throwing = makeTheme();
  throwing.setTheme = () => {
    throw new Error("refused");
  };
  const { store: second } = makeStore({ theme: throwing });
  second.setAppearance("dark");
  assert.equal(second.getSnapshot().error, "theme.unavailable");
});

test("syncTheme re-reads an externally changed host theme", () => {
  const { store, theme } = makeStore();
  theme.theme.preference = "dark";
  theme.theme.active = { colorScheme: "dark" };
  store.syncTheme();
  assert.equal(store.getSnapshot().appearance, "dark");
  assert.equal(store.getSnapshot().colorScheme, "dark");
  assert.equal(bodyAttributes[BODY_ATTRIBUTE], "dark");
});

test("createScheme serializes schemes, selects the new one and re-registers tokens", async () => {
  const { store, form, theme } = makeStore();
  theme.overrides.length = 0;
  store.createScheme("  Ocean  ");
  await flush();
  assert.equal(form.calls.length, 2);
  assert.equal(form.calls[0]![0], "schemes");
  assert.deepEqual(parseRows(form.calls[0]), [{ id: "ocean", name: "Ocean", base: "codex" }]);
  assert.deepEqual(form.calls[1], ["activeScheme", "ocean"]);
  assert.equal(store.getSnapshot().scheme!.id, "ocean");
  assert.deepEqual(store.getSnapshot().notice, { kind: "scheme", action: "created", name: "Ocean" });
  // A scheme with no colour overrides paints the builtin palette, so the token
  // layer is deduped instead of being torn down and rebuilt.
  assert.equal(theme.overrides.length, 0);
  assert.equal(theme.disposals.length, 0);
  store.setAccent("ocean", "#abcdef");
  await flush();
  assert.equal(theme.overrides.length, 1);
  assert.equal(theme.disposals.length, 1);
  assert.equal(theme.overrides[0]!.source, TOKEN_SOURCE);
});

test("createScheme refuses to exceed SCHEME_LIMIT without touching the form", async () => {
  const rows: string[] = [];
  for (let index = 0; index < SCHEME_LIMIT; index += 1) rows.push(schemeRow("s" + index, "S" + index));
  const { store, form } = makeStore({ value: { schemes: rows, activeScheme: "" } });
  store.createScheme("Overflow");
  await flush();
  assert.equal(store.getSnapshot().error, "scheme.error.limit");
  assert.equal(form.calls.length, 0);
  assert.equal(store.getSnapshot().settings.schemes.length, SCHEME_LIMIT);
});

test("duplicateScheme writes the duplicate and selects it", async () => {
  const { store, form } = makeStore({
    value: { schemes: [schemeRow("a", "A", { accent: "#abcdef" })], activeScheme: "a" },
  });
  store.duplicateScheme("a", "  Copy  ");
  await flush();
  assert.equal(form.calls.length, 2);
  const rows = parseRows(form.calls[0]);
  assert.deepEqual(rows[1], { id: "copy", name: "Copy", base: "codex", accent: "#abcdef" });
  assert.deepEqual(form.calls[1], ["activeScheme", "copy"]);
  assert.deepEqual(store.getSnapshot().notice, { kind: "scheme", action: "duplicated", name: "Copy" });
});

test("duplicateScheme refuses to exceed SCHEME_LIMIT", async () => {
  const rows: string[] = [];
  for (let index = 0; index < SCHEME_LIMIT; index += 1) rows.push(schemeRow("s" + index, "S" + index));
  const { store, form } = makeStore({ value: { schemes: rows, activeScheme: "s0" } });
  store.duplicateScheme("s0", "Copy");
  await flush();
  assert.equal(store.getSnapshot().error, "scheme.error.limit");
  assert.equal(form.calls.length, 0);
});

test("renameScheme writes only the schemes field", async () => {
  const { store, form } = makeStore({
    value: { schemes: [schemeRow("a", "A")], activeScheme: "a" },
  });
  store.renameScheme("a", "  New  ");
  await flush();
  assert.equal(form.calls.length, 1);
  assert.equal(form.calls[0]![0], "schemes");
  assert.deepEqual(parseRows(form.calls[0]), [{ id: "a", name: "New", base: "codex" }]);
  assert.deepEqual(store.getSnapshot().notice, { kind: "scheme", action: "renamed", name: "New" });
});

test("renameScheme rejects an empty name", async () => {
  const { store, form } = makeStore({ value: { schemes: [schemeRow("a", "A")], activeScheme: "a" } });
  store.renameScheme("a", "   ");
  await flush();
  assert.equal(store.getSnapshot().error, "scheme.error.name");
  assert.equal(form.calls.length, 0);
  assert.deepEqual(store.getSnapshot().notice, null);
});

test("deleteScheme removes the row and resets the selection", async () => {
  const { store, form } = makeStore({
    value: { schemes: [schemeRow("a", "A"), schemeRow("b", "B")], activeScheme: "a" },
  });
  store.deleteScheme("a");
  await flush();
  assert.equal(form.calls.length, 2);
  assert.deepEqual(parseRows(form.calls[0]), [{ id: "b", name: "B", base: "codex" }]);
  assert.deepEqual(form.calls[1], ["activeScheme", ""]);
  assert.equal(store.getSnapshot().settings.activeScheme, "");
  assert.deepEqual(store.getSnapshot().notice, { kind: "scheme", action: "deleted", name: "A" });
});

test("setAccent persists valid colours and rejects invalid ones", async () => {
  const { store, form } = makeStore({ value: { schemes: [schemeRow("a", "A")], activeScheme: "a" } });
  store.setAccent("a", "red");
  await flush();
  assert.equal(store.getSnapshot().error, "scheme.error.color");
  assert.equal(form.calls.length, 0);
  store.dismissError();
  store.setAccent("a", "#AABBCC");
  await flush();
  assert.equal(form.calls.length, 1);
  assert.equal(parseRows(form.calls[0])[0]!.accent, "#AABBCC");
  form.calls.length = 0;
  store.setAccent("a", undefined);
  await flush();
  assert.equal("accent" in parseRows(form.calls[0])[0]!, false);
});

test("setColor fills the missing half and clearing removes the pair", async () => {
  const { store, form } = makeStore({ value: { schemes: [schemeRow("a", "A")], activeScheme: "a" } });
  store.setColor("a", "background", "light", "#123456");
  await flush();
  assert.deepEqual(parseRows(form.calls[0])[0]!.background, { light: "#123456", dark: "#181818" });
  form.calls.length = 0;
  store.setColor("a", "background", "dark", "#654321");
  await flush();
  assert.deepEqual(parseRows(form.calls[0])[0]!.background, { light: "#123456", dark: "#654321" });
  form.calls.length = 0;
  store.setColor("a", "background", "light", undefined);
  await flush();
  assert.equal("background" in parseRows(form.calls[0])[0]!, false);
});

test("setColor rejects an invalid hex value", async () => {
  const { store, form } = makeStore({ value: { schemes: [schemeRow("a", "A")], activeScheme: "a" } });
  store.setColor("a", "text", "light", "nope");
  await flush();
  assert.equal(store.getSnapshot().error, "scheme.error.color");
  assert.equal(form.calls.length, 0);
});

test("setEdges and resetColors persist their changes with a notice", async () => {
  const { store, form } = makeStore({
    value: { schemes: [schemeRow("a", "A", { accent: "#abcdef" })], activeScheme: "a" },
  });
  store.setEdges("a", "surface");
  await flush();
  assert.equal(parseRows(form.calls[0])[0]!.edges, "surface");
  form.calls.length = 0;
  store.resetColors("a");
  await flush();
  assert.deepEqual(parseRows(form.calls[0]), [{ id: "a", name: "A", base: "codex" }]);
  assert.deepEqual(store.getSnapshot().notice, { kind: "scheme", action: "reset", name: "A" });
});

test("a refused write rolls the optimistic state back with error.saveFailed", async () => {
  await withSilencedErrors(async () => {
    const { store } = makeStore({ formOptions: { failOn: "schemes" } });
    store.createScheme("Ocean");
    await flush();
    const state = store.getSnapshot();
    assert.equal(state.error, "error.saveFailed");
    assert.equal(state.busy, false);
    assert.deepEqual(state.settings, { language: "system", schemes: [], activeScheme: "" });
    assert.equal(state.scheme, undefined);
  });
});

test("the store is busy while a write is in flight", async () => {
  const { store, form } = makeStore();
  let release: ((value: boolean) => void) | null = null;
  let first = true;
  form.set = (field, value) => {
    form.calls.push([field, value]);
    if (first) {
      first = false;
      return new Promise<boolean>((resolve) => {
        release = resolve;
      });
    }
    return Promise.resolve(true);
  };
  store.createScheme("Ocean");
  await flush();
  assert.equal(store.getSnapshot().busy, true);
  assert.equal(store.getSnapshot().settings.schemes.length, 1);
  if (release === null) throw new Error("the write was never started");
  (release as unknown as (value: boolean) => void)(true);
  await flush();
  assert.equal(store.getSnapshot().busy, false);
});

test("the token override layer is registered once and deduped", async () => {
  const { store, theme } = makeStore();
  assert.equal(theme.overrides.length, 1);
  store.syncTheme();
  store.setAppearance("dark");
  await flush();
  assert.equal(theme.overrides.length, 1);
  store.dispose();
  assert.deepEqual(theme.disposals, [TOKEN_SOURCE]);
  assert.equal(bodyAttributes[BODY_ATTRIBUTE], undefined);
});

test("dispose unsubscribes from the form and locale services", () => {
  const { store, form, locale } = makeStore();
  store.dispose();
  form.replace({ language: "en", schemes: [], activeScheme: "" });
  form.fire();
  locale.set("en");
  locale.fire();
  assert.equal(store.getSnapshot().languagePreference, "system");
  assert.equal(store.getSnapshot().language, "zh-CN");
});

test("a locale change re-detects the language unless a preference is pinned", async () => {
  const { store, locale } = makeStore();
  locale.set("en-US");
  locale.fire();
  assert.equal(store.getSnapshot().language, "en");
  store.setLanguage("zh-CN");
  await flush();
  locale.set("en-US");
  locale.fire();
  assert.equal(store.getSnapshot().language, "zh-CN");
});

test("a form push reparses the stored settings", () => {
  const { store, form } = makeStore();
  form.replace({
    language: "en",
    schemes: [schemeRow("ocean", "Ocean")],
    activeScheme: "ocean",
  });
  form.fire();
  const state = store.getSnapshot();
  assert.equal(state.languagePreference, "en");
  assert.equal(state.language, "en");
  assert.equal(state.scheme!.id, "ocean");
  assert.deepEqual(state.warnings, []);
});

test("selectScheme persists the new selection and can return to the builtin", async () => {
  const { store, form } = makeStore({
    value: { schemes: [schemeRow("a", "A"), schemeRow("b", "B")], activeScheme: "a" },
  });
  store.selectScheme("b");
  await flush();
  assert.deepEqual(form.calls, [["activeScheme", "b"]]);
  assert.equal(store.getSnapshot().scheme!.id, "b");
  form.calls.length = 0;
  store.selectScheme("");
  await flush();
  assert.deepEqual(form.calls, [["activeScheme", ""]]);
  assert.equal(store.getSnapshot().scheme, undefined);
});

test("subscribers are notified, can unsubscribe and survive listener errors", () => {
  const { store } = makeStore();
  const seen: string[] = [];
  store.subscribe(() => {
    throw new Error("listener failure");
  });
  const unsubscribe = store.subscribe(() => seen.push(store.getSnapshot().language));
  const original = console.error;
  console.error = () => {};
  try {
    store.setAppearance("dark");
  } finally {
    console.error = original;
  }
  assert.deepEqual(seen, ["zh-CN"]);
  unsubscribe();
  store.setAppearance("light");
  assert.deepEqual(seen, ["zh-CN"]);
});

test("dismissError and dismissNotice clear only present messages", () => {
  const { store } = makeStore();
  store.setAppearance("dark");
  assert.notEqual(store.getSnapshot().notice, null);
  store.dismissNotice();
  assert.equal(store.getSnapshot().notice, null);
  store.dismissError();
  assert.equal(store.getSnapshot().error, null);
});
