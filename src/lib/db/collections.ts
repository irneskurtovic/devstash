import "server-only";

import { cache } from "react";

import { prisma } from "@/lib/prisma";
import { userScope } from "@/lib/db/current-user";
import { itemTypeSelect } from "@/lib/db/item-types";
import { getCurrentItemOwnerId, getItemsInCollection } from "@/lib/db/items";
import type { CreateCollectionData, UpdateCollectionData } from "@/lib/validations/collections";
import type {
  CollectionMeta,
  CollectionOption,
  CollectionStats,
  CollectionSummary,
  CollectionWithItems,
  SidebarCollections,
} from "@/types/collection";
import type { ItemTypeSummary } from "@/types/item-type";

interface CollectionItemRow {
  item: { lastUsedAt: Date | null; itemType: ItemTypeSummary };
}

// Item types present in a collection, most common first (ties by name for a stable order).
function rankTypes(rows: CollectionItemRow[]): ItemTypeSummary[] {
  const counts = new Map<string, { type: ItemTypeSummary; count: number }>();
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

// All collections, most recently used first, with their item types.
// Cached per request: the dashboard page and the sidebar both need it.
const getCollectionsByActivity = cache(async (): Promise<CollectionSummary[]> => {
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
              itemType: { select: itemTypeSelect },
            },
          },
        },
      },
    },
  });

  return collections
    .map((collection) => ({ collection, activity: lastActivity(collection.items, collection.updatedAt) }))
    .sort((a, b) => b.activity - a.activity)
    .map(({ collection }) => ({
      id: collection.id,
      name: collection.name,
      description: collection.description,
      isFavorite: collection.isFavorite,
      itemCount: collection.items.length,
      types: rankTypes(collection.items),
    }));
});

export async function getRecentCollections(limit: number): Promise<CollectionSummary[]> {
  const collections = await getCollectionsByActivity();
  return collections.slice(0, limit);
}

// Every collection, most recently used first.
export async function getAllCollections(): Promise<CollectionSummary[]> {
  return getCollectionsByActivity();
}

// One of the user's collections with its items; null if missing or not owned.
// Cached per request: the page's metadata and content both need it.
export const getCollectionWithItems = cache(async (id: string): Promise<CollectionWithItems | null> => {
  const collection = await prisma.collection.findFirst({
    where: { ...userScope, id },
    select: { id: true, name: true, description: true, isFavorite: true },
  });
  if (!collection) return null;
  return { ...collection, items: await getItemsInCollection(collection.id) };
});

// Favorites plus the most recently used non-favorites, both ordered by activity.
export async function getSidebarCollections(recentLimit: number): Promise<SidebarCollections> {
  const collections = await getCollectionsByActivity();
  return {
    favorites: collections.filter((c) => c.isFavorite),
    recent: collections.filter((c) => !c.isFavorite).slice(0, recentLimit),
  };
}

// Creates an empty collection for the current user.
export async function createCollection(data: CreateCollectionData): Promise<CollectionSummary> {
  const userId = await getCurrentItemOwnerId();
  const collection = await prisma.collection.create({
    data: {
      name: data.name,
      description: data.description,
      user: { connect: { id: userId } },
    },
    select: { id: true, name: true, description: true, isFavorite: true },
  });
  return { ...collection, itemCount: 0, types: [] };
}

// Updates one of the current user's collections; null if missing or not owned.
export async function updateCollection(id: string, data: UpdateCollectionData): Promise<CollectionMeta | null> {
  const { count } = await prisma.collection.updateMany({
    where: { ...userScope, id },
    data: { name: data.name, description: data.description },
  });
  if (count === 0) return null;
  return { id, name: data.name, description: data.description };
}

// Deletes one of the current user's collections; whether a row was deleted.
// Only its ItemCollection links cascade: the items themselves are kept.
export async function deleteCollection(id: string): Promise<boolean> {
  const { count } = await prisma.collection.deleteMany({ where: { ...userScope, id } });
  return count > 0;
}

// The current user's collections for pickers, by name. Sorted here because Postgres orders
// uppercase before lowercase.
export async function getCollectionOptions(): Promise<CollectionOption[]> {
  const collections = await prisma.collection.findMany({ where: userScope, select: { id: true, name: true } });
  return collections.sort((a, b) => a.name.localeCompare(b.name, undefined, { sensitivity: "base" }));
}

// Whether every id is a collection owned by the given user.
export async function ownsCollections(userId: string, collectionIds: string[]): Promise<boolean> {
  if (collectionIds.length === 0) return true;
  const count = await prisma.collection.count({ where: { userId, id: { in: collectionIds } } });
  return count === collectionIds.length;
}

export async function getCollectionStats(): Promise<CollectionStats> {
  const [total, favorites] = await Promise.all([
    prisma.collection.count({ where: userScope }),
    prisma.collection.count({ where: { ...userScope, isFavorite: true } }),
  ]);
  return { total, favorites };
}
