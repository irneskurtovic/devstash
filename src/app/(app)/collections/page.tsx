import { Suspense } from "react";
import type { Metadata } from "next";
import { connection } from "next/server";

import { CollectionGrid, CollectionGridSkeleton } from "@/components/collections/CollectionGrid";
import { Pagination } from "@/components/shared/Pagination";
import { Skeleton } from "@/components/ui/skeleton";
import { getCollectionsPage } from "@/lib/db/collections";
import { parsePageParam } from "@/lib/pagination";
import { requireUserId } from "@/lib/session";

export const metadata: Metadata = { title: "Collections · DevStash" };

const SKELETON_COUNT = 6;

type CollectionsPageProps = PageProps<"/collections">;

function CollectionsHeader({ count }: { count?: string }) {
  return (
    <header>
      <h1 className="text-3xl font-bold tracking-tight">Collections</h1>
      {count ? <p className="mt-1 text-muted-foreground">{count}</p> : <Skeleton className="mt-2 h-5 w-28" />}
    </header>
  );
}

async function AllCollections({ searchParams }: Pick<CollectionsPageProps, "searchParams">) {
  await connection();
  const userId = await requireUserId();
  const result = await getCollectionsPage(userId, parsePageParam((await searchParams).page));
  const { total } = result;
  const count = `${total} ${total === 1 ? "collection" : "collections"}`;

  return (
    <>
      <CollectionsHeader count={count} />
      {total > 0 ? (
        <>
          <CollectionGrid collections={result.items} />
          <Pagination basePath="/collections" page={result.page} pageCount={result.pageCount} />
        </>
      ) : (
        <p className="text-sm text-muted-foreground">No collections yet.</p>
      )}
    </>
  );
}

function CollectionsSkeleton() {
  return (
    <>
      <CollectionsHeader />
      <CollectionGridSkeleton count={SKELETON_COUNT} />
    </>
  );
}

// Search params are read inside <Suspense> so navigations between pages stay instant.
export default function CollectionsPage({ searchParams }: CollectionsPageProps) {
  return (
    <div className="mx-auto max-w-7xl space-y-8">
      <Suspense fallback={<CollectionsSkeleton />}>
        <AllCollections searchParams={searchParams} />
      </Suspense>
    </div>
  );
}
