"use client";

import { useState } from "react";
import Link from "next/link";
import { ChevronRight, Folder, Star } from "lucide-react";

import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import {
  SidebarGroup,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
  useSidebar,
} from "@/components/ui/sidebar";
import { useWorkspacePaths } from "@/components/workspace/WorkspaceProvider";
import { getItemTypeStyle } from "@/lib/item-type-styles";
import { cn } from "@/lib/utils";
import type { CollectionSummary } from "@/types/collection";

interface CollectionListProps {
  label: string;
  collections: CollectionSummary[];
  onNavigate: () => void;
}

function CollectionList({ label, collections, onNavigate }: CollectionListProps) {
  const paths = useWorkspacePaths();
  if (collections.length === 0) return null;

  return (
    <>
      <li className="px-2 pt-2 pb-1 text-[11px] font-medium tracking-wide text-sidebar-foreground/60 uppercase">
        {label}
      </li>
      {collections.map((collection) => (
        <SidebarMenuSubItem key={collection.id}>
          <SidebarMenuSubButton
            render={<Link href={paths.collection(collection.id)} />}
            onClick={onNavigate}
          >
            {!collection.isFavorite && (
              <span
                className={cn("size-2 shrink-0 rounded-full", getItemTypeStyle(collection.types[0]?.icon).dotClass)}
                aria-hidden
              />
            )}
            <span className="flex-1 truncate">{collection.name}</span>
            {collection.isFavorite ? (
              <Star className="size-3.5 fill-yellow-400 text-yellow-400" aria-label="Favorite" />
            ) : (
              <span className="text-xs text-sidebar-foreground/60 tabular-nums">{collection.itemCount}</span>
            )}
          </SidebarMenuSubButton>
        </SidebarMenuSubItem>
      ))}
    </>
  );
}

interface SidebarCollectionsProps {
  favorites: CollectionSummary[];
  recent: CollectionSummary[];
}

export function SidebarCollections({ favorites, recent }: SidebarCollectionsProps) {
  const [open, setOpen] = useState(true);
  const { state, setOpen: setSidebarOpen, setOpenMobile } = useSidebar();
  const paths = useWorkspacePaths();
  const closeMobile = () => setOpenMobile(false);

  // In the icon strip the list is hidden, so clicking expands the sidebar with the list open.
  const handleOpenChange = (next: boolean) => {
    if (state === "collapsed") {
      setSidebarOpen(true);
      setOpen(true);
      return;
    }
    setOpen(next);
  };

  return (
    <SidebarGroup>
      <SidebarMenu>
        <Collapsible open={open} onOpenChange={handleOpenChange} render={<SidebarMenuItem />}>
          <SidebarMenuButton tooltip="Collections" render={<CollapsibleTrigger />}>
            <Folder />
            <span>Collections</span>
            <ChevronRight className="ml-auto transition-transform duration-200 group-data-panel-open/menu-button:rotate-90" />
          </SidebarMenuButton>
          <CollapsibleContent className="h-(--collapsible-panel-height) overflow-hidden transition-[height] duration-200 ease-out data-ending-style:h-0 data-starting-style:h-0">
            <SidebarMenuSub>
              <CollectionList label="Favorites" collections={favorites} onNavigate={closeMobile} />
              <CollectionList label="Recent" collections={recent} onNavigate={closeMobile} />
              <SidebarMenuSubItem className="pt-1">
                <SidebarMenuSubButton
                  render={<Link href={paths.collections} />}
                  onClick={closeMobile}
                  className="text-sidebar-foreground/70"
                >
                  <span>View all collections</span>
                </SidebarMenuSubButton>
              </SidebarMenuSubItem>
            </SidebarMenuSub>
          </CollapsibleContent>
        </Collapsible>
      </SidebarMenu>
    </SidebarGroup>
  );
}
