"use client";

import { Copy, Download, Pencil, Pin, Star } from "lucide-react";

import { setItemFavorite, toggleItemPin } from "@/actions/items";
import { DeleteItemDialog } from "@/components/items/DeleteItemDialog";
import { Button } from "@/components/ui/button";
import { useWorkspace } from "@/components/workspace/WorkspaceProvider";
import { useFavoriteToggle } from "@/hooks/use-favorite-toggle";
import { useOptimisticToggle } from "@/hooks/use-optimistic-toggle";
import { copyToClipboard } from "@/lib/clipboard";
import { getItemCopyText } from "@/lib/item-detail";
import { cn } from "@/lib/utils";
import type { ItemDetail, ItemSummary } from "@/types/item";

interface ItemDrawerActionsProps {
  summary: ItemSummary;
  detail: ItemDetail | null;
  onEdit: () => void;
  onDeleted: () => void;
  onFavoriteChange: (isFavorite: boolean) => void;
  onPinChange: (isPinned: boolean) => void;
}

// At least 44px tall on touch screens; compact with a mouse.
const TOUCH_TARGET = "pointer-coarse:h-11";

const PIN_MESSAGES = {
  on: "Item pinned",
  off: "Item unpinned",
  failed: "Couldn't update the pin. Please try again.",
};

export function ItemDrawerActions({
  summary,
  detail,
  onEdit,
  onDeleted,
  onFavoriteChange,
  onPinChange,
}: ItemDrawerActionsProps) {
  const favorite = useFavoriteToggle({
    isFavorite: summary.isFavorite,
    save: (isFavorite) => setItemFavorite(summary.id, isFavorite),
    onSaved: onFavoriteChange,
  });
  const pin = useOptimisticToggle({
    value: summary.isPinned,
    save: (isPinned) => toggleItemPin(summary.id, isPinned),
    onSaved: onPinChange,
    messages: PIN_MESSAGES,
  });
  const { readOnly } = useWorkspace();
  const copyText = detail ? getItemCopyText(detail) : null;
  const downloadUrl = detail?.contentType === "FILE" ? detail.fileUrl : null;

  function handleCopy() {
    if (!detail || !copyText) return;
    void copyToClipboard(getItemCopyText(detail, window.location.origin) ?? copyText);
  }

  return (
    <div className="flex items-center gap-1 border-b px-4 pb-4">
      {/* The read-only demo keeps only Copy and Download. */}
      {!readOnly && (
        <>
          <Button
            variant="ghost"
            size="sm"
            aria-pressed={favorite.isFavorite}
            onClick={favorite.toggle}
            disabled={favorite.pending}
            className={cn(TOUCH_TARGET, favorite.isFavorite && "text-yellow-400 hover:text-yellow-400")}
          >
            <Star className={cn(favorite.isFavorite && "fill-yellow-400")} />
            Favorite
          </Button>
          <Button variant="ghost" size="sm" className={TOUCH_TARGET} aria-pressed={pin.value} onClick={pin.toggle} disabled={pin.pending}>
            <Pin className={cn(pin.value && "fill-current")} />
            Pin
          </Button>
        </>
      )}
      <Button variant="ghost" size="sm" className={TOUCH_TARGET} onClick={handleCopy} disabled={!copyText}>
        <Copy />
        Copy
      </Button>
      {downloadUrl && (
        <Button variant="ghost" size="sm" className={TOUCH_TARGET} render={<a href={downloadUrl} download={detail?.fileName ?? true} />} nativeButton={false}>
          <Download />
          Download
        </Button>
      )}
      {!readOnly && (
        <div className="ml-auto flex items-center gap-1">
          <Button variant="ghost" size="sm" className={TOUCH_TARGET} onClick={onEdit} disabled={!detail}>
            <Pencil />
            Edit
          </Button>
          <DeleteItemDialog itemId={summary.id} title={summary.title} onDeleted={onDeleted} />
        </div>
      )}
    </div>
  );
}
