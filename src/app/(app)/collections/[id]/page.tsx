import type { Metadata } from "next";

import { CollectionView, collectionMetadata } from "@/components/workspace/CollectionView";

type CollectionPageProps = PageProps<"/collections/[id]">;

export function generateMetadata({ params }: CollectionPageProps): Promise<Metadata> {
  return collectionMetadata("app", params);
}

export default function CollectionPage({ params, searchParams }: CollectionPageProps) {
  return <CollectionView workspace="app" params={params} searchParams={searchParams} />;
}
