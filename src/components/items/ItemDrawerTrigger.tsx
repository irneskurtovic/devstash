"use client";

import { useItemDrawer } from "@/components/items/ItemDrawerProvider";
import type { ItemSummary } from "@/types/item";

// Invisible button stretched over a card (the card must be `relative`) that opens the item drawer.
export function ItemDrawerTrigger({ item }: { item: ItemSummary }) {
  const { openItem } = useItemDrawer();

  return (
    <button
      type="button"
      onClick={() => openItem(item)}
      aria-label={`Open ${item.title}`}
      className="absolute inset-0 cursor-pointer rounded-xl outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
    />
  );
}
