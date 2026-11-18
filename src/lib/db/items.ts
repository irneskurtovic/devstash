import "server-only";

import type { Prisma } from "@/generated/prisma/client";
import { SYSTEM_ITEM_TYPES, editableItemFields, itemTypeSlug, sortBySystemTypeOrder } from "@/lib/constants/item-types";
import { ITEMS_PER_PAGE } from "@/lib/constants/pagination";
import { prisma } from "@/lib/prisma";
import { DEMO_USER_EMAIL, userScope } from "@/lib/db/current-user";
import { itemTypeSelect } from "@/lib/db/item-types";
import { itemFileUrl } from "@/lib/items";
import { getPageCount, pageOffset } from "@/lib/pagination";
import { contentPreview } from "@/lib/search";
import type { CreateItemData, UpdateItemData } from "@/lib/validations/items";
import type { FavoriteItem } from "@/types/favorites";
import type { ItemDetail, ItemStats, ItemSummary, SidebarItemType } from "@/types/item";
import type { PaginatedResult } from "@/types/pagination";
import type { SearchItem } from "@/types/search";

const itemSummarySelect = {
  id: true,
  title: true,
  description: true,
  isFavorite: true,
  isPinned: true,
  createdAt: true,
  lastUsedAt: true,
  fileName: true,
  fileSize: true,
  itemType: { select: itemTypeSelect },
  tags: { select: { tag: { select: { name: true } } }, orderBy: { tag: { name: "asc" } } },
} satisfies Prisma.ItemSelect;

// Most recently used first; never-used items follow, newest first.
const recencyOrder = [
  { lastUsedAt: { sort: "desc", nulls: "last" } },
  { createdAt: "desc" },
] satisfies Prisma.ItemOrderByWithRelationInput[];

// Listings show pinned items first, then the usual recency order.
const listingOrder = [
  { isPinned: "desc" },
  ...recencyOrder,
] satisfies Prisma.ItemOrderByWithRelationInput[];

type ItemSummaryRow = Prisma.ItemGetPayload<{ select: typeof itemSummarySelect }>;

function toItemSummary({ itemType, tags, ...item }: ItemSummaryRow): ItemSummary {
  return { ...item, type: itemType, tags: tags.map(({ tag }) => tag.name) };
}

