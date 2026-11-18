import type { ReactNode } from "react";

import { AppSidebar } from "@/components/dashboard/AppSidebar";
import { SidebarCollectionsSection, SidebarTypesSection } from "@/components/dashboard/SidebarSections";
import { TopBar } from "@/components/dashboard/TopBar";
import { ItemDrawerProvider } from "@/components/items/ItemDrawerProvider";
import { EditorPreferencesProvider } from "@/components/settings/EditorPreferencesProvider";
import { SidebarInset, SidebarProvider, SidebarSeparator } from "@/components/ui/sidebar";
import { WorkspaceProvider } from "@/components/workspace/WorkspaceProvider";
import type { WorkspaceKind } from "@/lib/workspace";

interface WorkspaceShellProps {
  workspace: WorkspaceKind;
  // Sidebar footer (the signed-in user); none in the demo.
  footer?: ReactNode;
  // Shown above the top bar (the demo banner).
  banner?: ReactNode;
  // Streamed loaders that fill client providers (plan, editor preferences).
  loaders?: ReactNode;
  children: ReactNode;
}

// Sidebar, top bar, item drawer and content area shared by the app and the read-only demo.
export function WorkspaceShell({ workspace, footer, banner, loaders, children }: WorkspaceShellProps) {
  return (
    <WorkspaceProvider kind={workspace}>
      <SidebarProvider className="h-dvh">
        <AppSidebar footer={footer}>
          <SidebarTypesSection workspace={workspace} />
          <SidebarSeparator className="mx-0" />
          <SidebarCollectionsSection workspace={workspace} />
        </AppSidebar>
        <SidebarInset className="min-h-0 min-w-0">
          <EditorPreferencesProvider>
            {loaders}
            {/* Wraps the top bar too: the search palette opens items in the drawer. */}
            <ItemDrawerProvider>
              {banner}
              <TopBar workspace={workspace} />
              <div className="flex-1 overflow-y-auto p-4 sm:p-6">{children}</div>
            </ItemDrawerProvider>
          </EditorPreferencesProvider>
        </SidebarInset>
      </SidebarProvider>
    </WorkspaceProvider>
  );
}
