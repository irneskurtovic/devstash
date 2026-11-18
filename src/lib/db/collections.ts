import "server-only";

import { cache } from "react";

import type { Prisma } from "@/generated/prisma/client";
import { COLLECTIONS_PER_PAGE } from "@/lib/constants/pagination";
import { prisma } from "@/lib/prisma";
import { userScope } from "@/lib/db/current-user";
import { itemTypeSelect } from "@/lib/db/item-types";
import { getPageCount, pageOffset } from "@/lib/pagination";
import type { CreateCollectionData, UpdateCollectionData } from "@/lib/validations/collections";
import type {
  CollectionDetail,
  CollectionMeta,
  CollectionOption,
  CollectionStats,
  CollectionSummary,
  SidebarCollections,
} from "@/types/collection";
import type { FavoriteCollection } from "@/types/favorites";
import type { ItemTypeSummary } from "@/types/item-type";
import type { PaginatedResult } from "@/types/pagination";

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

const collectionSummarySelect = {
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
} satisfies Prisma.CollectionSelect;

type CollectionSummaryRow = Prisma.CollectionGetPayload<{ select: typeof collectionSummarySelect }>;

function toCollectionSummary(collection: CollectionSummaryRow): CollectionSummary {
  return {
    id: collection.id,
    name: collection.name,
    description: collection.description,
    isFavorite: collection.isFavorite,
    itemCount: collection.items.length,
    types: rankTypes(collection.items),
  };
}

// All collections, most recently used first, with their item types.
// Cached per request: the dashboard page and the sidebar both need it.
const getCollectionsByActivity = cache(async (userId: string): Promise<CollectionSummary[]> => {
  const collections = await prisma.collection.findMany({ where: userScope(userId), select: collectionSummarySelect });

  return collections
    .map((collection) => ({ collection, activity: lastActivity(collection.items, collection.updatedAt) }))
    .sort((a, b) => b.activity - a.activity)
    .map(({ collection }) => toCollectionSummary(collection));
});

// Ids of one page of the current user's collections in activity order (latest item `lastUsedAt`,
// falling back to the collection's `updatedAt`, as in getCollectionsByActivity), sorted in SQL so
// only that page is loaded. GREATEST ignores the NULL of collections without used items.
function findCollectionPageIds(userId: string, page: number): Promise<{ id: string }[]> {
  return prisma.$queryRaw<{ id: string }[]>`
    SELECT c."id"
    FROM "Collection" c
    LEFT JOIN "ItemCollection" ic ON ic."collectionId" = c."id"
    LEFT JOIN "Item" i ON i."id" = ic."itemId"
    WHERE c."userId" = ${userId}
    GROUP BY c."id"
    ORDER BY GREATEST(c."updatedAt", MAX(i."lastUsedAt")) DESC, c."id" ASC
    OFFSET ${pageOffset(page, COLLECTIONS_PER_PAGE)}
    LIMIT ${COLLECTIONS_PER_PAGE}
  `;
}

// One page of the current user's collections, most recently used first. A page past the end is
// clamped to the last page (e.g. after deleting its only collection).
export async function getCollectionsPage(userId: string, page: number): Promise<PaginatedResult<CollectionSummary>> {
  const [total, pageIds] = await Promise.all([
    prisma.collection.count({ where: userScope(userId) }),
    findCollectionPageIds(userId, page),
  ]);
  const pageCount = getPageCount(total, COLLECTIONS_PER_PAGE);
  const current = Math.min(page, pageCount);
  const ids = (current === page ? pageIds : await findCollectionPageIds(userId, current)).map(({ id }) => id);
  if (ids.length === 0) return { items: [], total, page: current, pageCount };

  const rows = await prisma.collection.findMany({
    where: { ...userScope(userId), id: { in: ids } },
    select: collectionSummarySelect,
  });
  const byId = new Map(rows.map((row) => [row.id, row]));
  const items = ids.flatMap((id) => {
    const row = byId.get(id);
    return row ? [toCollectionSummary(row)] : [];
  });
  return { items, total, page: current, pageCount };
}

