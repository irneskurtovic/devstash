import { Suspense } from "react";
import type { Metadata } from "next";
import { connection } from "next/server";

import { CollectionGrid, CollectionGridSkeleton } from "@/components/collections/CollectionGrid";
import { Skeleton } from "@/components/ui/skeleton";
import { getAllCollections } from "@/lib/db/collections";

export const metadata: Metadata = { title: "Collections · DevStash" };

const SKELETON_COUNT = 6;

function CollectionsHeader({ count }: { count?: string }) {
  return (
    <header>
      <h1 className="text-3xl font-bold tracking-tight">Collections</h1>
      {count ? <p className="mt-1 text-muted-foreground">{count}</p> : <Skeleton className="mt-2 h-5 w-28" />}
    </header>
  );
}

async function AllCollections() {
  await connection();
  const collections = await getAllCollections();
  const count = `${collections.length} ${collections.length === 1 ? "collection" : "collections"}`;

  return (
    <>
      <CollectionsHeader count={count} />
      {collections.length > 0 ? (
        <CollectionGrid collections={collections} />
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

export default function CollectionsPage() {
  return (
    <div className="mx-auto max-w-7xl space-y-8">
      <Suspense fallback={<CollectionsSkeleton />}>
        <AllCollections />
      </Suspense>
    </div>
  );
}
