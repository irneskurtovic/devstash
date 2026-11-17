import { z } from "zod";

import {
  DEFAULT_EDITOR_PREFERENCES,
  EDITOR_FONT_SIZES,
  EDITOR_TAB_SIZES,
  EDITOR_THEMES,
} from "@/lib/constants/editor-preferences";
import type { EditorPreferences } from "@/types/editor-preferences";

const fields = {
  fontSize: z.literal(EDITOR_FONT_SIZES, { error: "Choose a font size from the list." }),
  tabSize: z.literal(EDITOR_TAB_SIZES, { error: "Choose a tab size from the list." }),
  wordWrap: z.boolean({ error: "Word wrap must be on or off." }),
  minimap: z.boolean({ error: "Minimap must be on or off." }),
  theme: z.enum(EDITOR_THEMES, { error: "Choose a theme from the list." }),
};

// Input from the settings form: every field required and valid.
export const editorPreferencesSchema = z.object(fields);

const defaults = DEFAULT_EDITOR_PREFERENCES;

// Stored JSON may be null (never saved) or out of date; each bad or missing field falls back to its default.
const storedEditorPreferencesSchema = z
  .object({
    fontSize: fields.fontSize.catch(defaults.fontSize),
    tabSize: fields.tabSize.catch(defaults.tabSize),
    wordWrap: fields.wordWrap.catch(defaults.wordWrap),
    minimap: fields.minimap.catch(defaults.minimap),
    theme: fields.theme.catch(defaults.theme),
  })
  // Not an object at all (e.g. a string or array).
  .catch({ ...defaults });

export function parseStoredEditorPreferences(value: unknown): EditorPreferences {
  return storedEditorPreferencesSchema.parse(value ?? {});
}
