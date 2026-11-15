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
