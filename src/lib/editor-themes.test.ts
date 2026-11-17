import type { Monaco } from "@monaco-editor/react";
import { describe, expect, it, vi } from "vitest";

import { EDITOR_THEMES } from "@/lib/constants/editor-preferences";

import { defineEditorThemes, monacoThemeName } from "./editor-themes";

describe("monacoThemeName", () => {
  it("gives every theme its own Monaco name", () => {
    const names = EDITOR_THEMES.map(monacoThemeName);
    expect(new Set(names).size).toBe(EDITOR_THEMES.length);
  });

  it("never reuses a Monaco built-in theme name", () => {
    for (const theme of EDITOR_THEMES) expect(["vs", "vs-dark", "hc-black", "hc-light"]).not.toContain(monacoThemeName(theme));
  });
});

describe("defineEditorThemes", () => {
  it("registers every selectable theme under its Monaco name", () => {
    const defineTheme = vi.fn();
    defineEditorThemes({ editor: { defineTheme } } as unknown as Monaco);

    expect(defineTheme.mock.calls.map(([name]) => name).sort()).toEqual(EDITOR_THEMES.map(monacoThemeName).sort());
    for (const [, data] of defineTheme.mock.calls) {
      expect(data).toMatchObject({ base: "vs-dark", inherit: true });
      expect(data.colors["editor.background"]).toMatch(/^#[0-9a-f]{6}$/i);
    }
  });
});
