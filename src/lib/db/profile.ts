import "server-only";

import { sortBySystemTypeOrder } from "@/lib/constants/item-types";
import { itemTypeSelect } from "@/lib/db/item-types";
import { prisma } from "@/lib/prisma";
import type { ProfileStats, ProfileUser } from "@/types/profile";

export async function getProfileUser(userId: string): Promise<ProfileUser | null> {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { name: true, email: true, image: true, createdAt: true, password: true },
  });
  if (!user) return null;

  const { password, ...profile } = user;
  return { ...profile, hasPassword: password !== null };
}

export async function getProfileStats(userId: string): Promise<ProfileStats> {
  const [items, collections, types] = await Promise.all([
    prisma.item.count({ where: { userId } }),
    prisma.collection.count({ where: { userId } }),
    prisma.itemType.findMany({
      where: { isSystem: true },
      select: { ...itemTypeSelect, _count: { select: { items: { where: { userId } } } } },
    }),
  ]);

  return {
    items,
    collections,
    types: sortBySystemTypeOrder(types).map(({ _count, ...type }) => ({ ...type, itemCount: _count.items })),
  };
}
