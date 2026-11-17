import { Pin, Star } from "lucide-react";

import { ItemDrawerTrigger } from "@/components/items/ItemDrawerTrigger";
import { QuickCopyButton } from "@/components/items/QuickCopyButton";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { formatItemDate } from "@/lib/items";
import { getItemTypeStyle } from "@/lib/item-type-styles";
import { cn } from "@/lib/utils";
import type { ItemSummary } from "@/types/item";

interface ItemCardProps {
  item: ItemSummary;
}

export function ItemCard({ item }: ItemCardProps) {
  const { type } = item;
  const { icon: Icon, textClass, borderClass, bgClass } = getItemTypeStyle(type.icon);

  return (
    <Card className={cn("relative isolate border-l-3 transition-colors hover:bg-muted/50", borderClass)}>
      <ItemDrawerTrigger item={item} />
      <CardContent className="flex gap-4">
        <div className={cn("flex size-10 shrink-0 items-center justify-center rounded-lg", bgClass)}>
          <Icon className={cn("size-5", textClass)} aria-label={type.name} />
        </div>
        <div className="min-w-0 flex-1 space-y-1.5">
          <div className="flex items-start justify-between gap-3">
            <h3 className="flex min-w-0 items-center gap-2 font-medium">
              <span className="truncate">{item.title}</span>
              {item.isPinned && <Pin className="size-3.5 shrink-0 text-muted-foreground" aria-label="Pinned" />}
              {item.isFavorite && (
                <Star className="size-3.5 shrink-0 fill-yellow-400 text-yellow-400" aria-label="Favorite" />
              )}
            </h3>
            <time dateTime={item.createdAt.toISOString()} className="shrink-0 text-xs text-muted-foreground">
              {formatItemDate(item.createdAt)}
            </time>
          </div>
          {item.description && <p className="line-clamp-1 text-sm text-muted-foreground">{item.description}</p>}
          {item.tags.length > 0 && (
            <div className="flex flex-wrap gap-1.5 pt-1 pr-8">
              {item.tags.map((tag) => (
                <Badge key={tag} variant="secondary">
                  {tag}
                </Badge>
              ))}
            </div>
          )}
        </div>
      </CardContent>
      <QuickCopyButton itemId={item.id} title={item.title} className="absolute right-2 bottom-2" />
    </Card>
  );
}
