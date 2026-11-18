import type { Metadata } from "next";

import { DashboardView } from "@/components/workspace/DashboardView";
import { workspaceTitle } from "@/lib/workspace";

export const metadata: Metadata = { title: workspaceTitle("demo", "Dashboard") };

export default function DemoDashboardPage() {
  return <DashboardView workspace="demo" />;
}
