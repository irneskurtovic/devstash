import "server-only";

import { cache } from "react";

import { prisma } from "@/lib/prisma";

// Read from the database (not the session) wherever a Pro feature is enforced. Missing users are Free.
// Cached per request, since the jwt callback runs on every auth() call.
export const isProUser = cache(async (userId: string): Promise<boolean> => {
  const user = await prisma.user.findUnique({ where: { id: userId }, select: { isPro: true } });
  return user?.isPro ?? false;
});

// Returns false when the user doesn't exist.
export async function setUserPro(userId: string, isPro: boolean): Promise<boolean> {
  const { count } = await prisma.user.updateMany({ where: { id: userId }, data: { isPro } });
  return count > 0;
}
