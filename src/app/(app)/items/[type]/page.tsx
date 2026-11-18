import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { connection } from "next/server";

import { ItemTypeHeader } from "@/components/items/ItemTypeHeader";
import { TypeItemList, TypeItemListSkeleton } from "@/components/items/TypeItemList";
import { Pagination } from "@/components/shared/Pagination";
import { Skeleton } from "@/components/ui/skeleton";
import { SYSTEM_ITEM_TYPES, itemTypeLabel, itemTypeSlug, systemItemTypeBySlug } from "@/lib/constants/item-types";
import { getItemsByType } from "@/lib/db/items";
import { parsePageParam } from "@/lib/pagination";
import { requireUserId } from "@/lib/session";

export function generateStaticParams() {
  return SYSTEM_ITEM_TYPES.map((type) => ({ type: itemTypeSlug(type.name) }));
}

export async function generateMetadata({ params }: PageProps<"/items/[type]">): Promise<Metadata> {
  const itemType = systemItemTypeBySlug((await params).type);
  return { title: itemType ? `${itemTypeLabel(itemType.name)} · DevStash` : "Not found · DevStash" };
}

type ItemsPageProps = PageProps<"/items/[type]">;

interface TypeItemsProps {
  typeName: string;
  searchParams: ItemsPageProps["searchParams"];
}

async function TypeItems({ typeName, searchParams }: TypeItemsProps) {
  await connection();
  const userId = await requireUserId();
  const result = await getItemsByType(userId, typeName, parsePageParam((await searchParams).page));

  if (result.total === 0) {
    return <p className="text-sm text-muted-foreground">No {itemTypeLabel(typeName).toLowerCase()} yet.</p>;
  }
  return (
    <>
      <TypeItemList typeName={typeName} items={result.items} />
      <Pagination basePath={`/items/${itemTypeSlug(typeName)}`} page={result.page} pageCount={result.pageCount} />
    </>
  );
}

async function TypeContent({ params, searchParams }: Pick<ItemsPageProps, "params" | "searchParams">) {
  const itemType = systemItemTypeBySlug((await params).type);
  if (!itemType) notFound();

  return (
    <>
      <ItemTypeHeader itemType={itemType} />
      <Suspense fallback={<TypeItemListSkeleton typeName={itemType.name} />}>
        <TypeItems typeName={itemType.name} searchParams={searchParams} />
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

// Params and search params are read inside <Suspense> so navigations between types and pages stay instant.
export default function ItemsByTypePage({ params, searchParams }: ItemsPageProps) {
  return (
    <div className="mx-auto max-w-7xl space-y-8">
      <Suspense fallback={<PageSkeleton />}>
        <TypeContent params={params} searchParams={searchParams} />
      </Suspense>
    </div>
  );
}
