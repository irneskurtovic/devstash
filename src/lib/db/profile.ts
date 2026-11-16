import "server-only";

import { SYSTEM_ITEM_TYPES } from "@/lib/constants/item-types";
import { itemTypeSelect } from "@/lib/db/item-types";
import { prisma } from "@/lib/prisma";
import type { ProfileStats, ProfileUser } from "@/types/profile";

const SYSTEM_TYPE_ORDER: readonly string[] = SYSTEM_ITEM_TYPES.map((type) => type.name);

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
    types: types
      .sort((a, b) => SYSTEM_TYPE_ORDER.indexOf(a.name) - SYSTEM_TYPE_ORDER.indexOf(b.name))
      .map(({ _count, ...type }) => ({ ...type, itemCount: _count.items })),
  };
}
