import type { Metadata } from "next";

import { CollectionView, collectionMetadata } from "@/components/workspace/CollectionView";

type CollectionPageProps = PageProps<"/demo/collections/[id]">;

export function generateMetadata({ params }: CollectionPageProps): Promise<Metadata> {
  return collectionMetadata("demo", params);
}

export default function DemoCollectionPage({ params, searchParams }: CollectionPageProps) {
  return <CollectionView workspace="demo" params={params} searchParams={searchParams} />;
}
