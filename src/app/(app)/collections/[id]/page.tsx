import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { Star } from "lucide-react";

import { CollectionActions } from "@/components/collections/CollectionActions";
import { ItemCard } from "@/components/dashboard/ItemCard";
import { TypeItemListSkeleton } from "@/components/items/TypeItemList";
import { Skeleton } from "@/components/ui/skeleton";
import { getCollectionWithItems } from "@/lib/db/collections";

export async function generateMetadata({ params }: PageProps<"/collections/[id]">): Promise<Metadata> {
  await connection();
  const collection = await getCollectionWithItems((await params).id);
  return { title: `${collection?.name ?? "Not found"} · DevStash` };
}

async function CollectionContent({ params }: { params: PageProps<"/collections/[id]">["params"] }) {
  await connection();
  const collection = await getCollectionWithItems((await params).id);
  if (!collection) notFound();

  const { items } = collection;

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
            {items.length} {items.length === 1 ? "item" : "items"}
          </p>
        </div>
        <CollectionActions
          collection={{
            id: collection.id,
            name: collection.name,
            description: collection.description,
            isFavorite: collection.isFavorite,
          }}
          variant="buttons"
          redirectOnDelete="/collections"
          className="-ml-2.5 shrink-0 sm:ml-0"
        />
      </header>

      {items.length > 0 ? (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {items.map((item) => (
            <ItemCard key={item.id} item={item} />
          ))}
        </div>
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

// Params are read inside <Suspense> so navigations between collections stay instant.
export default function CollectionPage({ params }: PageProps<"/collections/[id]">) {
  return (
    <div className="mx-auto max-w-7xl space-y-8">
      <Suspense fallback={<PageSkeleton />}>
        <CollectionContent params={params} />
      </Suspense>
    </div>
  );
}
