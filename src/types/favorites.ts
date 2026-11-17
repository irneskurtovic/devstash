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
