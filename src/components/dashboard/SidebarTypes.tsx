"use client";

import Link from "next/link";

import {
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuBadge,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "@/components/ui/sidebar";
import { getItemTypeStyle } from "@/lib/item-type-styles";
import type { SidebarItemType } from "@/types/item";

function typeLabel(name: string): string {
  return `${name.charAt(0).toUpperCase()}${name.slice(1)}s`;
}

export function SidebarTypes({ types }: { types: SidebarItemType[] }) {
  const { setOpenMobile } = useSidebar();

  return (
    <SidebarGroup>
      <SidebarGroupLabel>Types</SidebarGroupLabel>
      <SidebarGroupContent>
        <SidebarMenu>
          {types.map((type) => {
            const { icon: Icon, textClass } = getItemTypeStyle(type.icon);
            const label = typeLabel(type.name);
            return (
              <SidebarMenuItem key={type.id}>
                <SidebarMenuButton
                  tooltip={label}
                  render={<Link href={`/items/${type.slug}`} />}
                  onClick={() => setOpenMobile(false)}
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
