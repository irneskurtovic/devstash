"use client";

import { useId, useMemo, useState } from "react";

import { FavoriteCollectionRow } from "@/components/favorites/FavoriteCollectionRow";
import { FavoriteItemRow } from "@/components/favorites/FavoriteItemRow";
import { FavoritesSection } from "@/components/favorites/FavoritesSection";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  DEFAULT_FAVORITES_SORT,
  FAVORITES_SORT_OPTIONS,
  isFavoritesSort,
  sortFavoriteCollections,
  sortFavoriteItems,
  type FavoritesSort,
} from "@/lib/favorites-sort";
import type { FavoriteCollection, FavoriteItem } from "@/types/favorites";

interface FavoritesListProps {
  items: FavoriteItem[];
  collections: FavoriteCollection[];
}

// Favorite items and collections, sorted in the browser by one shared control.
export function FavoritesList({ items, collections }: FavoritesListProps) {
  const [sort, setSort] = useState<FavoritesSort>(DEFAULT_FAVORITES_SORT);
  const labelId = useId();

  const sortedItems = useMemo(() => sortFavoriteItems(items, sort), [items, sort]);
  const sortedCollections = useMemo(() => sortFavoriteCollections(collections, sort), [collections, sort]);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-end gap-2 font-mono text-xs">
        <span id={labelId} className="tracking-wider text-muted-foreground uppercase">
          Sort by
        </span>
        <Select
          items={FAVORITES_SORT_OPTIONS}
          value={sort}
          onValueChange={(next) => isFavoritesSort(next) && setSort(next)}
        >
          <SelectTrigger size="sm" className="w-28 font-mono text-xs" aria-labelledby={labelId}>
            <SelectValue />
          </SelectTrigger>
          <SelectContent side="bottom" sideOffset={4} alignItemWithTrigger={false}>
            {FAVORITES_SORT_OPTIONS.map((option) => (
              <SelectItem key={option.value} value={option.value} className="font-mono text-xs">
                {option.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-8">
        <FavoritesSection title="Items" count={sortedItems.length} emptyText="No favorite items.">
          {sortedItems.map((item) => (
            <FavoriteItemRow key={item.id} item={item} />
          ))}
        </FavoritesSection>
        <FavoritesSection title="Collections" count={sortedCollections.length} emptyText="No favorite collections.">
          {sortedCollections.map((collection) => (
            <FavoriteCollectionRow key={collection.id} collection={collection} />
          ))}
        </FavoritesSection>
      </div>
    </div>
  );
}
