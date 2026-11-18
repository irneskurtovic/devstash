"use client";

import Link from "next/link";

import { useIsPro } from "@/components/billing/PlanProvider";
import { Badge } from "@/components/ui/badge";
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
import { itemTypeLabel } from "@/lib/constants/item-types";
import { useWorkspace, useWorkspacePaths } from "@/components/workspace/WorkspaceProvider";
import { getItemTypeStyle } from "@/lib/item-type-styles";
import type { SidebarItemType } from "@/types/item";

export function SidebarTypes({ types }: { types: SidebarItemType[] }) {
  const { setOpenMobile } = useSidebar();
  const isPro = useIsPro();
  const { readOnly } = useWorkspace();
  const paths = useWorkspacePaths();

  return (
    <SidebarGroup>
      <SidebarGroupLabel>Types</SidebarGroupLabel>
      <SidebarGroupContent>
        <SidebarMenu>
          {types.map((type) => {
            const { icon: Icon, textClass } = getItemTypeStyle(type.icon);
            const label = itemTypeLabel(type.name);
            return (
              <SidebarMenuItem key={type.id}>
                <SidebarMenuButton
                  tooltip={label}
                  render={<Link href={paths.itemType(type.slug)} />}
                  onClick={() => setOpenMobile(false)}
                >
                  <Icon className={textClass} />
                  <span>{label}</span>
                  {type.proOnly && !isPro && !readOnly && (
                    <Badge
                      variant="outline"
                      className="h-4 rounded-full bg-muted/40 px-1.5 text-[10px] font-semibold tracking-wider text-muted-foreground group-data-[collapsible=icon]:hidden"
                    >
                      PRO
                    </Badge>
                  )}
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
