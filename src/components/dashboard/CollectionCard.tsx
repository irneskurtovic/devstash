import Link from "next/link";
import { Star } from "lucide-react";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { getItemTypeStyle } from "@/lib/item-type-styles";
import { cn } from "@/lib/utils";
import type { CollectionSummary } from "@/types/collection";

interface CollectionCardProps {
  // `types` is most common first; the first one sets the accent color.
  collection: CollectionSummary;
}

export function CollectionCard({ collection }: CollectionCardProps) {
  const { types } = collection;
  const accent = getItemTypeStyle(types[0]?.icon);

  return (
    <Link href={`/collections/${collection.id}`} className="group rounded-xl focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none">
      <Card className={cn("h-full border-l-3 transition-colors group-hover:bg-muted/50", accent.borderClass)}>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <span className="truncate">{collection.name}</span>
            {collection.isFavorite && (
              <Star className="size-4 shrink-0 fill-yellow-400 text-yellow-400" aria-label="Favorite" />
            )}
          </CardTitle>
          <CardDescription>
            {collection.itemCount} {collection.itemCount === 1 ? "item" : "items"}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          {collection.description && (
            <p className="line-clamp-2 text-sm text-muted-foreground">{collection.description}</p>
          )}
          <div className="flex gap-2">
            {types.map((type) => {
              const { icon: Icon, textClass } = getItemTypeStyle(type.icon);
              return <Icon key={type.id} className={cn("size-4", textClass)} aria-label={type.name} />;
            })}
          </div>
        </CardContent>
      </Card>
    </Link>
  );
}
