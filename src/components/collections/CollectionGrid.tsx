import { CollectionCard } from "@/components/dashboard/CollectionCard";
import { Skeleton } from "@/components/ui/skeleton";
import type { Workspace } from "@/lib/workspace";
import type { CollectionSummary } from "@/types/collection";

const GRID_CLASS = "grid gap-4 sm:grid-cols-2 xl:grid-cols-3";

interface CollectionGridProps {
  collections: CollectionSummary[];
  workspace?: Workspace;
}

export function CollectionGrid({ collections, workspace }: CollectionGridProps) {
  return (
    <div className={GRID_CLASS}>
      {collections.map((collection) => (
        <CollectionCard key={collection.id} collection={collection} workspace={workspace} />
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
