import { Suspense } from "react";

import { CollectionGrid, CollectionGridSkeleton } from "@/components/collections/CollectionGrid";
import { Pagination } from "@/components/shared/Pagination";
import { Skeleton } from "@/components/ui/skeleton";
import { getCollectionsPage } from "@/lib/db/collections";
import { parsePageParam } from "@/lib/pagination";
import { getWorkspace, workspacePaths, type WorkspaceKind } from "@/lib/workspace";
import { requireWorkspaceUserId } from "@/lib/workspace-user";

const SKELETON_COUNT = 6;

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

interface CollectionsViewProps {
  workspace: WorkspaceKind;
  searchParams: SearchParams;
}

function CollectionsHeader({ count }: { count?: string }) {
  return (
    <header>
      <h1 className="text-3xl font-bold tracking-tight">Collections</h1>
      {count ? <p className="mt-1 text-muted-foreground">{count}</p> : <Skeleton className="mt-2 h-5 w-28" />}
    </header>
  );
}

async function AllCollections({ workspace, searchParams }: CollectionsViewProps) {
  const userId = await requireWorkspaceUserId(workspace);
  const result = await getCollectionsPage(userId, parsePageParam((await searchParams).page));
  const { total } = result;
  const count = `${total} ${total === 1 ? "collection" : "collections"}`;
  const ws = getWorkspace(workspace);

  return (
    <>
      <CollectionsHeader count={count} />
      {total > 0 ? (
        <>
          <CollectionGrid collections={result.items} workspace={ws} />
          <Pagination basePath={workspacePaths(ws).collections} page={result.page} pageCount={result.pageCount} />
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

// Every collection: /collections and /demo/collections.
// Search params are read inside <Suspense> so navigations between pages stay instant.
export function CollectionsView(props: CollectionsViewProps) {
  return (
    <div className="mx-auto max-w-7xl space-y-8">
      <Suspense fallback={<CollectionsSkeleton />}>
        <AllCollections {...props} />
      </Suspense>
    </div>
  );
}
