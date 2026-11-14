export interface CollectionItemType {
  id: string;
  name: string;
  icon: string;
  color: string;
}

export interface CollectionSummary {
  id: string;
  name: string;
  description: string | null;
  isFavorite: boolean;
  itemCount: number;
  // Types of the items in the collection, most common first.
  types: CollectionItemType[];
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
