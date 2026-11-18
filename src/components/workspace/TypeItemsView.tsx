import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { ItemTypeHeader } from "@/components/items/ItemTypeHeader";
import { TypeItemList, TypeItemListSkeleton } from "@/components/items/TypeItemList";
import { Pagination } from "@/components/shared/Pagination";
import { Skeleton } from "@/components/ui/skeleton";
import { SYSTEM_ITEM_TYPES, itemTypeLabel, itemTypeSlug, systemItemTypeBySlug } from "@/lib/constants/item-types";
import { getItemsByType } from "@/lib/db/items";
import { parsePageParam } from "@/lib/pagination";
import { getWorkspace, workspacePaths, workspaceTitle, type WorkspaceKind } from "@/lib/workspace";
import { requireWorkspaceUserId } from "@/lib/workspace-user";

type TypeParams = Promise<{ type: string }>;
type SearchParams = Promise<Record<string, string | string[] | undefined>>;

export function typeItemsStaticParams() {
  return SYSTEM_ITEM_TYPES.map((type) => ({ type: itemTypeSlug(type.name) }));
}

export async function typeItemsMetadata(workspace: WorkspaceKind, params: TypeParams): Promise<Metadata> {
  const itemType = systemItemTypeBySlug((await params).type);
  return { title: workspaceTitle(workspace, itemType ? itemTypeLabel(itemType.name) : "Not found") };
}

interface TypeItemsProps {
  workspace: WorkspaceKind;
  typeName: string;
  searchParams: SearchParams;
}

async function TypeItems({ workspace, typeName, searchParams }: TypeItemsProps) {
  const userId = await requireWorkspaceUserId(workspace);
  const result = await getItemsByType(userId, typeName, parsePageParam((await searchParams).page));

  if (result.total === 0) {
    return <p className="text-sm text-muted-foreground">No {itemTypeLabel(typeName).toLowerCase()} yet.</p>;
  }
  const basePath = workspacePaths(getWorkspace(workspace)).itemType(itemTypeSlug(typeName));
  return (
    <>
      <TypeItemList typeName={typeName} items={result.items} />
      <Pagination basePath={basePath} page={result.page} pageCount={result.pageCount} />
    </>
  );
}

interface TypeItemsViewProps {
  workspace: WorkspaceKind;
  params: TypeParams;
  searchParams: SearchParams;
}

async function TypeContent({ workspace, params, searchParams }: TypeItemsViewProps) {
  const itemType = systemItemTypeBySlug((await params).type);
  if (!itemType) notFound();

  return (
    <>
      <ItemTypeHeader itemType={itemType} readOnly={getWorkspace(workspace).readOnly} />
      <Suspense fallback={<TypeItemListSkeleton typeName={itemType.name} />}>
        <TypeItems workspace={workspace} typeName={itemType.name} searchParams={searchParams} />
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

// All items of one type: /items/[type] and /demo/items/[type].
// Params and search params are read inside <Suspense> so navigations between types and pages stay instant.
export function TypeItemsView(props: TypeItemsViewProps) {
  return (
    <div className="mx-auto max-w-7xl space-y-8">
      <Suspense fallback={<PageSkeleton />}>
        <TypeContent {...props} />
      </Suspense>
    </div>
  );
}
