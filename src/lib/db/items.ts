import "server-only";

import type { Prisma } from "@/generated/prisma/client";
import { SYSTEM_ITEM_TYPES, editableItemFields, itemTypeSlug } from "@/lib/constants/item-types";
import { prisma } from "@/lib/prisma";
import { DEMO_USER_EMAIL, userScope } from "@/lib/db/current-user";
import { itemTypeSelect } from "@/lib/db/item-types";
import type { CreateItemData, UpdateItemData } from "@/lib/validations/items";
import type { ItemDetail, ItemStats, ItemSummary, SidebarItemType } from "@/types/item";

const itemSummarySelect = {
  id: true,
  title: true,
  description: true,
  isFavorite: true,
  isPinned: true,
  createdAt: true,
  lastUsedAt: true,
  itemType: { select: itemTypeSelect },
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

// All of the user's items of one system type, most recently used first.
export async function getItemsByType(typeName: string): Promise<ItemSummary[]> {
  const items = await prisma.item.findMany({
    where: { ...userScope, itemType: { name: typeName, isSystem: true } },
    select: itemSummarySelect,
    orderBy: recencyOrder,
  });
  return items.map(toItemSummary);
}

const itemDetailSelect = {
  ...itemSummarySelect,
  contentType: true,
  content: true,
  language: true,
  url: true,
  fileUrl: true,
  fileName: true,
  updatedAt: true,
  collections: {
    select: { collection: { select: { id: true, name: true } } },
    orderBy: { collection: { name: "asc" } },
  },
} satisfies Prisma.ItemSelect;

type ItemDetailRow = Prisma.ItemGetPayload<{ select: typeof itemDetailSelect }>;

function toItemDetail({ itemType, tags, collections, ...item }: ItemDetailRow): ItemDetail {
  return {
    ...item,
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

// Creates an item of a system type for the current user. Only the type's own fields are stored.
export async function createItem(data: CreateItemData): Promise<ItemDetail> {
  const [user, itemType] = await Promise.all([
    prisma.user.findUniqueOrThrow({ where: { email: DEMO_USER_EMAIL }, select: { id: true } }),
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
      user: { connect: { id: user.id } },
      itemType: { connect: { id: itemType.id } },
      tags: { create: tagLinks(user.id, data.tags) },
    },
    select: itemDetailSelect,
  });
  return toItemDetail(item);
}

// Updates one of the user's items and replaces its tags; null if missing or not owned.
// Type-specific fields are only written when the item's type has them.
export async function updateItem(id: string, data: UpdateItemData): Promise<ItemDetail | null> {
  const existing = await prisma.item.findFirst({
    where: { ...userScope, id },
    select: { userId: true, itemType: { select: { name: true } } },
  });
  if (!existing) return null;

  const { userId } = existing;
  const fields = editableItemFields(existing.itemType.name);

  const item = await prisma.item.update({
    where: { id },
    data: {
      title: data.title,
      description: data.description,
      ...(fields.content && { content: data.content }),
      ...(fields.language && { language: data.language }),
      ...(fields.url && { url: data.url }),
      tags: { deleteMany: {}, create: tagLinks(userId, data.tags) },
    },
    select: itemDetailSelect,
  });
  return toItemDetail(item);
}

// Deletes the item only if the current user owns it; collection and tag links cascade.
// Returns false when no matching item exists.
export async function deleteItem(id: string): Promise<boolean> {
  const { count } = await prisma.item.deleteMany({ where: { ...userScope, id } });
  return count > 0;
}

export async function getItemStats(): Promise<ItemStats> {
  const [total, favorites] = await Promise.all([
    prisma.item.count({ where: userScope }),
    prisma.item.count({ where: { ...userScope, isFavorite: true } }),
  ]);
  return { total, favorites };
}

const SYSTEM_TYPE_ORDER: readonly string[] = SYSTEM_ITEM_TYPES.map((type) => type.name);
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

  return types
    .sort((a, b) => SYSTEM_TYPE_ORDER.indexOf(a.name) - SYSTEM_TYPE_ORDER.indexOf(b.name))
    .map(({ _count, ...type }) => ({
      ...type,
      slug: itemTypeSlug(type.name),
      itemCount: _count.items,
      proOnly: PRO_TYPE_NAMES.has(type.name),
    }));
}