export async function getRecentCollections(userId: string, limit: number): Promise<CollectionSummary[]> {
  const collections = await getCollectionsByActivity(userId);
  return collections.slice(0, limit);
}

// Every collection, most recently used first.
export async function getAllCollections(userId: string): Promise<CollectionSummary[]> {
  return getCollectionsByActivity(userId);
}

// All of the user's favorite collections, most recently favorited (updated) first.
export async function getFavoriteCollections(userId: string): Promise<FavoriteCollection[]> {
  const collections = await prisma.collection.findMany({
    where: { ...userScope(userId), isFavorite: true },
    select: collectionSummarySelect,
    orderBy: [{ updatedAt: "desc" }, { id: "asc" }],
  });
  return collections.map((collection) => ({
    ...toCollectionSummary(collection),
    favoritedAt: collection.updatedAt,
  }));
}

// One of the user's collections (header fields only); null if missing or not owned.
// Cached per request: the page's metadata and content both need it.
export const getCollection = cache(async (userId: string, id: string): Promise<CollectionDetail | null> => {
  return prisma.collection.findFirst({
    where: { ...userScope(userId), id },
    select: { id: true, name: true, description: true, isFavorite: true },
  });
});

// Favorites plus the most recently used non-favorites, both ordered by activity.
export async function getSidebarCollections(userId: string, recentLimit: number): Promise<SidebarCollections> {
  const collections = await getCollectionsByActivity(userId);
  return {
    favorites: collections.filter((c) => c.isFavorite),
    recent: collections.filter((c) => !c.isFavorite).slice(0, recentLimit),
  };
}

// Creates an empty collection for the user.
export async function createCollection(userId: string, data: CreateCollectionData): Promise<CollectionSummary> {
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
export async function updateCollection(userId: string, id: string, data: UpdateCollectionData): Promise<CollectionMeta | null> {
  const { count } = await prisma.collection.updateMany({
    where: { ...userScope(userId), id },
    data: { name: data.name, description: data.description },
  });
  if (count === 0) return null;
  return { id, name: data.name, description: data.description };
}

// Sets the favorite flag on one of the current user's collections; whether a row was updated.
export async function setCollectionFavorite(userId: string, id: string, isFavorite: boolean): Promise<boolean> {
  const { count } = await prisma.collection.updateMany({ where: { ...userScope(userId), id }, data: { isFavorite } });
  return count > 0;
}

// Deletes one of the current user's collections; whether a row was deleted.
// Only its ItemCollection links cascade: the items themselves are kept.
export async function deleteCollection(userId: string, id: string): Promise<boolean> {
  const { count } = await prisma.collection.deleteMany({ where: { ...userScope(userId), id } });
  return count > 0;
}

// The current user's collections for pickers, by name. Sorted here because Postgres orders
// uppercase before lowercase.
export async function getCollectionOptions(userId: string): Promise<CollectionOption[]> {
  const collections = await prisma.collection.findMany({ where: userScope(userId), select: { id: true, name: true } });
  return collections.sort((a, b) => a.name.localeCompare(b.name, undefined, { sensitivity: "base" }));
}

// Whether every id is a collection owned by the given user.
export async function ownsCollections(userId: string, collectionIds: string[]): Promise<boolean> {
  if (collectionIds.length === 0) return true;
  const count = await prisma.collection.count({ where: { userId, id: { in: collectionIds } } });
  return count === collectionIds.length;
}

export async function getCollectionStats(userId: string): Promise<CollectionStats> {
  const [total, favorites] = await Promise.all([
    prisma.collection.count({ where: userScope(userId) }),
    prisma.collection.count({ where: { ...userScope(userId), isFavorite: true } }),
  ]);
  return { total, favorites };
}
