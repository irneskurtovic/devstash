import { Suspense } from "react";
import { connection } from "next/server";

import { SidebarCollections } from "@/components/dashboard/SidebarCollections";
import { SidebarTypes } from "@/components/dashboard/SidebarTypes";
import { SidebarGroup } from "@/components/ui/sidebar";
import { Skeleton } from "@/components/ui/skeleton";
import { getSidebarCollections } from "@/lib/db/collections";
import { getSidebarItemTypes } from "@/lib/db/items";
import { requireUserId } from "@/lib/session";

const SIDEBAR_RECENT_COLLECTIONS_LIMIT = 5;

function MenuSkeleton({ rows }: { rows: number }) {
  return (
    <SidebarGroup>
      <div className="space-y-2 p-2">
        {Array.from({ length: rows }, (_, i) => (
          <Skeleton key={i} className="h-6 rounded-md" />
        ))}
      </div>
    </SidebarGroup>
  );
}

async function TypesData() {
  await connection();
  const types = await getSidebarItemTypes(await requireUserId());
  return <SidebarTypes types={types} />;
}

async function CollectionsData() {
  await connection();
  const { favorites, recent } = await getSidebarCollections(await requireUserId(), SIDEBAR_RECENT_COLLECTIONS_LIMIT);
  return <SidebarCollections favorites={favorites} recent={recent} />;
}

export function SidebarTypesSection() {
  return (
    <Suspense fallback={<MenuSkeleton rows={7} />}>
      <TypesData />
    </Suspense>
  );
}

export function SidebarCollectionsSection() {
  return (
    <Suspense fallback={<MenuSkeleton rows={4} />}>
      <CollectionsData />
    </Suspense>
  );
}
