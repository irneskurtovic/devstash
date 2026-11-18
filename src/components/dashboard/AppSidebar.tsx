"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { Layers } from "lucide-react";

import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarRail,
  SidebarTrigger,
} from "@/components/ui/sidebar";
import { useWorkspacePaths } from "@/components/workspace/WorkspaceProvider";

function SidebarBrand() {
  const { dashboard } = useWorkspacePaths();
  return (
    <SidebarMenu>
      <SidebarMenuItem>
        <SidebarMenuButton size="lg" tooltip="Dashboard" render={<Link href={dashboard} />}>
          <div className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-linear-to-br from-indigo-500 to-violet-500 text-white">
            <Layers />
          </div>
          <span className="text-base font-semibold">DevStash</span>
        </SidebarMenuButton>
      </SidebarMenuItem>
    </SidebarMenu>
  );
}

interface AppSidebarProps {
  // Server-rendered sidebar sections (types, collections).
  children: ReactNode;
  // Server-rendered signed-in user; none in the public demo.
  footer?: ReactNode;
}

export function AppSidebar({ children, footer }: AppSidebarProps) {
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
      <SidebarContent>{children}</SidebarContent>
      {footer && <SidebarFooter className="border-t">{footer}</SidebarFooter>}
      <SidebarRail />
    </Sidebar>
  );
}
