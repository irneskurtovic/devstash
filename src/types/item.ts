import type { ItemTypeSummary } from "@/types/item-type";

export interface ItemSummary {
  id: string;
  title: string;
  description: string | null;
  isFavorite: boolean;
  isPinned: boolean;
  createdAt: Date;
  lastUsedAt: Date | null;
  type: ItemTypeSummary;
  // Tag names, alphabetical.
  tags: string[];
  // Original name and size in bytes of a file/image item's upload; null for other types.
  fileName: string | null;
  fileSize: number | null;
}

export interface ItemStats {
  total: number;
  favorites: number;
}

export interface SidebarItemType extends ItemTypeSummary {
  // Route segment under /items, e.g. "snippets".
  slug: string;
  itemCount: number;
  proOnly: boolean;
}

export interface ItemCollectionRef {
  id: string;
  name: string;
}

// Full item data for the item drawer.
export interface ItemDetail extends ItemSummary {
  contentType: "TEXT" | "URL" | "FILE";
  content: string | null;
  language: string | null;
  url: string | null;
  // App URL that downloads the file (/api/items/<id>/download); the R2 key stays server-side.
  fileUrl: string | null;
  updatedAt: Date;
  collections: ItemCollectionRef[];
}

// ItemDetail as returned by GET /api/items/[id] (dates as ISO strings).
export type ItemDetailJson = Omit<ItemDetail, "createdAt" | "updatedAt" | "lastUsedAt"> & {
  createdAt: string;
  updatedAt: string;
  lastUsedAt: string | null;
};

// Result of the pin toggle server action.
export interface PinResult {
  success: boolean;
  data: { id: string; isPinned: boolean } | null;
  error: string | null;
}
