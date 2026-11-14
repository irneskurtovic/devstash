import { Suspense } from "react";
import { connection } from "next/server";
import { Clock, Pin } from "lucide-react";

import { CollectionCard } from "@/components/dashboard/CollectionCard";
import { DashboardSection } from "@/components/dashboard/DashboardSection";
import { ItemCard } from "@/components/dashboard/ItemCard";
import { StatsCards } from "@/components/dashboard/StatsCards";
import { Skeleton } from "@/components/ui/skeleton";
import { getCollectionStats, getRecentCollections } from "@/lib/db/collections";
import { getPinnedItems, getRecentItems } from "@/lib/items";
import { itemTypes, items } from "@/lib/mock-data";

const RECENT_COLLECTIONS_LIMIT = 6;

async function DashboardStats() {
  await connection();
  const collectionStats = await getCollectionStats();

  // Item stats still come from mock data until items are moved to the database.
  const stats = {
    items: items.length,
    collections: collectionStats.total,
    favoriteItems: items.filter((item) => item.isFavorite).length,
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

export default function DashboardPage() {
  const typesById = new Map(itemTypes.map((type) => [type.id, type]));
  const pinnedItems = getPinnedItems(items);
  const recentItems = getRecentItems(items);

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

      {pinnedItems.length > 0 && (
        <DashboardSection title="Pinned" icon={<Pin className="size-4 text-muted-foreground" />}>
          <div className="space-y-3">
            {pinnedItems.map((item) => (
              <ItemCard key={item.id} item={item} type={typesById.get(item.itemTypeId)} />
            ))}
          </div>
        </DashboardSection>
      )}

      <DashboardSection title="Recent Items" icon={<Clock className="size-4 text-muted-foreground" />}>
        <div className="space-y-3">
          {recentItems.map((item) => (
            <ItemCard key={item.id} item={item} type={typesById.get(item.itemTypeId)} />
          ))}
        </div>
      </DashboardSection>
    </div>
  );
}
