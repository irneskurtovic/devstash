import "server-only";

import { MAX_COLLECTIONS, MAX_ITEMS } from "@/lib/constants/plan";
import { prisma } from "@/lib/prisma";
import type { UserUsage } from "@/types/billing";

export { MAX_COLLECTIONS, MAX_ITEMS };

const countItems = (userId: string) => prisma.item.count({ where: { userId } });
const countCollections = (userId: string) => prisma.collection.count({ where: { userId } });

// Item and collection totals plus whether the user may create more. Pro users have no limits.
export async function getUserUsage(userId: string, isPro: boolean): Promise<UserUsage> {
  const [itemCount, collectionCount] = await Promise.all([countItems(userId), countCollections(userId)]);
  return {
    itemCount,
    collectionCount,
    canCreateItem: isPro || itemCount < MAX_ITEMS,
    canCreateCollection: isPro || collectionCount < MAX_COLLECTIONS,
  };
}

// Users already over a limit keep their records; they just can't add more.
export async function canCreateItem(userId: string, isPro: boolean): Promise<boolean> {
  if (isPro) return true;
  return (await countItems(userId)) < MAX_ITEMS;
}

export async function canCreateCollection(userId: string, isPro: boolean): Promise<boolean> {
  if (isPro) return true;
  return (await countCollections(userId)) < MAX_COLLECTIONS;
}
