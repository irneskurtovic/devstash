import "server-only";

import { prisma } from "@/lib/prisma";
import { parseStoredEditorPreferences } from "@/lib/validations/editor-preferences";
import type { EditorPreferences } from "@/types/editor-preferences";

// Defaults when the user has never saved preferences (or no longer exists).
export async function getEditorPreferences(userId: string): Promise<EditorPreferences> {
  const user = await prisma.user.findUnique({ where: { id: userId }, select: { editorPreferences: true } });
  return parseStoredEditorPreferences(user?.editorPreferences);
}

// Returns null when the user doesn't exist.
export async function updateEditorPreferences(
  userId: string,
  preferences: EditorPreferences,
): Promise<EditorPreferences | null> {
  const { count } = await prisma.user.updateMany({
    where: { id: userId },
    data: { editorPreferences: { ...preferences } },
  });
  return count > 0 ? preferences : null;
}
