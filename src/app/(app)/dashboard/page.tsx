import type { Metadata } from "next";

import { DashboardView } from "@/components/workspace/DashboardView";
import { workspaceTitle } from "@/lib/workspace";

export const metadata: Metadata = { title: workspaceTitle("app", "Dashboard") };

export default function DashboardPage() {
  return <DashboardView workspace="app" />;
}
