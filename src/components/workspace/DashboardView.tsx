import { Suspense } from "react";
import { Clock, Pin } from "lucide-react";

import { CollectionGrid, CollectionGridSkeleton } from "@/components/collections/CollectionGrid";
import { DashboardSection } from "@/components/dashboard/DashboardSection";
import { ItemCard } from "@/components/dashboard/ItemCard";
import { StatsCards } from "@/components/dashboard/StatsCards";
import { Skeleton } from "@/components/ui/skeleton";
import { DASHBOARD_COLLECTIONS_LIMIT, DASHBOARD_RECENT_ITEMS_LIMIT } from "@/lib/constants/pagination";
import { getCollectionStats, getRecentCollections } from "@/lib/db/collections";
import { getItemStats, getPinnedItems, getRecentItems } from "@/lib/db/items";
import { getWorkspace, workspacePaths, type WorkspaceKind } from "@/lib/workspace";
import { requireWorkspaceUserId } from "@/lib/workspace-user";
import type { ItemSummary } from "@/types/item";

const PINNED_ITEMS_LIMIT = 10;

interface DashboardViewProps {
  workspace: WorkspaceKind;
}

async function DashboardStats({ workspace }: DashboardViewProps) {
  const userId = await requireWorkspaceUserId(workspace);
  const [itemStats, collectionStats] = await Promise.all([getItemStats(userId), getCollectionStats(userId)]);

  const stats = {
    items: itemStats.total,
    collections: collectionStats.total,
    favoriteItems: itemStats.favorites,
    favoriteCollections: collectionStats.favorites,
  };

  return <StatsCards stats={stats} />;
}

function StatsSkeleton() {
  return (
    <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
      {Array.from({ length: 4 }, (_, i) => (
        <Skeleton key={i} className="h-21 rounded-xl" />
      ))}
    </div>
  );
}

async function RecentCollections({ workspace }: DashboardViewProps) {
  const userId = await requireWorkspaceUserId(workspace);
  const collections = await getRecentCollections(userId, DASHBOARD_COLLECTIONS_LIMIT);

  if (collections.length === 0) {
    return <p className="text-sm text-muted-foreground">No collections yet.</p>;
  }

  return <CollectionGrid collections={collections} workspace={getWorkspace(workspace)} />;
}

function ItemList({ items }: { items: ItemSummary[] }) {
  return (
    <div className="space-y-3">
      {items.map((item) => (
        <ItemCard key={item.id} item={item} />
      ))}
    </div>
  );
}

// Pinned and recent items load together so the Pinned section can't pop in above already-rendered recent items.
async function DashboardItems({ workspace }: DashboardViewProps) {
  const userId = await requireWorkspaceUserId(workspace);
  const [pinnedItems, recentItems] = await Promise.all([
    getPinnedItems(userId, PINNED_ITEMS_LIMIT),
    getRecentItems(userId, DASHBOARD_RECENT_ITEMS_LIMIT),
  ]);

  return (
    <>
      {pinnedItems.length > 0 && (
        <DashboardSection title="Pinned" icon={<Pin className="size-4 text-muted-foreground" />}>
          <ItemList items={pinnedItems} />
        </DashboardSection>
      )}

      <DashboardSection title="Recent Items" icon={<Clock className="size-4 text-muted-foreground" />}>
        {recentItems.length > 0 ? (
          <ItemList items={recentItems} />
        ) : (
          <p className="text-sm text-muted-foreground">No items yet.</p>
        )}
      </DashboardSection>
    </>
  );
}

function ItemsSkeleton() {
  return (
    <DashboardSection title="Recent Items" icon={<Clock className="size-4 text-muted-foreground" />}>
      <div className="space-y-3">
        {Array.from({ length: 4 }, (_, i) => (
          <Skeleton key={i} className="h-24 rounded-xl" />
        ))}
      </div>
    </DashboardSection>
  );
}

const HEADINGS: Record<WorkspaceKind, { title: string; subtitle: string }> = {
  app: { title: "Dashboard", subtitle: "Your developer knowledge hub" },
  demo: { title: "Demo Dashboard", subtitle: "A bioinformatics knowledge hub, read-only" },
};

// Stats, recent collections, pinned and recent items: /dashboard and /demo.
export function DashboardView({ workspace }: DashboardViewProps) {
  const { title, subtitle } = HEADINGS[workspace];

  return (
    <div className="mx-auto max-w-7xl space-y-10">
      <header>
        <h1 className="text-3xl font-bold tracking-tight">{title}</h1>
        <p className="mt-1 text-muted-foreground">{subtitle}</p>
      </header>

      <Suspense fallback={<StatsSkeleton />}>
        <DashboardStats workspace={workspace} />
      </Suspense>

      <DashboardSection title="Recent Collections" viewAllHref={workspacePaths(getWorkspace(workspace)).collections}>
        <Suspense fallback={<CollectionGridSkeleton count={DASHBOARD_COLLECTIONS_LIMIT} />}>
          <RecentCollections workspace={workspace} />
        </Suspense>
      </DashboardSection>

      <Suspense fallback={<ItemsSkeleton />}>
        <DashboardItems workspace={workspace} />
      </Suspense>
    </div>
  );
}
