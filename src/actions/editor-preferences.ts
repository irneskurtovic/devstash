"use server";

import { auth } from "@/auth";
import { updateEditorPreferences } from "@/lib/db/editor-preferences";
import { editorPreferencesSchema } from "@/lib/validations/editor-preferences";
import { firstIssueMessage } from "@/lib/validations/errors";
import type { EditorPreferences } from "@/types/editor-preferences";

export interface EditorPreferencesResult {
  success: boolean;
  data: EditorPreferences | null;
  error: string | null;
}

export async function saveEditorPreferences(input: unknown): Promise<EditorPreferencesResult> {
  const session = await auth();
  if (!session?.user?.id) return { success: false, data: null, error: "You're not signed in." };

  const parsed = editorPreferencesSchema.safeParse(input);
  if (!parsed.success) return { success: false, data: null, error: firstIssueMessage(parsed.error) };

  try {
    const saved = await updateEditorPreferences(session.user.id, parsed.data);
    if (!saved) return { success: false, data: null, error: "Your account could not be found." };
    return { success: true, data: saved, error: null };
  } catch (error) {
    console.error("Saving editor preferences failed", error);
    return { success: false, data: null, error: "Couldn't save your editor settings. Please try again." };
  }
}
