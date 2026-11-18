import type { Metadata } from "next";

import { CollectionsView } from "@/components/workspace/CollectionsView";
import { workspaceTitle } from "@/lib/workspace";

export const metadata: Metadata = { title: workspaceTitle("app", "Collections") };

export default function CollectionsPage({ searchParams }: PageProps<"/collections">) {
  return <CollectionsView workspace="app" searchParams={searchParams} />;
}
