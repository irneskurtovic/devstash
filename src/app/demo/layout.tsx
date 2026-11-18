import { DemoBanner } from "@/components/workspace/DemoBanner";
import { WorkspaceShell } from "@/components/workspace/WorkspaceShell";

// Public, read-only showcase of the demo user's workspace (outside the proxy, no sign-in needed).
// Editor preferences stay at their defaults; there is no plan, user menu or AI here.
export default function DemoLayout({ children }: { children: React.ReactNode }) {
  return (
    <WorkspaceShell workspace="demo" banner={<DemoBanner />}>
      {children}
    </WorkspaceShell>
  );
}
