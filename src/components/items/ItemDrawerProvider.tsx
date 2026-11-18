"use client";

import { createContext, useCallback, useContext, useMemo, useRef, useState } from "react";

import { ItemDrawer } from "@/components/items/ItemDrawer";
import { fetchItemDetail } from "@/lib/item-detail";
import type { ItemDetail, ItemSummary } from "@/types/item";

interface ItemDrawerContextValue {
  openItem: (item: ItemSummary) => void;
}

const ItemDrawerContext = createContext<ItemDrawerContextValue | null>(null);

export function useItemDrawer(): ItemDrawerContextValue {
  const context = useContext(ItemDrawerContext);
  if (!context) throw new Error("useItemDrawer must be used within ItemDrawerProvider");
  return context;
}

// Holds the item drawer for the app pages. Cards pass their summary so the drawer
// opens instantly; the full item is fetched in the background.
export function ItemDrawerProvider({ children }: { children: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  const [summary, setSummary] = useState<ItemSummary | null>(null);
  const [detail, setDetail] = useState<ItemDetail | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [openKey, setOpenKey] = useState(0);
  const requestRef = useRef<AbortController | null>(null);

  const openItem = useCallback((item: ItemSummary) => {
    requestRef.current?.abort();
    const controller = new AbortController();
    requestRef.current = controller;

    setSummary(item);
    setDetail(null);
    setError(null);
    setOpenKey((key) => key + 1);
    setOpen(true);

    fetchItemDetail(item.id, controller.signal)
      .then(setDetail)
      .catch((err: unknown) => {
        if (controller.signal.aborted) return;
        setError(err instanceof Error ? err.message : "Could not load this item.");
      });
  }, []);

  const handleOpenChange = useCallback((nextOpen: boolean) => {
    setOpen(nextOpen);
    if (!nextOpen) requestRef.current?.abort();
  }, []);

  // Saved edits replace both the card data and the full detail shown in the drawer.
  const handleItemUpdated = useCallback((item: ItemDetail) => {
    setSummary(item);
    setDetail(item);
  }, []);

  // Favorite / pin toggles patch both the card data and the full detail shown in the drawer.
  const patchItem = useCallback((patch: Partial<Pick<ItemSummary, "isFavorite" | "isPinned">>) => {
    setSummary((current) => (current ? { ...current, ...patch } : current));
    setDetail((current) => (current ? { ...current, ...patch } : current));
  }, []);
  const handleFavoriteChange = useCallback((isFavorite: boolean) => patchItem({ isFavorite }), [patchItem]);
  const handlePinChange = useCallback((isPinned: boolean) => patchItem({ isPinned }), [patchItem]);

  const handleItemDeleted = useCallback(() => {
    handleOpenChange(false);
  }, [handleOpenChange]);

  const value = useMemo(() => ({ openItem }), [openItem]);

  return (
    <ItemDrawerContext.Provider value={value}>
      {children}
      <ItemDrawer
        open={open}
        onOpenChange={handleOpenChange}
        openKey={openKey}
        summary={summary}
        detail={detail}
        error={error}
        onItemUpdated={handleItemUpdated}
        onItemDeleted={handleItemDeleted}
        onFavoriteChange={handleFavoriteChange}
        onPinChange={handlePinChange}
      />
    </ItemDrawerContext.Provider>
  );
}
