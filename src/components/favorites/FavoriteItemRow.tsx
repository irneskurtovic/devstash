import { FavoriteDate } from "@/components/favorites/FavoriteDate";
import { FAVORITE_ROW_CLASS } from "@/components/favorites/FavoritesSection";
import { ItemDrawerTrigger } from "@/components/items/ItemDrawerTrigger";
import { Badge } from "@/components/ui/badge";
import { getItemTypeStyle } from "@/lib/item-type-styles";
import { cn } from "@/lib/utils";
import type { FavoriteItem } from "@/types/favorites";

// One favorite item; the whole row opens the item drawer.
export function FavoriteItemRow({ item }: { item: FavoriteItem }) {
  const { icon: Icon, textClass, bgClass } = getItemTypeStyle(item.type.icon);

  return (
    <li className={FAVORITE_ROW_CLASS}>
      <ItemDrawerTrigger item={item} className="rounded-none" />
      <Icon className={cn("size-4", textClass)} aria-hidden />
      <span className="truncate" title={item.title}>
        {item.title}
      </span>
      <Badge variant="outline" className={cn("h-5 border-transparent font-mono text-[11px]", bgClass, textClass)}>
        {item.type.name}
      </Badge>
      <FavoriteDate date={item.favoritedAt} />
    </li>
  );
}
