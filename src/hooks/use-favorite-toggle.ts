"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

import type { FavoriteResult } from "@/types/favorites";

interface UseFavoriteToggleOptions {
  // The saved state from the server (props); the optimistic value wins until it catches up.
  isFavorite: boolean;
  save: (isFavorite: boolean) => Promise<FavoriteResult>;
  onSaved?: (isFavorite: boolean) => void;
}

interface FavoriteToggle {
  isFavorite: boolean;
  pending: boolean;
  toggle: () => Promise<void>;
}

const FAILED = "Couldn't update favorites. Please try again.";

// Optimistic favorite toggle: flips immediately, reverts with an error toast on failure,
// and refreshes server data on success.
export function useFavoriteToggle({ isFavorite, save, onSaved }: UseFavoriteToggleOptions): FavoriteToggle {
  const router = useRouter();
  const [optimistic, setOptimistic] = useState<boolean | null>(null);
  const [pending, setPending] = useState(false);
  const [savedValue, setSavedValue] = useState(isFavorite);

  // New server state (e.g. after router.refresh) replaces the optimistic value.
  if (savedValue !== isFavorite) {
    setSavedValue(isFavorite);
    setOptimistic(null);
  }

  const value = optimistic ?? isFavorite;

  async function toggle() {
    if (pending) return;
    const next = !value;
    setOptimistic(next);
    setPending(true);

    let result: FavoriteResult;
    try {
      result = await save(next);
    } catch {
      result = { success: false, data: null, error: FAILED };
    }
    setPending(false);

    if (!result.success) {
      setOptimistic(null);
      toast.error(result.error ?? FAILED);
      return;
    }

    toast.success(next ? "Added to favorites" : "Removed from favorites");
    onSaved?.(next);
    router.refresh();
  }

  return { isFavorite: value, pending, toggle };
}
