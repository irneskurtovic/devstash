import "server-only";

import type { Prisma } from "@/generated/prisma/client";
import { prisma } from "@/lib/prisma";
import { DEMO_USER_EMAIL } from "@/lib/db/current-user";
import type { ItemStats, ItemSummary } from "@/types/item";

const userScope = { user: { email: DEMO_USER_EMAIL } } satisfies Prisma.ItemWhereInput;

const itemSummarySelect = {
  id: true,
  title: true,
  description: true,
  isFavorite: true,
  isPinned: true,
  createdAt: true,
  lastUsedAt: true,
  itemType: { select: { id: true, name: true, icon: true, color: true } },
  tags: { select: { tag: { select: { name: true } } }, orderBy: { tag: { name: "asc" } } },
} satisfies Prisma.ItemSelect;

// Most recently used first; never-used items follow, newest first.
const recencyOrder = [
  { lastUsedAt: { sort: "desc", nulls: "last" } },
  { createdAt: "desc" },
] satisfies Prisma.ItemOrderByWithRelationInput[];

type ItemSummaryRow = Prisma.ItemGetPayload<{ select: typeof itemSummarySelect }>;

function toItemSummary({ itemType, tags, ...item }: ItemSummaryRow): ItemSummary {
  return { ...item, type: itemType, tags: tags.map(({ tag }) => tag.name) };
}

export async function getPinnedItems(): Promise<ItemSummary[]> {
  const items = await prisma.item.findMany({
    where: { ...userScope, isPinned: true },
    select: itemSummarySelect,
    orderBy: recencyOrder,
  });
  return items.map(toItemSummary);
}

export async function getRecentItems(limit: number): Promise<ItemSummary[]> {
  const items = await prisma.item.findMany({
    where: userScope,
    select: itemSummarySelect,
    orderBy: recencyOrder,
    take: limit,
  });
  return items.map(toItemSummary);
}

export async function getItemStats(): Promise<ItemStats> {
  const [total, favorites] = await Promise.all([
    prisma.item.count({ where: userScope }),
    prisma.item.count({ where: { ...userScope, isFavorite: true } }),
  ]);
  return { total, favorites };
}
