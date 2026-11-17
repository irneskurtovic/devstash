"use client";

import { Check, Copy } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { fetchItemCopyText } from "@/lib/item-detail";
import { cn } from "@/lib/utils";

interface QuickCopyButtonProps {
  itemId: string;
  title: string;
  className?: string;
}

class NothingToCopyError extends Error {}

// Writes text that is still loading. A ClipboardItem with a pending blob keeps the click's user activation
// (Safari drops it across an await); otherwise fall back to writeText once the text arrives.
async function writeLoadingText(text: Promise<string>) {
  if (typeof ClipboardItem !== "undefined" && navigator.clipboard.write) {
    const blob = text.then((value) => new Blob([value], { type: "text/plain" }));
    await navigator.clipboard.write([new ClipboardItem({ "text/plain": blob })]);
  } else {
    await navigator.clipboard.writeText(await text);
  }
}

// Card copy button: loads the item and copies its content, link or file URL without opening the drawer.
// Sits above the card's ItemDrawerTrigger (z-20). Shown on hover/focus with a mouse, always on touch screens.
export function QuickCopyButton({ itemId, title, className }: QuickCopyButtonProps) {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!copied) return;
    const timeout = setTimeout(() => setCopied(false), 1500);
    return () => clearTimeout(timeout);
  }, [copied]);

  async function handleCopy() {
    const text = fetchItemCopyText(itemId, window.location.origin).then((value) => {
      if (!value) throw new NothingToCopyError();
      return value;
    });
    try {
      await writeLoadingText(text);
      setCopied(true);
      toast.success("Copied to clipboard");
    } catch {
      const reason = await text.then(
        () => null,
        (error: unknown) => error,
      );
      toast.error(reason instanceof NothingToCopyError ? "Nothing to copy" : "Could not copy to clipboard");
    }
  }

  return (
    <Button
      variant="ghost"
      size="icon-sm"
      onClick={handleCopy}
      aria-label={`Copy ${title}`}
      title="Copy"
      className={cn(
        "relative z-20 shrink-0 text-muted-foreground transition-opacity hover:text-foreground focus-visible:opacity-100 pointer-fine:opacity-0 pointer-fine:group-hover/card:opacity-100",
        className,
      )}
    >
      {copied ? <Check /> : <Copy />}
    </Button>
  );
}
