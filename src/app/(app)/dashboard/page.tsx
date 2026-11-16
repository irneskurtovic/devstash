import { Suspense } from "react";
import { connection } from "next/server";
import { Clock, Pin } from "lucide-react";

import { CollectionCard } from "@/components/dashboard/CollectionCard";
import { DashboardSection } from "@/components/dashboard/DashboardSection";
import { ItemCard } from "@/components/dashboard/ItemCard";
import { StatsCards } from "@/components/dashboard/StatsCards";
import { Skeleton } from "@/components/ui/skeleton";
import { getCollectionStats, getRecentCollections } from "@/lib/db/collections";
import { getItemStats, getPinnedItems, getRecentItems } from "@/lib/db/items";
import type { ItemSummary } from "@/types/item";

const RECENT_COLLECTIONS_LIMIT = 6;
const RECENT_ITEMS_LIMIT = 10;
const PINNED_ITEMS_LIMIT = 10;

async function DashboardStats() {
  await connection();
  const [itemStats, collectionStats] = await Promise.all([getItemStats(), getCollectionStats()]);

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

async function RecentCollections() {
  await connection();
  const collections = await getRecentCollections(RECENT_COLLECTIONS_LIMIT);

  if (collections.length === 0) {
    return <p className="text-sm text-muted-foreground">No collections yet.</p>;
  }

  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
      {collections.map((collection) => (
        <CollectionCard key={collection.id} collection={collection} />
      ))}
    </div>
  );
}

function CollectionsSkeleton() {
  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
      {Array.from({ length: RECENT_COLLECTIONS_LIMIT }, (_, i) => (
        <Skeleton key={i} className="h-36 rounded-xl" />
      ))}
    </div>
  );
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
async function DashboardItems() {
  await connection();
  const [pinnedItems, recentItems] = await Promise.all([getPinnedItems(PINNED_ITEMS_LIMIT), getRecentItems(RECENT_ITEMS_LIMIT)]);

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

export default function DashboardPage() {
  return (
    <div className="mx-auto max-w-7xl space-y-10">
      <header>
        <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
        <p className="mt-1 text-muted-foreground">Your developer knowledge hub</p>
      </header>

      <Suspense fallback={<StatsSkeleton />}>
        <DashboardStats />
      </Suspense>

      <DashboardSection title="Recent Collections" viewAllHref="/collections">
        <Suspense fallback={<CollectionsSkeleton />}>
          <RecentCollections />
        </Suspense>
      </DashboardSection>

      <Suspense fallback={<ItemsSkeleton />}>
        <DashboardItems />
      </Suspense>
    </div>
  );
}
