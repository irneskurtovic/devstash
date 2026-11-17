import type { ItemCollectionRef, ItemSummary } from "@/types/item";
import type { ItemTypeSummary } from "@/types/item-type";

export interface CollectionSummary {
  id: string;
  name: string;
  description: string | null;
  isFavorite: boolean;
  itemCount: number;
  // Types of the items in the collection, most common first.
  types: ItemTypeSummary[];
}

export interface CollectionStats {
  total: number;
  favorites: number;
}

export interface SidebarCollections {
  favorites: CollectionSummary[];
  // Most recently used non-favorite collections.
  recent: CollectionSummary[];
}

// A single collection's page: its header fields and items.
export interface CollectionWithItems {
  id: string;
  name: string;
  description: string | null;
  isFavorite: boolean;
  items: ItemSummary[];
}

// A collection as a choice in the item form's collection picker.
export type CollectionOption = ItemCollectionRef;

// A collection's editable fields, returned after an update.
export interface CollectionMeta {
  id: string;
  name: string;
  description: string | null;
}
