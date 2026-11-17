import type { Monaco } from "@monaco-editor/react";

import type { EditorTheme } from "@/types/editor-preferences";

type ThemeData = Parameters<Monaco["editor"]["defineTheme"]>[1];

// Scrollbars and widgets shared by every theme, so they match the editor frame.
const CHROME_COLORS: ThemeData["colors"] = {
  "editor.lineHighlightBorder": "#00000000",
  "scrollbar.shadow": "#00000000",
  "scrollbarSlider.background": "#3f3f4680",
  "scrollbarSlider.hoverBackground": "#52525bb3",
  "scrollbarSlider.activeBackground": "#71717acc",
};

// "vs-dark" keeps Monaco's built-in vs-dark syntax colors on the app's background (#09090b).
const THEMES: Record<EditorTheme, { name: string; data: ThemeData }> = {
  "vs-dark": {
    name: "devstash-vs-dark",
    data: {
      base: "vs-dark",
      inherit: true,
      rules: [],
      colors: {
        ...CHROME_COLORS,
        "editor.background": "#09090b",
        "editor.lineHighlightBackground": "#18181b",
        "editorLineNumber.foreground": "#52525b",
        "editorLineNumber.activeForeground": "#a1a1aa",
        "editorGutter.background": "#09090b",
        "editorWidget.background": "#18181b",
        "editorWidget.border": "#27272a",
      },
    },
  },
  monokai: {
    name: "devstash-monokai",
    data: {
      base: "vs-dark",
      inherit: true,
      rules: [
        { token: "", foreground: "F8F8F2" },
        { token: "comment", foreground: "75715E", fontStyle: "italic" },
        { token: "string", foreground: "E6DB74" },
        { token: "number", foreground: "AE81FF" },
        { token: "constant", foreground: "AE81FF" },
        { token: "keyword", foreground: "F92672" },
        { token: "operator", foreground: "F92672" },
        { token: "type", foreground: "66D9EF", fontStyle: "italic" },
        { token: "function", foreground: "A6E22E" },
        { token: "variable", foreground: "F8F8F2" },
        { token: "tag", foreground: "F92672" },
        { token: "attribute.name", foreground: "A6E22E" },
        { token: "attribute.value", foreground: "E6DB74" },
        { token: "delimiter", foreground: "F8F8F2" },
      ],
      colors: {
        ...CHROME_COLORS,
        "editor.background": "#272822",
        "editor.foreground": "#F8F8F2",
        "editor.lineHighlightBackground": "#3E3D32",
        "editor.selectionBackground": "#49483E",
        "editorCursor.foreground": "#F8F8F0",
        "editorLineNumber.foreground": "#90908A",
        "editorLineNumber.activeForeground": "#F8F8F2",
        "editorGutter.background": "#272822",
        "editorWidget.background": "#1E1F1C",
        "editorWidget.border": "#3E3D32",
      },
    },
  },
  "github-dark": {
    name: "devstash-github-dark",
    data: {
      base: "vs-dark",
      inherit: true,
      rules: [
        { token: "", foreground: "E6EDF3" },
        { token: "comment", foreground: "8B949E", fontStyle: "italic" },
        { token: "string", foreground: "A5D6FF" },
        { token: "number", foreground: "79C0FF" },
        { token: "constant", foreground: "79C0FF" },
        { token: "keyword", foreground: "FF7B72" },
        { token: "operator", foreground: "FF7B72" },
        { token: "type", foreground: "FFA657" },
        { token: "function", foreground: "D2A8FF" },
        { token: "variable", foreground: "FFA657" },
        { token: "tag", foreground: "7EE787" },
        { token: "attribute.name", foreground: "79C0FF" },
        { token: "attribute.value", foreground: "A5D6FF" },
        { token: "delimiter", foreground: "E6EDF3" },
      ],
      colors: {
        ...CHROME_COLORS,
        "editor.background": "#0D1117",
        "editor.foreground": "#E6EDF3",
        "editor.lineHighlightBackground": "#161B22",
        "editor.selectionBackground": "#264F78",
        "editorCursor.foreground": "#E6EDF3",
        "editorLineNumber.foreground": "#6E7681",
        "editorLineNumber.activeForeground": "#E6EDF3",
        "editorGutter.background": "#0D1117",
        "editorWidget.background": "#161B22",
        "editorWidget.border": "#30363D",
      },
    },
  },
};

export function monacoThemeName(theme: EditorTheme): string {
  return THEMES[theme].name;
}

// Registers all themes; safe to call again (defineTheme overwrites).
export function defineEditorThemes(monaco: Monaco): void {
  for (const { name, data } of Object.values(THEMES)) monaco.editor.defineTheme(name, data);
}
