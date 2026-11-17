import { connection } from "next/server";

import { auth } from "@/auth";
import { EditorPreferencesSync } from "@/components/settings/EditorPreferencesProvider";
import { getEditorPreferences } from "@/lib/db/editor-preferences";
import type { EditorPreferences } from "@/types/editor-preferences";

// Loads the signed-in user's editor preferences into EditorPreferencesProvider (render behind <Suspense>).
export async function EditorPreferencesLoader() {
  await connection();
  const session = await auth();
  const userId = session?.user?.id;
  if (!userId) return null;

  let preferences: EditorPreferences;
  try {
    preferences = await getEditorPreferences(userId);
  } catch (error) {
    // Not worth breaking every page over: editors keep the defaults.
    console.error("Loading editor preferences failed", error);
    return null;
  }
  return <EditorPreferencesSync preferences={preferences} />;
}
