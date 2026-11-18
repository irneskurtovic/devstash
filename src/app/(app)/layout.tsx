import { Suspense } from "react";

import { PlanLoader } from "@/components/billing/PlanLoader";
import { PlanProvider } from "@/components/billing/PlanProvider";
import { SidebarUserSection } from "@/components/dashboard/SidebarUserSection";
import { EditorPreferencesLoader } from "@/components/settings/EditorPreferencesLoader";
import { WorkspaceShell } from "@/components/workspace/WorkspaceShell";

export default function AppLayout({
  children,
}: { children: React.ReactNode }) {
  return (
    // Wraps the sidebar too: its PRO badges hide for Pro users.
    <PlanProvider>
      <WorkspaceShell
        workspace="app"
        footer={<SidebarUserSection />}
        loaders={
          <>
            <Suspense fallback={null}>
              <PlanLoader />
            </Suspense>
            <Suspense fallback={null}>
              <EditorPreferencesLoader />
            </Suspense>
          </>
        }
      >
        {children}
      </WorkspaceShell>
    </PlanProvider>
  );
}
