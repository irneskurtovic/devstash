import { Suspense } from "react";
import { connection } from "next/server";

import { SidebarCollections } from "@/components/dashboard/SidebarCollections";
import { SidebarTypes } from "@/components/dashboard/SidebarTypes";
import { SidebarGroup } from "@/components/ui/sidebar";
import { Skeleton } from "@/components/ui/skeleton";
import { getSidebarCollections } from "@/lib/db/collections";
import { getSidebarItemTypes } from "@/lib/db/items";
import type { WorkspaceKind } from "@/lib/workspace";
import { getWorkspaceUserId } from "@/lib/workspace-user";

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

interface SectionProps {
  workspace: WorkspaceKind;
}

// An unseeded demo has no owner, so its sidebar sections stay empty.
async function TypesData({ workspace }: SectionProps) {
  await connection();
  const userId = await getWorkspaceUserId(workspace);
  if (!userId) return null;
  const types = await getSidebarItemTypes(userId);
  return <SidebarTypes types={types} />;
}

async function CollectionsData({ workspace }: SectionProps) {
  await connection();
  const userId = await getWorkspaceUserId(workspace);
  if (!userId) return null;
  const { favorites, recent } = await getSidebarCollections(userId, SIDEBAR_RECENT_COLLECTIONS_LIMIT);
  return <SidebarCollections favorites={favorites} recent={recent} />;
}

export function SidebarTypesSection({ workspace }: SectionProps) {
  return (
    <Suspense fallback={<MenuSkeleton rows={7} />}>
      <TypesData workspace={workspace} />
    </Suspense>
  );
}

export function SidebarCollectionsSection({ workspace }: SectionProps) {
  return (
    <Suspense fallback={<MenuSkeleton rows={4} />}>
      <CollectionsData workspace={workspace} />
    </Suspense>
  );
}
