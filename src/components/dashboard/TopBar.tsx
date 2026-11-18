import Link from "next/link";
import { Star } from "lucide-react";

import { UpgradeNavButton } from "@/components/billing/UpgradeNavButton";
import { NewCollectionDialog } from "@/components/collections/NewCollectionDialog";
import { NewItemDialog } from "@/components/items/NewItemDialog";
import { GlobalSearch } from "@/components/search/GlobalSearch";
import { Button } from "@/components/ui/button";
import { SidebarTrigger } from "@/components/ui/sidebar";
import { getWorkspace, type WorkspaceKind } from "@/lib/workspace";

function TopBarActions() {
  return (
    <div className="ml-auto flex shrink-0 items-center gap-2">
      <UpgradeNavButton />
      <Button
        variant="ghost"
        size="icon"
        render={<Link href="/favorites" aria-label="Favorites" title="Favorites" />}
        nativeButton={false}
      >
        <Star />
      </Button>
      <NewCollectionDialog />
      <NewItemDialog compactLabel />
    </div>
  );
}

// The read-only demo keeps only search; its banner offers sign up / sign in instead.
export function TopBar({ workspace }: { workspace: WorkspaceKind }) {
  return (
    <header className="flex h-14 shrink-0 items-center gap-2 border-b px-4 sm:gap-4">
      <SidebarTrigger className="-ml-1 md:hidden" />
      <GlobalSearch workspace={workspace} />
      {!getWorkspace(workspace).readOnly && <TopBarActions />}
    </header>
  );
}
