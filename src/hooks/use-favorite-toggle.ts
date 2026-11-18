"use client";

import { useOptimisticToggle } from "@/hooks/use-optimistic-toggle";
import type { FavoriteResult } from "@/types/favorites";

interface UseFavoriteToggleOptions {
  isFavorite: boolean;
  save: (isFavorite: boolean) => Promise<FavoriteResult>;
  onSaved?: (isFavorite: boolean) => void;
}

interface FavoriteToggle {
  isFavorite: boolean;
  pending: boolean;
  toggle: () => Promise<void>;
}

const MESSAGES = {
  on: "Added to favorites",
  off: "Removed from favorites",
  failed: "Couldn't update favorites. Please try again.",
};

// Optimistic favorite toggle for items and collections.
export function useFavoriteToggle({ isFavorite, save, onSaved }: UseFavoriteToggleOptions): FavoriteToggle {
  const { value, pending, toggle } = useOptimisticToggle({ value: isFavorite, save, onSaved, messages: MESSAGES });
  return { isFavorite: value, pending, toggle };
}
