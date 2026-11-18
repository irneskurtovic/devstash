import { SYSTEM_ITEM_TYPES } from "@/lib/constants/item-types";
import type { FavoriteCollection, FavoriteItem } from "@/types/favorites";

export const FAVORITES_SORTS = ["date", "name", "type"] as const;
export type FavoritesSort = (typeof FAVORITES_SORTS)[number];

export const DEFAULT_FAVORITES_SORT: FavoritesSort = "date";

export const FAVORITES_SORT_OPTIONS: { value: FavoritesSort; label: string }[] = [
  { value: "date", label: "Date" },
  { value: "name", label: "Name" },
  { value: "type", label: "Type" },
];

export function isFavoritesSort(value: unknown): value is FavoritesSort {
  return typeof value === "string" && (FAVORITES_SORTS as readonly string[]).includes(value);
}

const TYPE_ORDER: readonly string[] = SYSTEM_ITEM_TYPES.map((type) => type.name);

// Position in the sidebar's type order; unknown (custom) types after system ones, empty collections last.
function typeRank(typeName: string | undefined): number {
  if (typeName === undefined) return TYPE_ORDER.length + 1;
  const index = TYPE_ORDER.indexOf(typeName);
  return index === -1 ? TYPE_ORDER.length : index;
}

const compareNames = (a: string, b: string) => a.localeCompare(b, undefined, { sensitivity: "base" });

// Ties fall back to name, then id, so the order is always the same for the same data.
function compareBy<T extends { id: string; favoritedAt: Date }>(
  sort: FavoritesSort,
  name: (record: T) => string,
  typeName: (record: T) => string | undefined,
) {
  return (a: T, b: T): number => {
    if (sort === "date") {
      const byDate = b.favoritedAt.getTime() - a.favoritedAt.getTime();
      if (byDate !== 0) return byDate;
    } else if (sort === "type") {
      const byType = typeRank(typeName(a)) - typeRank(typeName(b));
      if (byType !== 0) return byType;
    }
    return compareNames(name(a), name(b)) || (a.id < b.id ? -1 : a.id > b.id ? 1 : 0);
  };
}

// Items by date favorited (newest first), title (A–Z) or type (sidebar order, then title).
export function sortFavoriteItems(items: readonly FavoriteItem[], sort: FavoritesSort): FavoriteItem[] {
  return [...items].sort(
    compareBy<FavoriteItem>(
      sort,
      (item) => item.title,
      (item) => item.type.name,
    ),
  );
}

// Collections by date favorited, name, or their most common item type (empty collections last).
export function sortFavoriteCollections(
  collections: readonly FavoriteCollection[],
  sort: FavoritesSort,
): FavoriteCollection[] {
  return [...collections].sort(
    compareBy<FavoriteCollection>(
      sort,
      (collection) => collection.name,
      (collection) => collection.types[0]?.name,
    ),
  );
}
