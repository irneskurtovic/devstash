import { Clock, Pin } from "lucide-react";

import { CollectionCard } from "@/components/dashboard/CollectionCard";
import { DashboardSection } from "@/components/dashboard/DashboardSection";
import { ItemCard } from "@/components/dashboard/ItemCard";
import { StatsCards } from "@/components/dashboard/StatsCards";
import { getCollectionTypes, sortCollectionsByActivity } from "@/lib/collections";
import { getPinnedItems, getRecentItems } from "@/lib/items";
import { collections, itemTypes, items } from "@/lib/mock-data";

const RECENT_COLLECTIONS_LIMIT = 6;

export default function DashboardPage() {
  const typesById = new Map(itemTypes.map((type) => [type.id, type]));
  const recentCollections = sortCollectionsByActivity(collections, items).slice(0, RECENT_COLLECTIONS_LIMIT);
  const pinnedItems = getPinnedItems(items);
  const recentItems = getRecentItems(items);

  const stats = {
    items: items.length,
    collections: collections.length,
    favoriteItems: items.filter((item) => item.isFavorite).length,
    favoriteCollections: collections.filter((c) => c.isFavorite).length,
  };

  return (
    <div className="mx-auto max-w-7xl space-y-10">
      <header>
        <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
        <p className="mt-1 text-muted-foreground">Your developer knowledge hub</p>
      </header>

      <StatsCards stats={stats} />

      <DashboardSection title="Recent Collections" viewAllHref="/collections">
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {recentCollections.map((collection) => (
            <CollectionCard
              key={collection.id}
              collection={collection}
              types={getCollectionTypes(collection.id, items, itemTypes)}
            />
          ))}
        </div>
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
