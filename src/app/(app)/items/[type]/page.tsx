import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { connection } from "next/server";

import { ItemCard } from "@/components/dashboard/ItemCard";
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

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
      {items.map((item) => (
        <ItemCard key={item.id} item={item} />
      ))}
    </div>
  );
}

function ItemsSkeleton() {
  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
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
      <Suspense fallback={<ItemsSkeleton />}>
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
