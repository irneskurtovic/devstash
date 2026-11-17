import { CollectionCard } from "@/components/dashboard/CollectionCard";
import { Skeleton } from "@/components/ui/skeleton";
import type { CollectionSummary } from "@/types/collection";

const GRID_CLASS = "grid gap-4 sm:grid-cols-2 xl:grid-cols-3";

export function CollectionGrid({ collections }: { collections: CollectionSummary[] }) {
  return (
    <div className={GRID_CLASS}>
      {collections.map((collection) => (
        <CollectionCard key={collection.id} collection={collection} />
      ))}
    </div>
  );
}

export function CollectionGridSkeleton({ count }: { count: number }) {
  return (
    <div className={GRID_CLASS}>
      {Array.from({ length: count }, (_, i) => (
        <Skeleton key={i} className="h-36 rounded-xl" />
      ))}
    </div>
  );
}
