export interface ItemSummaryType {
  id: string;
  name: string;
  icon: string;
  color: string;
}

export interface ItemSummary {
  id: string;
  title: string;
  description: string | null;
  isFavorite: boolean;
  isPinned: boolean;
  createdAt: Date;
  lastUsedAt: Date | null;
  type: ItemSummaryType;
  // Tag names, alphabetical.
  tags: string[];
}

export interface ItemStats {
  total: number;
  favorites: number;
}

export interface SidebarItemType {
  id: string;
  name: string;
  icon: string;
  color: string;
  // Route segment under /items, e.g. "snippets".
  slug: string;
  itemCount: number;
  proOnly: boolean;
}
