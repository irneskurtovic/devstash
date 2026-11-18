import { Suspense } from "react";
import { connection } from "next/server";

import { CommandPalette } from "@/components/search/CommandPalette";
import { SearchTrigger } from "@/components/search/SearchTrigger";
import { getSearchData } from "@/lib/db/search";
import { requireUserId } from "@/lib/session";

async function SearchData() {
  await connection();
  const data = await getSearchData(await requireUserId());
  return <CommandPalette data={data} />;
}

// Loads the palette's search data with the app layout; until then the search box is disabled.
export function GlobalSearch() {
  return (
    <Suspense fallback={<SearchTrigger disabled />}>
      <SearchData />
    </Suspense>
  );
}
