import type { Metadata } from "next";

import { TypeItemsView, typeItemsMetadata, typeItemsStaticParams } from "@/components/workspace/TypeItemsView";

type ItemsPageProps = PageProps<"/items/[type]">;

export function generateStaticParams() {
  return typeItemsStaticParams();
}

export function generateMetadata({ params }: ItemsPageProps): Promise<Metadata> {
  return typeItemsMetadata("app", params);
}

export default function ItemsByTypePage({ params, searchParams }: ItemsPageProps) {
  return <TypeItemsView workspace="app" params={params} searchParams={searchParams} />;
}
