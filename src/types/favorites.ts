import type { CollectionSummary } from "@/types/collection";
import type { ItemSummary } from "@/types/item";

// A favorite item; `favoritedAt` is its `updatedAt` (there is no dedicated favorited-at field).
export interface FavoriteItem extends ItemSummary {
  favoritedAt: Date;
}

// A favorite collection; `favoritedAt` is its `updatedAt`.
export interface FavoriteCollection extends CollectionSummary {
  favoritedAt: Date;
}

// Result of the favorite toggle server actions.
export interface FavoriteResult {
  success: boolean;
  data: { id: string; isFavorite: boolean } | null;
  error: string | null;
}