export async function getPinnedItems(limit: number): Promise<ItemSummary[]> {
  const items = await prisma.item.findMany({
    where: { ...userScope, isPinned: true },
    select: itemSummarySelect,
    orderBy: recencyOrder,
    take: limit,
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

// One page of the user's items matching `where`, pinned first, then most recently used. The count and page load
// together; a page past the end is clamped to the last page (e.g. after deleting its only item).
async function getItemPage(where: Prisma.ItemWhereInput, page: number): Promise<PaginatedResult<ItemSummary>> {
  const findPage = (n: number) =>
    prisma.item.findMany({
      where,
      select: itemSummarySelect,
      orderBy: listingOrder,
      skip: pageOffset(n, ITEMS_PER_PAGE),
      take: ITEMS_PER_PAGE,
    });

  const [total, rows] = await Promise.all([prisma.item.count({ where }), findPage(page)]);
  const pageCount = getPageCount(total, ITEMS_PER_PAGE);
  const current = Math.min(page, pageCount);
  const items = current === page ? rows : await findPage(current);
  return { items: items.map(toItemSummary), total, page: current, pageCount };
}

// One page of the user's items of one system type.
export async function getItemsByType(typeName: string, page: number): Promise<PaginatedResult<ItemSummary>> {
  return getItemPage({ ...userScope, itemType: { name: typeName, isSystem: true } }, page);
}

// One page of the user's items in one collection.
export async function getItemsInCollection(collectionId: string, page: number): Promise<PaginatedResult<ItemSummary>> {
  return getItemPage({ ...userScope, collections: { some: { collectionId } } }, page);
}

// All of the user's favorite items, most recently favorited (updated) first.
export async function getFavoriteItems(): Promise<FavoriteItem[]> {
  const items = await prisma.item.findMany({
    where: { ...userScope, isFavorite: true },
    select: { ...itemSummarySelect, updatedAt: true },
    orderBy: [{ updatedAt: "desc" }, { id: "asc" }],
  });
  return items.map(({ updatedAt, ...item }) => ({ ...toItemSummary(item), favoritedAt: updatedAt }));
}

// All of the user's items for the command palette, most recently used first, each with a short preview
// of its content, link URL or file name.
export async function getSearchItems(): Promise<SearchItem[]> {
  const items = await prisma.item.findMany({
    where: userScope,
    select: { ...itemSummarySelect, content: true, url: true },
    orderBy: recencyOrder,
  });
  return items.map(({ content, url, ...item }) => ({
    ...toItemSummary(item),
    preview: contentPreview(content ?? url ?? item.fileName),
  }));
}

const itemDetailSelect = {
  ...itemSummarySelect,
  contentType: true,
  content: true,
  language: true,
  url: true,
  fileUrl: true,
  updatedAt: true,
  collections: {
    select: { collection: { select: { id: true, name: true } } },
    orderBy: { collection: { name: "asc" } },
  },
} satisfies Prisma.ItemSelect;

type ItemDetailRow = Prisma.ItemGetPayload<{ select: typeof itemDetailSelect }>;

function toItemDetail({ itemType, tags, collections, fileUrl, ...item }: ItemDetailRow): ItemDetail {
  return {
    ...item,
    fileUrl: fileUrl ? itemFileUrl(item.id) : null,
    type: itemType,
    tags: tags.map(({ tag }) => tag.name),
    collections: collections.map(({ collection }) => collection),
  };
}

// One of the user's items with everything the item drawer shows; null if missing or not owned.
export async function getItemDetail(id: string): Promise<ItemDetail | null> {
  const item = await prisma.item.findFirst({
    where: { ...userScope, id },
    select: itemDetailSelect,
  });
  return item ? toItemDetail(item) : null;
}

// File/image items store their R2 object key in `fileUrl`; it is only read server-side.
export interface ItemFileRef {
  fileKey: string;
  fileName: string;
  typeName: string;
}

// The stored file of one of the user's file/image items; null if missing, not owned or not a file.
export async function getItemFile(id: string): Promise<ItemFileRef | null> {
  const item = await prisma.item.findFirst({
    where: { ...userScope, id, contentType: "FILE" },
    select: { fileUrl: true, fileName: true, itemType: { select: { name: true } } },
  });
  if (!item?.fileUrl) return null;
  return { fileKey: item.fileUrl, fileName: item.fileName ?? "download", typeName: item.itemType.name };
}

// Whether an item already stores this R2 key. Each upload backs exactly one item, since deleting
// an item deletes its file.
export async function isFileKeyInUse(key: string): Promise<boolean> {
  const item = await prisma.item.findFirst({ where: { fileUrl: key }, select: { id: true } });
  return item !== null;
}

// Id of the user whose items are being read and written (the demo user until data is scoped by session).
export async function getCurrentItemOwnerId(): Promise<string> {
  const user = await prisma.user.findUniqueOrThrow({ where: { email: DEMO_USER_EMAIL }, select: { id: true } });
  return user.id;
}

// Whose records the plan limits count for display: the demo user while data is scoped to it, otherwise
// the signed-in user (e.g. in production, where the demo user isn't seeded), so pages don't break.
export async function getUsageOwnerId(signedInUserId: string): Promise<string> {
  const user = await prisma.user.findUnique({ where: { email: DEMO_USER_EMAIL }, select: { id: true } });
  return user?.id ?? signedInUserId;
}

// Tag links for an item owned by userId: existing tags are reused, missing ones created.
function tagLinks(userId: string, names: string[]) {
  return names.map((name) => ({
    tag: {
      connectOrCreate: {
        where: { userId_name: { userId, name } },
        create: { name, user: { connect: { id: userId } } },
      },
    },
  }));
}

// Join rows linking a new or edited item to collections (already checked to belong to its owner).
function collectionLinks(collectionIds: string[]) {
  return collectionIds.map((id) => ({ collection: { connect: { id } } }));
}

export interface UploadedFile {
  key: string;
  fileName: string;
  fileSize: number;
}

// Creates an item of a system type for the current user. Only the type's own fields are stored;
// `file` (already uploaded to R2) is stored for file and image items.
export async function createItem(data: CreateItemData, file?: UploadedFile): Promise<ItemDetail> {
  const [userId, itemType] = await Promise.all([
    getCurrentItemOwnerId(),
    prisma.itemType.findFirstOrThrow({
      where: { name: data.typeName, isSystem: true },
      select: { id: true, contentType: true },
    }),
  ]);
  const fields = editableItemFields(data.typeName);

  const item = await prisma.item.create({
    data: {
      title: data.title,
      description: data.description,
      contentType: itemType.contentType,
      content: fields.content ? data.content : null,
      language: fields.language ? data.language : null,
      url: fields.url ? data.url : null,
      ...(itemType.contentType === "FILE" &&
        file && { fileUrl: file.key, fileName: file.fileName, fileSize: file.fileSize }),
      user: { connect: { id: userId } },
      itemType: { connect: { id: itemType.id } },
      tags: { create: tagLinks(userId, data.tags) },
      collections: { create: collectionLinks(data.collectionIds) },
    },
    select: itemDetailSelect,
  });
  return toItemDetail(item);
}

// Updates one of the user's items and replaces its tags and collections; null if missing or not owned.
// Type-specific fields are only written when the item's type has them. Collection links that stay
// keep their `addedAt`.
export async function updateItem(id: string, data: UpdateItemData): Promise<ItemDetail | null> {
  const existing = await prisma.item.findFirst({
    where: { ...userScope, id },
    select: { userId: true, itemType: { select: { name: true } }, collections: { select: { collectionId: true } } },
  });
  if (!existing) return null;

  const { userId } = existing;
  const fields = editableItemFields(existing.itemType.name);
  const linked = new Set(existing.collections.map(({ collectionId }) => collectionId));
  const added = data.collectionIds.filter((collectionId) => !linked.has(collectionId));

  const item = await prisma.item.update({
    where: { id },
    data: {
      title: data.title,
      description: data.description,
      ...(fields.content && { content: data.content }),
      ...(fields.language && { language: data.language }),
      ...(fields.url && { url: data.url }),
      tags: { deleteMany: {}, create: tagLinks(userId, data.tags) },
      collections: {
        deleteMany: { collectionId: { notIn: data.collectionIds } },
        create: collectionLinks(added),
      },
    },
    select: itemDetailSelect,
  });
  return toItemDetail(item);
}

// Sets the favorite flag on one of the current user's items; whether a row was updated.
export async function setItemFavorite(id: string, isFavorite: boolean): Promise<boolean> {
  const { count } = await prisma.item.updateMany({ where: { ...userScope, id }, data: { isFavorite } });
  return count > 0;
}

// Sets the pinned flag on one of the current user's items; whether a row was updated.
export async function setItemPinned(id: string, isPinned: boolean): Promise<boolean> {
  const { count } = await prisma.item.updateMany({ where: { ...userScope, id }, data: { isPinned } });
  return count > 0;
}

// Deletes the item only if the current user owns it; collection and tag links cascade.
// Returns null when no matching item exists, otherwise the R2 key of its file (if any) to clean up.
export async function deleteItem(id: string): Promise<{ fileKey: string | null } | null> {
  const item = await prisma.item.findFirst({
    where: { ...userScope, id },
    select: { contentType: true, fileUrl: true },
  });
  if (!item) return null;

  const { count } = await prisma.item.deleteMany({ where: { ...userScope, id } });
  if (count === 0) return null;
  return { fileKey: item.contentType === "FILE" ? item.fileUrl : null };
}

export async function getItemStats(): Promise<ItemStats> {
  const [total, favorites] = await Promise.all([
    prisma.item.count({ where: userScope }),
    prisma.item.count({ where: { ...userScope, isFavorite: true } }),
  ]);
  return { total, favorites };
}

const PRO_TYPE_NAMES: ReadonlySet<string> = new Set(
  SYSTEM_ITEM_TYPES.filter((type) => type.proOnly).map((type) => type.name),
);

// System item types in their canonical order, with the user's item count for each.
export async function getSidebarItemTypes(): Promise<SidebarItemType[]> {
  const types = await prisma.itemType.findMany({
    where: { isSystem: true },
    select: {
      ...itemTypeSelect,
      _count: { select: { items: { where: userScope } } },
    },
  });

  return sortBySystemTypeOrder(types).map(({ _count, ...type }) => ({
    ...type,
    slug: itemTypeSlug(type.name),
    itemCount: _count.items,
    proOnly: PRO_TYPE_NAMES.has(type.name),
  }));
}
