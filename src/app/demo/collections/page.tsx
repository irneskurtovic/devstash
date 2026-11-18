import type { Metadata } from "next";

import { CollectionsView } from "@/components/workspace/CollectionsView";
import { workspaceTitle } from "@/lib/workspace";

export const metadata: Metadata = { title: workspaceTitle("demo", "Collections") };

export default function DemoCollectionsPage({ searchParams }: PageProps<"/demo/collections">) {
  return <CollectionsView workspace="demo" searchParams={searchParams} />;
}
