"use client";

import { useItemDrawer } from "@/components/items/ItemDrawerProvider";
import { cn } from "@/lib/utils";
import type { ItemSummary } from "@/types/item";

interface ItemDrawerTriggerProps {
  item: ItemSummary;
  className?: string;
}

// Invisible button stretched over a card (the card must be `relative isolate`) that opens the item drawer.
// z-10 keeps it above transformed card content; the inset ring isn't clipped by the card's overflow-hidden.
// Controls that must stay clickable on the card sit above it with z-20.
export function ItemDrawerTrigger({ item, className }: ItemDrawerTriggerProps) {
  const { openItem } = useItemDrawer();

  return (
    <button
      type="button"
      onClick={() => openItem(item)}
      aria-label={`Open ${item.title}`}
      className={cn(
        "absolute inset-0 z-10 cursor-pointer rounded-xl outline-none focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:ring-inset",
        className,
      )}
    />
  );
}
