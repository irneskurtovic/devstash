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
  const requestRef = useRef<AbortController | null>(null);

  const openItem = useCallback((item: ItemSummary) => {
    requestRef.current?.abort();
    const controller = new AbortController();
    requestRef.current = controller;

    setSummary(item);
    setDetail(null);
    setError(null);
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

  const value = useMemo(() => ({ openItem }), [openItem]);

  return (
    <ItemDrawerContext.Provider value={value}>
      {children}
      <ItemDrawer open={open} onOpenChange={handleOpenChange} summary={summary} detail={detail} error={error} />
    </ItemDrawerContext.Provider>
  );
}
