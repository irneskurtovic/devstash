import "server-only";

import { prisma } from "@/lib/prisma";
import { DEMO_USER_EMAIL } from "@/lib/db/current-user";
import type { CollectionItemType, CollectionStats, CollectionSummary } from "@/types/collection";

const userScope = { user: { email: DEMO_USER_EMAIL } };

interface CollectionItemRow {
  item: { lastUsedAt: Date | null; itemType: CollectionItemType };
}

// Item types present in a collection, most common first (ties by name for a stable order).
function rankTypes(rows: CollectionItemRow[]): CollectionItemType[] {
  const counts = new Map<string, { type: CollectionItemType; count: number }>();
  for (const { item } of rows) {
    const entry = counts.get(item.itemType.id);
    if (entry) entry.count += 1;
    else counts.set(item.itemType.id, { type: item.itemType, count: 1 });
  }
  return [...counts.values()]
    .sort((a, b) => b.count - a.count || a.type.name.localeCompare(b.type.name))
    .map(({ type }) => type);
}

// Latest item `lastUsedAt` in the collection, falling back to the collection's own update time.
function lastActivity(rows: CollectionItemRow[], updatedAt: Date): number {
  return rows.reduce((latest, { item }) => Math.max(latest, item.lastUsedAt?.getTime() ?? 0), updatedAt.getTime());
}

// Most recently used collections with their item types.
export async function getRecentCollections(limit: number): Promise<CollectionSummary[]> {
  const collections = await prisma.collection.findMany({
    where: userScope,
    select: {
      id: true,
      name: true,
      description: true,
      isFavorite: true,
      updatedAt: true,
      items: {
        select: {
          item: {
            select: {
              lastUsedAt: true,
              itemType: { select: { id: true, name: true, icon: true, color: true } },
            },
          },
        },
      },
    },
  });

  return collections
    .map((collection) => ({ collection, activity: lastActivity(collection.items, collection.updatedAt) }))
    .sort((a, b) => b.activity - a.activity)
    .slice(0, limit)
    .map(({ collection }) => ({
      id: collection.id,
      name: collection.name,
      description: collection.description,
      isFavorite: collection.isFavorite,
      itemCount: collection.items.length,
      types: rankTypes(collection.items),
    }));
}

export async function getCollectionStats(): Promise<CollectionStats> {
  const [total, favorites] = await Promise.all([
    prisma.collection.count({ where: userScope }),
    prisma.collection.count({ where: { ...userScope, isFavorite: true } }),
  ]);
  return { total, favorites };
}
