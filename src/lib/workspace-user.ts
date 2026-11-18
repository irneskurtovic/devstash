import "server-only";

import { cache } from "react";
import { notFound } from "next/navigation";
import { connection } from "next/server";

import { DEMO_USER_EMAIL } from "@/lib/demo-account";
import { prisma } from "@/lib/prisma";
import { requireUserId } from "@/lib/session";
import type { WorkspaceKind } from "@/lib/workspace";

// The demo user's id, or null when the showcase hasn't been seeded. Cached per request.
export const getDemoUserId = cache(async (): Promise<string | null> => {
  const user = await prisma.user.findUnique({ where: { email: DEMO_USER_EMAIL }, select: { id: true } });
  return user?.id ?? null;
});

// Whose data a workspace shows: the signed-in user's (signed-out visitors are sent to sign-in),
// or the demo user's for the public showcase (null when it isn't seeded).
export async function getWorkspaceUserId(kind: WorkspaceKind): Promise<string | null> {
  return kind === "demo" ? getDemoUserId() : requireUserId();
}

// For workspace pages: the owner's id, or a 404 when the demo isn't seeded. Calls `connection()`
// first (Auth.js and the database make the page dynamic).
export async function requireWorkspaceUserId(kind: WorkspaceKind): Promise<string> {
  await connection();
  const userId = await getWorkspaceUserId(kind);
  if (!userId) notFound();
  return userId;
}
