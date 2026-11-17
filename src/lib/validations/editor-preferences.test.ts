import { describe, expect, it } from "vitest";

import { DEFAULT_EDITOR_PREFERENCES } from "@/lib/constants/editor-preferences";

import { editorPreferencesSchema, parseStoredEditorPreferences } from "./editor-preferences";

const valid = { fontSize: 16, tabSize: 4, wordWrap: false, minimap: true, theme: "monokai" };

describe("editorPreferencesSchema", () => {
  it("accepts valid preferences", () => {
    expect(editorPreferencesSchema.parse(valid)).toEqual(valid);
  });

  it("strips unknown keys", () => {
    expect(editorPreferencesSchema.parse({ ...valid, extra: "x" })).toEqual(valid);
  });

  it.each([
    ["fontSize", 17, "Choose a font size from the list."],
    ["fontSize", "14", "Choose a font size from the list."],
    ["tabSize", 3, "Choose a tab size from the list."],
    ["wordWrap", "on", "Word wrap must be on or off."],
    ["minimap", 1, "Minimap must be on or off."],
    ["theme", "solarized", "Choose a theme from the list."],
  ])("rejects an invalid %s (%j)", (field, value, message) => {
    const result = editorPreferencesSchema.safeParse({ ...valid, [field]: value });
    expect(result.success).toBe(false);
    expect(result.error?.issues[0]?.message).toBe(message);
  });

  it("requires every field", () => {
    expect(editorPreferencesSchema.safeParse({ ...valid, theme: undefined }).success).toBe(false);
  });
});

describe("parseStoredEditorPreferences", () => {
  it("returns the defaults for null or undefined", () => {
    expect(parseStoredEditorPreferences(null)).toEqual(DEFAULT_EDITOR_PREFERENCES);
    expect(parseStoredEditorPreferences(undefined)).toEqual(DEFAULT_EDITOR_PREFERENCES);
  });

  it("returns the defaults for non-object values", () => {
    expect(parseStoredEditorPreferences("dark")).toEqual(DEFAULT_EDITOR_PREFERENCES);
    expect(parseStoredEditorPreferences([1, 2])).toEqual(DEFAULT_EDITOR_PREFERENCES);
  });

  it("keeps valid stored values", () => {
    expect(parseStoredEditorPreferences(valid)).toEqual(valid);
  });

  it("falls back per field for missing or invalid values", () => {
    expect(parseStoredEditorPreferences({ fontSize: 99, theme: "github-dark" })).toEqual({
      ...DEFAULT_EDITOR_PREFERENCES,
      theme: "github-dark",
    });
  });

  it("does not share the defaults object", () => {
    const parsed = parseStoredEditorPreferences(null);
    parsed.fontSize = 20;
    expect(DEFAULT_EDITOR_PREFERENCES.fontSize).toBe(14);
  });
});
