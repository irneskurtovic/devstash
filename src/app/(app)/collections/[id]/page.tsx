import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { Star } from "lucide-react";

import { CollectionActions } from "@/components/collections/CollectionActions";
import { ItemCard } from "@/components/dashboard/ItemCard";
import { TypeItemListSkeleton } from "@/components/items/TypeItemList";
import { Pagination } from "@/components/shared/Pagination";
import { Skeleton } from "@/components/ui/skeleton";
import { getCollection } from "@/lib/db/collections";
import { getItemsInCollection } from "@/lib/db/items";
import { parsePageParam } from "@/lib/pagination";
import { requireUserId } from "@/lib/session";

type CollectionPageProps = PageProps<"/collections/[id]">;

export async function generateMetadata({ params }: CollectionPageProps): Promise<Metadata> {
  await connection();
  const collection = await getCollection(await requireUserId(), (await params).id);
  return { title: `${collection?.name ?? "Not found"} · DevStash` };
}

async function CollectionContent({ params, searchParams }: Pick<CollectionPageProps, "params" | "searchParams">) {
  await connection();
  const [userId, { id }, { page }] = await Promise.all([requireUserId(), params, searchParams]);
  // Items are scoped to the user too, so they can load alongside the ownership check.
  const [collection, result] = await Promise.all([
    getCollection(userId, id),
    getItemsInCollection(userId, id, parsePageParam(page)),
  ]);
  if (!collection) notFound();

  const { items, total } = result;

  return (
    <>
      <header className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0 space-y-1">
          <h1 className="flex items-center gap-2 text-3xl font-bold tracking-tight">
            <span className="truncate">{collection.name}</span>
            {collection.isFavorite && (
              <Star className="size-5 shrink-0 fill-yellow-400 text-yellow-400" aria-label="Favorite" />
            )}
          </h1>
          {collection.description && <p className="text-muted-foreground">{collection.description}</p>}
          <p className="text-sm text-muted-foreground">
            {total} {total === 1 ? "item" : "items"}
          </p>
        </div>
        <CollectionActions
          collection={collection}
          variant="buttons"
          redirectOnDelete="/collections"
          className="-ml-2.5 shrink-0 sm:ml-0"
        />
      </header>

      {total > 0 ? (
        <>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {items.map((item) => (
              <ItemCard key={item.id} item={item} />
            ))}
          </div>
          <Pagination basePath={`/collections/${collection.id}`} page={result.page} pageCount={result.pageCount} />
        </>
      ) : (
        <p className="text-sm text-muted-foreground">No items in this collection yet.</p>
      )}
    </>
  );
}

function PageSkeleton() {
  return (
    <>
      <Skeleton className="h-16 w-72 rounded-lg" />
      <TypeItemListSkeleton />
    </>
  );
}

// Params and search params are read inside <Suspense> so navigations between collections and pages stay instant.
export default function CollectionPage({ params, searchParams }: CollectionPageProps) {
  return (
    <div className="mx-auto max-w-7xl space-y-8">
      <Suspense fallback={<PageSkeleton />}>
        <CollectionContent params={params} searchParams={searchParams} />
      </Suspense>
    </div>
  );
}
