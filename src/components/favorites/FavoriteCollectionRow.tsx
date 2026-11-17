import Link from "next/link";
import { Folder } from "lucide-react";

import { FavoriteDate } from "@/components/favorites/FavoriteDate";
import { FAVORITE_ROW_CLASS } from "@/components/favorites/FavoritesSection";
import { Badge } from "@/components/ui/badge";
import { getItemTypeStyle } from "@/lib/item-type-styles";
import { cn } from "@/lib/utils";
import type { FavoriteCollection } from "@/types/favorites";

// One favorite collection; the whole row links to the collection page. Its icon and color come from
// the collection's most common item type (a folder for empty collections).
export function FavoriteCollectionRow({ collection }: { collection: FavoriteCollection }) {
  const mainType = collection.types[0];
  const { icon: Icon, textClass } = mainType
    ? getItemTypeStyle(mainType.icon)
    : { icon: Folder, textClass: "text-muted-foreground" };
  const { itemCount } = collection;

  return (
    <li className={FAVORITE_ROW_CLASS}>
      <Link
        href={`/collections/${collection.id}`}
        aria-label={`Open ${collection.name}`}
        className="absolute inset-0 z-10 outline-none focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:ring-inset"
      />
      <Icon className={cn("size-4", textClass)} aria-hidden />
      <span className="truncate" title={collection.name}>
        {collection.name}
      </span>
      <Badge variant="outline" className="h-5 bg-muted/50 font-mono text-[11px] text-muted-foreground">
        {itemCount} {itemCount === 1 ? "item" : "items"}
      </Badge>
      <FavoriteDate date={collection.favoritedAt} />
    </li>
  );
}
