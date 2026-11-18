import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Star } from "lucide-react";

import { CollectionActions } from "@/components/collections/CollectionActions";
import { ItemCard } from "@/components/dashboard/ItemCard";
import { TypeItemListSkeleton } from "@/components/items/TypeItemList";
import { Pagination } from "@/components/shared/Pagination";
import { Skeleton } from "@/components/ui/skeleton";
import { getCollection } from "@/lib/db/collections";
import { getItemsInCollection } from "@/lib/db/items";
import { parsePageParam } from "@/lib/pagination";
import { getWorkspace, workspacePaths, workspaceTitle, type WorkspaceKind } from "@/lib/workspace";
import { requireWorkspaceUserId } from "@/lib/workspace-user";

type IdParams = Promise<{ id: string }>;
type SearchParams = Promise<Record<string, string | string[] | undefined>>;

export async function collectionMetadata(workspace: WorkspaceKind, params: IdParams): Promise<Metadata> {
  const userId = await requireWorkspaceUserId(workspace);
  const collection = await getCollection(userId, (await params).id);
  return { title: workspaceTitle(workspace, collection?.name ?? "Not found") };
}

interface CollectionViewProps {
  workspace: WorkspaceKind;
  params: IdParams;
  searchParams: SearchParams;
}

async function CollectionContent({ workspace, params, searchParams }: CollectionViewProps) {
  const [userId, { id }, { page }] = await Promise.all([requireWorkspaceUserId(workspace), params, searchParams]);
  // Items are scoped to the owner too, so they can load alongside the ownership check.
  const [collection, result] = await Promise.all([
    getCollection(userId, id),
    getItemsInCollection(userId, id, parsePageParam(page)),
  ]);
  if (!collection) notFound();

  const { items, total } = result;
  const ws = getWorkspace(workspace);
  const paths = workspacePaths(ws);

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
        {!ws.readOnly && (
          <CollectionActions
            collection={collection}
            variant="buttons"
            redirectOnDelete={paths.collections}
            className="-ml-2.5 shrink-0 sm:ml-0"
          />
        )}
      </header>

      {total > 0 ? (
        <>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {items.map((item) => (
              <ItemCard key={item.id} item={item} />
            ))}
          </div>
          <Pagination basePath={paths.collection(collection.id)} page={result.page} pageCount={result.pageCount} />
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

// One collection with its items: /collections/[id] and /demo/collections/[id].
// Params and search params are read inside <Suspense> so navigations between collections and pages stay instant.
export function CollectionView(props: CollectionViewProps) {
  return (
    <div className="mx-auto max-w-7xl space-y-8">
      <Suspense fallback={<PageSkeleton />}>
        <CollectionContent {...props} />
      </Suspense>
    </div>
  );
}
