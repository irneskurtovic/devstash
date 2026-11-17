import { Pin, Star } from "lucide-react";

import { ItemDrawerTrigger } from "@/components/items/ItemDrawerTrigger";
import { QuickCopyButton } from "@/components/items/QuickCopyButton";
import { Card, CardContent } from "@/components/ui/card";
import { itemFileUrl } from "@/lib/db/items";
import { formatItemDate } from "@/lib/items";
import type { ItemSummary } from "@/types/item";

interface ImageCardProps {
  item: ItemSummary;
}

// Gallery card for image items: a 16:9 thumbnail with the title underneath.
export function ImageCard({ item }: ImageCardProps) {
  return (
    <Card className="relative isolate gap-3 pt-0 transition-colors hover:bg-muted/50">
      <ItemDrawerTrigger item={item} />
      <div className="aspect-video overflow-hidden border-b bg-muted/30">
        {/* eslint-disable-next-line @next/next/no-img-element -- served by the authenticated download route */}
        <img
          src={`${itemFileUrl(item.id)}?inline=1`}
          alt={item.title}
          loading="lazy"
          decoding="async"
          className="size-full object-cover transition-transform duration-300 group-hover/card:scale-105 group-has-focus-visible/card:scale-105"
        />
      </div>
      <CardContent className="flex items-center justify-between gap-3">
        <h3 className="flex min-w-0 items-center gap-2 font-medium">
          <span className="truncate">{item.title}</span>
          {item.isPinned && <Pin className="size-3.5 shrink-0 text-muted-foreground" aria-label="Pinned" />}
          {item.isFavorite && <Star className="size-3.5 shrink-0 fill-yellow-400 text-yellow-400" aria-label="Favorite" />}
        </h3>
        <div className="-my-1 flex shrink-0 items-center gap-1">
          <time dateTime={item.createdAt.toISOString()} className="text-xs text-muted-foreground">
            {formatItemDate(item.createdAt)}
          </time>
          <QuickCopyButton itemId={item.id} title={item.title} className="-mr-1.5" />
        </div>
      </CardContent>
    </Card>
  );
}
