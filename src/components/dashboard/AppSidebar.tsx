"use client";

import Link from "next/link";
import { Layers } from "lucide-react";

import { SidebarCollections } from "@/components/dashboard/SidebarCollections";
import { SidebarUser } from "@/components/dashboard/SidebarUser";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuBadge,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarRail,
  SidebarSeparator,
  SidebarTrigger,
  useSidebar,
} from "@/components/ui/sidebar";
import { sortCollectionsByActivity } from "@/lib/collections";
import { getItemTypeStyle } from "@/lib/item-type-styles";
import { collections, currentUser, itemTypes, items } from "@/lib/mock-data";

const favoriteCollections = collections.filter((c) => c.isFavorite);
const recentCollections = sortCollectionsByActivity(collections, items)
  .filter((c) => !c.isFavorite)
  .slice(0, 5);

function SidebarBrand() {
  return (
    <SidebarMenu>
      <SidebarMenuItem>
        <SidebarMenuButton size="lg" tooltip="Dashboard" render={<Link href="/dashboard" />}>
          <div className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-linear-to-br from-indigo-500 to-violet-500 text-white">
            <Layers />
          </div>
          <span className="text-base font-semibold">DevStash</span>
        </SidebarMenuButton>
      </SidebarMenuItem>
    </SidebarMenu>
  );
}

function TypesGroup({ onNavigate }: { onNavigate: () => void }) {
  return (
    <SidebarGroup>
      <SidebarGroupLabel>Types</SidebarGroupLabel>
      <SidebarGroupContent>
        <SidebarMenu>
          {itemTypes.map((type) => {
            const { icon: Icon, textClass } = getItemTypeStyle(type.icon);
            const label = `${type.name}s`;
            return (
              <SidebarMenuItem key={type.id}>
                <SidebarMenuButton
                  tooltip={label}
                  render={<Link href={`/items/${type.slug}`} />}
                  onClick={onNavigate}
                >
                  <Icon className={textClass} />
                  <span>{label}</span>
                </SidebarMenuButton>
                <SidebarMenuBadge>{type.itemCount}</SidebarMenuBadge>
              </SidebarMenuItem>
            );
          })}
        </SidebarMenu>
      </SidebarGroupContent>
    </SidebarGroup>
  );
}

export function AppSidebar() {
  const { setOpenMobile } = useSidebar();
  const closeMobile = () => setOpenMobile(false);

  return (
    <Sidebar collapsible="icon">
      <SidebarHeader>
        <SidebarBrand />
        <div className="flex items-center justify-between pl-2 group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:pl-0">
          <span className="text-xs font-medium text-sidebar-foreground/70 group-data-[collapsible=icon]:hidden">
            Navigation
          </span>
          <SidebarTrigger />
        </div>
      </SidebarHeader>
      <SidebarContent>
        <TypesGroup onNavigate={closeMobile} />
        <SidebarSeparator className="mx-0" />
        <SidebarCollections favorites={favoriteCollections} recent={recentCollections} />
      </SidebarContent>
      <SidebarFooter className="border-t">
        <SidebarUser user={currentUser} />
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  );
}
