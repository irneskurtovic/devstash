import type { Metadata } from "next";

import { TypeItemsView, typeItemsMetadata, typeItemsStaticParams } from "@/components/workspace/TypeItemsView";

type ItemsPageProps = PageProps<"/demo/items/[type]">;

export function generateStaticParams() {
  return typeItemsStaticParams();
}

export function generateMetadata({ params }: ItemsPageProps): Promise<Metadata> {
  return typeItemsMetadata("demo", params);
}

export default function DemoItemsByTypePage({ params, searchParams }: ItemsPageProps) {
  return <TypeItemsView workspace="demo" params={params} searchParams={searchParams} />;
}
