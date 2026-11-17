"use client";

import { createContext, useContext, useEffect, useMemo, useState } from "react";

import { DEFAULT_EDITOR_PREFERENCES } from "@/lib/constants/editor-preferences";
import type { EditorPreferences } from "@/types/editor-preferences";

interface EditorPreferencesContextValue {
  preferences: EditorPreferences;
  setPreferences: (preferences: EditorPreferences) => void;
}

const EditorPreferencesContext = createContext<EditorPreferencesContextValue | null>(null);

// Outside the provider (e.g. a future public page) editors fall back to the defaults.
export function useEditorPreferences(): EditorPreferences {
  return useContext(EditorPreferencesContext)?.preferences ?? DEFAULT_EDITOR_PREFERENCES;
}

export function useSetEditorPreferences(): (preferences: EditorPreferences) => void {
  const context = useContext(EditorPreferencesContext);
  if (!context) throw new Error("useSetEditorPreferences must be used within EditorPreferencesProvider");
  return context.setPreferences;
}

// Starts with the defaults; EditorPreferencesSync fills in the saved preferences once they stream in,
// so the layout doesn't wait on the database.
export function EditorPreferencesProvider({ children }: { children: React.ReactNode }) {
  const [preferences, setPreferences] = useState<EditorPreferences>(DEFAULT_EDITOR_PREFERENCES);
  const value = useMemo(() => ({ preferences, setPreferences }), [preferences]);

  return <EditorPreferencesContext.Provider value={value}>{children}</EditorPreferencesContext.Provider>;
}

// Rendered by the server loader with the saved preferences (again after each router.refresh()).
export function EditorPreferencesSync({ preferences }: { preferences: EditorPreferences }) {
  const setPreferences = useSetEditorPreferences();
  const { fontSize, tabSize, wordWrap, minimap, theme } = preferences;

  useEffect(() => {
    setPreferences({ fontSize, tabSize, wordWrap, minimap, theme });
  }, [setPreferences, fontSize, tabSize, wordWrap, minimap, theme]);

  return null;
}
