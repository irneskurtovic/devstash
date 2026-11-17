import { Suspense, type ReactNode } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { connection } from "next/server";

import { ItemCard } from "@/components/dashboard/ItemCard";
import { FILE_ROW_COLUMNS, FileRow } from "@/components/items/FileRow";
import { ImageCard } from "@/components/items/ImageCard";
import { NewItemDialog } from "@/components/items/NewItemDialog";
import { Skeleton } from "@/components/ui/skeleton";
import {
  SYSTEM_ITEM_TYPES,
  isCreatableItemType,
  itemTypeLabel,
  itemTypeSingularLabel,
  itemTypeSlug,
  systemItemTypeBySlug,
  type SystemItemType,
} from "@/lib/constants/item-types";
import { getItemsByType } from "@/lib/db/items";
import { getItemTypeStyle } from "@/lib/item-type-styles";
import { cn } from "@/lib/utils";

export function generateStaticParams() {
  return SYSTEM_ITEM_TYPES.map((type) => ({ type: itemTypeSlug(type.name) }));
}

export async function generateMetadata({ params }: PageProps<"/items/[type]">): Promise<Metadata> {
  const itemType = systemItemTypeBySlug((await params).type);
  return { title: itemType ? `${itemTypeLabel(itemType.name)} · DevStash` : "Not found · DevStash" };
}

async function TypeItems({ typeName }: { typeName: string }) {
  await connection();
  const items = await getItemsByType(typeName);

  if (items.length === 0) {
    return <p className="text-sm text-muted-foreground">No {itemTypeLabel(typeName).toLowerCase()} yet.</p>;
  }

  if (isFileListType(typeName)) {
    return (
      <FileList>
        {items.map((item) => (
          <FileRow key={item.id} item={item} />
        ))}
      </FileList>
    );
  }

  if (isGalleryType(typeName)) {
    return (
      <div className={GALLERY_GRID}>
        {items.map((item) => (
          <ImageCard key={item.id} item={item} />
        ))}
      </div>
    );
  }

  return (
    <div className={LIST_GRID}>
      {items.map((item) => (
        <ItemCard key={item.id} item={item} />
      ))}
    </div>
  );
}

const LIST_GRID = "grid gap-4 md:grid-cols-2 lg:grid-cols-3";
const GALLERY_GRID = "grid gap-4 sm:grid-cols-2 lg:grid-cols-3";

// Image items render as a thumbnail gallery instead of list cards.
function isGalleryType(typeName: string) {
  return typeName === "image";
}

// File items render as a single-column list of rows, like a file manager.
function isFileListType(typeName: string) {
  return typeName === "file";
}

function FileList({ children }: { children: ReactNode }) {
  return (
    <div className="overflow-hidden rounded-xl border">
      <div className="hidden items-center gap-3 border-b bg-muted/30 px-4 py-2 text-xs font-medium text-muted-foreground sm:flex">
        <span className="w-9 shrink-0" aria-hidden />
        <div className={`flex-1 ${FILE_ROW_COLUMNS}`}>
          <span>Name</span>
          <span>Size</span>
          <span>Uploaded</span>
        </div>
        <span className="w-8 shrink-0" aria-hidden />
      </div>
      <ul className="divide-y">{children}</ul>
    </div>
  );
}

function ItemsSkeleton({ typeName }: { typeName?: string }) {
  if (typeName && isFileListType(typeName)) {
    return (
      <FileList>
        {Array.from({ length: 6 }, (_, i) => (
          <li key={i} className="flex items-center gap-3 px-4 py-3">
            <Skeleton className="size-9 shrink-0 rounded-lg" />
            <Skeleton className="h-4 flex-1" />
            <Skeleton className="size-8 shrink-0 rounded-lg" />
          </li>
        ))}
      </FileList>
    );
  }

  if (typeName && isGalleryType(typeName)) {
    return (
      <div className={GALLERY_GRID}>
        {Array.from({ length: 6 }, (_, i) => (
          <div key={i} className="space-y-3 overflow-hidden rounded-xl ring-1 ring-foreground/10">
            <Skeleton className="aspect-video rounded-none" />
            <Skeleton className="mx-4 mb-4 h-5 w-2/3" />
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className={LIST_GRID}>
      {Array.from({ length: 6 }, (_, i) => (
        <Skeleton key={i} className="h-24 rounded-xl" />
      ))}
    </div>
  );
}

function TypeHeader({ itemType }: { itemType: SystemItemType }) {
  const { icon: Icon, textClass, bgClass } = getItemTypeStyle(itemType.icon);

  return (
    <header className="flex items-center gap-3">
      <div className={cn("flex size-10 items-center justify-center rounded-lg", bgClass)}>
        <Icon className={cn("size-5", textClass)} aria-hidden />
      </div>
      <h1 className="text-3xl font-bold tracking-tight">{itemTypeLabel(itemType.name)}</h1>
      {isCreatableItemType(itemType.name) && (
        <NewItemDialog
          defaultType={itemType.name}
          label={`Add ${itemTypeSingularLabel(itemType.name)}`}
          variant="outline"
          className="ml-auto"
          iconClassName={textClass}
        />
      )}
    </header>
  );
}

async function TypeContent({ params }: { params: PageProps<"/items/[type]">["params"] }) {
  const itemType = systemItemTypeBySlug((await params).type);
  if (!itemType) notFound();

  return (
    <>
      <TypeHeader itemType={itemType} />
      <Suspense fallback={<ItemsSkeleton typeName={itemType.name} />}>
        <TypeItems typeName={itemType.name} />
      </Suspense>
    </>
  );
}

function PageSkeleton() {
  return (
    <>
      <Skeleton className="h-10 w-48 rounded-lg" />
      <ItemsSkeleton />
    </>
  );
}

// Params are read inside <Suspense> so navigations between types stay instant.
export default function ItemsByTypePage({ params }: PageProps<"/items/[type]">) {
  return (
    <div className="mx-auto max-w-7xl space-y-8">
      <Suspense fallback={<PageSkeleton />}>
        <TypeContent params={params} />
      </Suspense>
    </div>
  );
}
