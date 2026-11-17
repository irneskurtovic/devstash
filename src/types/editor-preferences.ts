import type { EDITOR_FONT_SIZES, EDITOR_TAB_SIZES, EDITOR_THEMES } from "@/lib/constants/editor-preferences";

export type EditorTheme = (typeof EDITOR_THEMES)[number];

export interface EditorPreferences {
  fontSize: (typeof EDITOR_FONT_SIZES)[number];
  tabSize: (typeof EDITOR_TAB_SIZES)[number];
  wordWrap: boolean;
  minimap: boolean;
  theme: EditorTheme;
}
