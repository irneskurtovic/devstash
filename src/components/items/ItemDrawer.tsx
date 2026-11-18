"use client";

import { useState } from "react";
import { Tag } from "lucide-react";

import { ItemDrawerActions } from "@/components/items/ItemDrawerActions";
import { ItemDrawerContent } from "@/components/items/ItemDrawerContent";
import { ItemDrawerMeta } from "@/components/items/ItemDrawerMeta";
import { ItemDrawerSection } from "@/components/items/ItemDrawerSection";
import { ItemEditForm } from "@/components/items/ItemEditForm";
import { Badge } from "@/components/ui/badge";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { itemTypeLabel } from "@/lib/constants/item-types";
import { getItemTypeStyle } from "@/lib/item-type-styles";
import { cn } from "@/lib/utils";
import type { ItemDetail, ItemSummary } from "@/types/item";

interface ItemDrawerProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  // Changes every time an item is opened, so edit mode resets.
  openKey: number;
  summary: ItemSummary | null;
  detail: ItemDetail | null;
  error: string | null;
  onItemUpdated: (item: ItemDetail) => void;
  onItemDeleted: () => void;
  onFavoriteChange: (isFavorite: boolean) => void;
  onPinChange: (isPinned: boolean) => void;
}

interface PanelProps {
  summary: ItemSummary;
  detail: ItemDetail | null;
  error: string | null;
  onItemUpdated: (item: ItemDetail) => void;
  onItemDeleted: () => void;
  onFavoriteChange: (isFavorite: boolean) => void;
  onPinChange: (isPinned: boolean) => void;
}

function DrawerHeader({ summary, detail }: { summary: ItemSummary; detail: ItemDetail | null }) {
  const { icon: Icon, textClass, bgClass } = getItemTypeStyle(summary.type.icon);

  return (
    <SheetHeader className="flex-row items-start gap-3 pr-12 pointer-coarse:pr-14">
      <div className={cn("flex size-10 shrink-0 items-center justify-center rounded-lg", bgClass)}>
        <Icon className={cn("size-5", textClass)} aria-hidden />
      </div>
      <div className="min-w-0 space-y-1.5">
        <SheetTitle className="text-lg font-semibold break-words">{summary.title}</SheetTitle>
        <SheetDescription render={<div />} className="flex flex-wrap gap-1.5">
          <Badge variant="secondary">{itemTypeLabel(summary.type.name)}</Badge>
          {detail?.language && <Badge variant="outline">{detail.language}</Badge>}
        </SheetDescription>
      </div>
    </SheetHeader>
  );
}

function DrawerBody({ summary, detail, error }: Pick<PanelProps, "summary" | "detail" | "error">) {
  return (
    <div className="flex-1 space-y-6 overflow-y-auto px-4 pb-6">
      {summary.description && (
        <ItemDrawerSection title="Description">
          <p>{summary.description}</p>
        </ItemDrawerSection>
      )}

      <ItemDrawerContent detail={detail} error={error} />

      {summary.tags.length > 0 && (
        <ItemDrawerSection title="Tags" icon={<Tag className="size-4" />}>
          <div className="flex flex-wrap gap-1.5">
            {summary.tags.map((tag) => (
              <Badge key={tag} variant="secondary">
                {tag}
              </Badge>
            ))}
          </div>
        </ItemDrawerSection>
      )}

      <ItemDrawerMeta createdAt={summary.createdAt} detail={detail} error={error} />
    </div>
  );
}

function ItemDrawerPanel({
  summary,
  detail,
  error,
  onItemUpdated,
  onItemDeleted,
  onFavoriteChange,
  onPinChange,
}: PanelProps) {
  const [editing, setEditing] = useState(false);

  function handleSaved(item: ItemDetail) {
    onItemUpdated(item);
    setEditing(false);
  }

  return (
    <>
      <DrawerHeader summary={summary} detail={detail} />
      {editing && detail ? (
        <ItemEditForm item={detail} onCancel={() => setEditing(false)} onSaved={handleSaved} />
      ) : (
        <>
          <ItemDrawerActions
            summary={summary}
            detail={detail}
            onEdit={() => setEditing(true)}
            onDeleted={onItemDeleted}
            onFavoriteChange={onFavoriteChange}
            onPinChange={onPinChange}
          />
          <DrawerBody summary={summary} detail={detail} error={error} />
        </>
      )}
    </>
  );
}

export function ItemDrawer({ open, onOpenChange, openKey, summary, ...panelProps }: ItemDrawerProps) {
  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="right" className="data-[side=right]:w-full data-[side=right]:sm:max-w-xl">
        {summary && <ItemDrawerPanel key={openKey} summary={summary} {...panelProps} />}
      </SheetContent>
    </Sheet>
  );
}
