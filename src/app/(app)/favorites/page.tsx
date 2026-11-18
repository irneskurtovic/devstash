import { Suspense } from "react";
import type { Metadata } from "next";
import { connection } from "next/server";
import { Star } from "lucide-react";

import { FavoritesList } from "@/components/favorites/FavoritesList";
import { Skeleton } from "@/components/ui/skeleton";
import { getFavoriteCollections } from "@/lib/db/collections";
import { getFavoriteItems } from "@/lib/db/items";
import { requireUserId } from "@/lib/session";

export const metadata: Metadata = { title: "Favorites · DevStash" };

async function FavoritesData() {
  await connection();
  const userId = await requireUserId();
  const [items, collections] = await Promise.all([getFavoriteItems(userId), getFavoriteCollections(userId)]);

  if (items.length === 0 && collections.length === 0) {
    return (
      <div className="flex flex-col items-center gap-2 rounded-xl border border-dashed py-16 text-center">
        <Star className="size-8 text-muted-foreground" aria-hidden />
        <p className="font-medium">No favorites yet</p>
        <p className="text-sm text-muted-foreground">Items and collections you favorite will show up here.</p>
      </div>
    );
  }

  return <FavoritesList items={items} collections={collections} />;
}

function FavoritesSkeleton() {
  return (
    <div className="space-y-6">
      <Skeleton className="ml-auto h-7 w-40" />
      <div className="space-y-8">
        {[6, 3].map((rows, section) => (
          <div key={section} className="space-y-2">
            <Skeleton className="ml-3 h-4 w-28" />
            <div className="space-y-1">
              {Array.from({ length: rows }, (_, i) => (
                <Skeleton key={i} className="h-8 w-full" />
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function FavoritesPage() {
  return (
    <div className="mx-auto max-w-5xl space-y-8">
      <header>
        <h1 className="text-3xl font-bold tracking-tight">Favorites</h1>
        <p className="mt-1 text-muted-foreground">Your starred items and collections.</p>
      </header>
      <Suspense fallback={<FavoritesSkeleton />}>
        <FavoritesData />
      </Suspense>
    </div>
  );
}
