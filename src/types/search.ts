import type { ItemSummary } from "@/types/item";

// An item as a command palette result. Keeps the full summary so selecting it can open the item drawer.
export interface SearchItem extends ItemSummary {
  // Short single-line excerpt of the content, link URL or file name.
  preview: string | null;
}

export interface SearchCollection {
  id: string;
  name: string;
  itemCount: number;
}

// Everything the command palette searches, loaded once with the app layout.
export interface SearchData {
  items: SearchItem[];
  collections: SearchCollection[];
}

export interface SearchResults {
  items: SearchItem[];
  collections: SearchCollection[];
}
