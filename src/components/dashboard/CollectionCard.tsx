import Link from "next/link";
import { Star } from "lucide-react";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { getItemTypeStyle } from "@/lib/item-type-styles";
import type { MockCollection, MockItemType } from "@/lib/mock-data";
import { cn } from "@/lib/utils";

interface CollectionCardProps {
  collection: MockCollection;
  // Types in the collection, most common first; the first one sets the accent color.
  types: MockItemType[];
}

export function CollectionCard({ collection, types }: CollectionCardProps) {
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
          <CardDescription>{collection.itemCount} items</CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          <p className="line-clamp-2 text-sm text-muted-foreground">{collection.description}</p>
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
