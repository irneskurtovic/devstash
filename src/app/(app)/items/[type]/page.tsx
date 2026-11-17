import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { connection } from "next/server";

import { ItemTypeHeader } from "@/components/items/ItemTypeHeader";
import { TypeItemList, TypeItemListSkeleton } from "@/components/items/TypeItemList";
import { Skeleton } from "@/components/ui/skeleton";
import { SYSTEM_ITEM_TYPES, itemTypeLabel, itemTypeSlug, systemItemTypeBySlug } from "@/lib/constants/item-types";
import { getItemsByType } from "@/lib/db/items";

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
  return <TypeItemList typeName={typeName} items={items} />;
}

async function TypeContent({ params }: { params: PageProps<"/items/[type]">["params"] }) {
  const itemType = systemItemTypeBySlug((await params).type);
  if (!itemType) notFound();

  return (
    <>
      <ItemTypeHeader itemType={itemType} />
      <Suspense fallback={<TypeItemListSkeleton typeName={itemType.name} />}>
        <TypeItems typeName={itemType.name} />
      </Suspense>
    </>
  );
}

function PageSkeleton() {
  return (
    <>
      <Skeleton className="h-10 w-48 rounded-lg" />
      <TypeItemListSkeleton />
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
