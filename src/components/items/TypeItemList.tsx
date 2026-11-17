import { ItemCard } from "@/components/dashboard/ItemCard";
import { FileList } from "@/components/items/FileList";
import { FileRow } from "@/components/items/FileRow";
import { ImageCard } from "@/components/items/ImageCard";
import { Skeleton } from "@/components/ui/skeleton";
import { itemListLayout, type ItemListLayout } from "@/lib/constants/item-types";
import type { ItemSummary } from "@/types/item";

const GRID_CLASSES: Record<Exclude<ItemListLayout, "files">, string> = {
  cards: "grid gap-4 md:grid-cols-2 lg:grid-cols-3",
  gallery: "grid gap-4 sm:grid-cols-2 lg:grid-cols-3",
};

const SKELETON_COUNT = 6;

interface TypeItemListProps {
  typeName: string;
  items: ItemSummary[];
}

// Items of one type in the layout that type uses on /items/[type] (file rows, image gallery or cards).
export function TypeItemList({ typeName, items }: TypeItemListProps) {
  const layout = itemListLayout(typeName);

  if (layout === "files") {
    return (
      <FileList>
        {items.map((item) => (
          <FileRow key={item.id} item={item} />
        ))}
      </FileList>
    );
  }

  return (
    <div className={GRID_CLASSES[layout]}>
      {items.map((item) =>
        layout === "gallery" ? <ImageCard key={item.id} item={item} /> : <ItemCard key={item.id} item={item} />,
      )}
    </div>
  );
}

// Loading placeholder shaped like the type's layout; cards when the type isn't known yet.
export function TypeItemListSkeleton({ typeName }: { typeName?: string }) {
  const layout = typeName ? itemListLayout(typeName) : "cards";
  const slots = Array.from({ length: SKELETON_COUNT }, (_, i) => i);

  if (layout === "files") {
    return (
      <FileList>
        {slots.map((i) => (
          <li key={i} className="flex items-center gap-3 px-4 py-3">
            <Skeleton className="size-9 shrink-0 rounded-lg" />
            <Skeleton className="h-4 flex-1" />
            <Skeleton className="size-8 shrink-0 rounded-lg" />
          </li>
        ))}
      </FileList>
    );
  }

  if (layout === "gallery") {
    return (
      <div className={GRID_CLASSES.gallery}>
        {slots.map((i) => (
          <div key={i} className="space-y-3 overflow-hidden rounded-xl ring-1 ring-foreground/10">
            <Skeleton className="aspect-video rounded-none" />
            <Skeleton className="mx-4 mb-4 h-5 w-2/3" />
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className={GRID_CLASSES.cards}>
      {slots.map((i) => (
        <Skeleton key={i} className="h-24 rounded-xl" />
      ))}
    </div>
  );
}
