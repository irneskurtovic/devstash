import { Suspense } from "react";

import { PlanLoader } from "@/components/billing/PlanLoader";
import { PlanProvider } from "@/components/billing/PlanProvider";
import { AppSidebar } from "@/components/dashboard/AppSidebar";
import { SidebarCollectionsSection, SidebarTypesSection } from "@/components/dashboard/SidebarSections";
import { SidebarUserSection } from "@/components/dashboard/SidebarUserSection";
import { ItemDrawerProvider } from "@/components/items/ItemDrawerProvider";
import { EditorPreferencesLoader } from "@/components/settings/EditorPreferencesLoader";
import { EditorPreferencesProvider } from "@/components/settings/EditorPreferencesProvider";
import { TopBar } from "@/components/dashboard/TopBar";
import { SidebarInset, SidebarProvider, SidebarSeparator } from "@/components/ui/sidebar";

export default function AppLayout({
  children,
}: { children: React.ReactNode }) {
  return (
    // Wraps the sidebar too: its PRO badges hide for Pro users.
    <PlanProvider>
      <Suspense fallback={null}>
        <PlanLoader />
      </Suspense>
      <SidebarProvider className="h-dvh">
        <AppSidebar footer={<SidebarUserSection />}>
          <SidebarTypesSection />
          <SidebarSeparator className="mx-0" />
          <SidebarCollectionsSection />
        </AppSidebar>
        <SidebarInset className="min-h-0 min-w-0">
          <EditorPreferencesProvider>
            <Suspense fallback={null}>
              <EditorPreferencesLoader />
            </Suspense>
            {/* Wraps the top bar too: the search palette opens items in the drawer. */}
            <ItemDrawerProvider>
              <TopBar />
              <div className="flex-1 overflow-y-auto p-4 sm:p-6">{children}</div>
            </ItemDrawerProvider>
          </EditorPreferencesProvider>
        </SidebarInset>
      </SidebarProvider>
    </PlanProvider>
  );
}
