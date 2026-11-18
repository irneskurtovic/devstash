import "server-only";

import { getSessionUserId } from "@/lib/session";
import { getDemoUserId } from "@/lib/workspace-user";

// Loads an item (or part of it) for reading: the signed-in user's own item first, otherwise a
// demo-owned item, which anyone may read (signed in or not) because the /demo showcase is public.
// `load` must scope its query to the given owner id. Writes never go through here.
export async function loadReadableItem<T>(
  itemId: string,
  load: (ownerId: string, itemId: string) => Promise<T | null>,
): Promise<T | null> {
  const sessionUserId = await getSessionUserId();
  if (sessionUserId) {
    const own = await load(sessionUserId, itemId);
    if (own) return own;
  }

  const demoUserId = await getDemoUserId();
  if (!demoUserId || demoUserId === sessionUserId) return null;
  return load(demoUserId, itemId);
}
