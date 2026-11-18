import { Suspense } from "react";
import { connection } from "next/server";

import { CommandPalette } from "@/components/search/CommandPalette";
import { SearchTrigger } from "@/components/search/SearchTrigger";
import { getSearchData } from "@/lib/db/search";
import type { WorkspaceKind } from "@/lib/workspace";
import { getWorkspaceUserId } from "@/lib/workspace-user";

interface GlobalSearchProps {
  workspace: WorkspaceKind;
}

async function SearchData({ workspace }: GlobalSearchProps) {
  await connection();
  const userId = await getWorkspaceUserId(workspace);
  if (!userId) return <SearchTrigger disabled />;
  const data = await getSearchData(userId);
  return <CommandPalette data={data} />;
}

// Loads the palette's search data with the app layout; until then the search box is disabled.
export function GlobalSearch({ workspace }: GlobalSearchProps) {
  return (
    <Suspense fallback={<SearchTrigger disabled />}>
      <SearchData workspace={workspace} />
    </Suspense>
  );
}
