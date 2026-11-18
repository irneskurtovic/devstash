import "server-only";

import { cache } from "react";
import { redirect } from "next/navigation";

import { auth } from "@/auth";

// The signed-in user's id, or null. Cached per request, since the layout and page both need it.
// Auth.js uses crypto before reading cookies, so server components call `connection()` first.
export const getSessionUserId = cache(async (): Promise<string | null> => {
  const session = await auth();
  return session?.user?.id ?? null;
});

// The signed-in user's id for pages and server components; signed-out visitors go to sign-in.
// The proxy already redirects them, so this is a fallback.
export async function requireUserId(): Promise<string> {
  const userId = await getSessionUserId();
  if (!userId) redirect("/sign-in");
  return userId;
}
