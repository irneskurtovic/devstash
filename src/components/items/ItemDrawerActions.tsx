"use client";

import { Copy, Download, Pencil, Pin, Star } from "lucide-react";
import { toast } from "sonner";

import { DeleteItemDialog } from "@/components/items/DeleteItemDialog";
import { Button } from "@/components/ui/button";
import { getItemCopyText } from "@/lib/item-detail";
import { cn } from "@/lib/utils";
import type { ItemDetail, ItemSummary } from "@/types/item";

interface ItemDrawerActionsProps {
  summary: ItemSummary;
  detail: ItemDetail | null;
  onEdit: () => void;
  onDeleted: () => void;
}

// Favorite and Pin only display state for now.
export function ItemDrawerActions({ summary, detail, onEdit, onDeleted }: ItemDrawerActionsProps) {
  const copyText = detail ? getItemCopyText(detail) : null;
  const downloadUrl = detail?.contentType === "FILE" ? detail.fileUrl : null;

  async function handleCopy() {
    if (!copyText) return;
    try {
      // File items copy their download link, which is a path on this site.
      await navigator.clipboard.writeText(new URL(copyText, window.location.origin).href);
      toast.success("Copied to clipboard");
    } catch {
      toast.error("Could not copy to clipboard");
    }
  }

  return (
    <div className="flex items-center gap-1 border-b px-4 pb-4">
      <Button
        variant="ghost"
        size="sm"
        aria-pressed={summary.isFavorite}
        className={cn(summary.isFavorite && "text-yellow-400 hover:text-yellow-400")}
      >
        <Star className={cn(summary.isFavorite && "fill-yellow-400")} />
        Favorite
      </Button>
      <Button variant="ghost" size="sm" aria-pressed={summary.isPinned}>
        <Pin className={cn(summary.isPinned && "fill-current")} />
        Pin
      </Button>
      <Button variant="ghost" size="sm" onClick={handleCopy} disabled={!copyText}>
        <Copy />
        Copy
      </Button>
      {downloadUrl && (
        <Button variant="ghost" size="sm" render={<a href={downloadUrl} download={detail?.fileName ?? true} />} nativeButton={false}>
          <Download />
          Download
        </Button>
      )}
      <div className="ml-auto flex items-center gap-1">
        <Button variant="ghost" size="sm" onClick={onEdit} disabled={!detail}>
          <Pencil />
          Edit
        </Button>
        <DeleteItemDialog itemId={summary.id} title={summary.title} onDeleted={onDeleted} />
      </div>
    </div>
  );
}
