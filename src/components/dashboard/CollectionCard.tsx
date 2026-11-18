import Link from "next/link";
import { Star } from "lucide-react";

import { CollectionActions } from "@/components/collections/CollectionActions";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { getItemTypeStyle } from "@/lib/item-type-styles";
import { cn } from "@/lib/utils";
import { APP_WORKSPACE, workspacePaths, type Workspace } from "@/lib/workspace";
import type { CollectionSummary } from "@/types/collection";

interface CollectionCardProps {
  // `types` is most common first; the first one sets the accent color.
  collection: CollectionSummary;
  workspace?: Workspace;
}

export function CollectionCard({ collection, workspace = APP_WORKSPACE }: CollectionCardProps) {
  const { types } = collection;
  const accent = getItemTypeStyle(types[0]?.icon);

  return (
    <Card className={cn("relative isolate h-full border-l-3 transition-colors hover:bg-muted/50", accent.borderClass)}>
      {/* Stretched link: the whole card opens the collection; the actions menu sits above it (z-20). */}
      <Link
        href={workspacePaths(workspace).collection(collection.id)}
        aria-label={`Open ${collection.name}`}
        className="absolute inset-0 z-10 rounded-xl outline-none focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:ring-inset"
      />
      {!workspace.readOnly && (
        <CollectionActions
          collection={collection}
          variant="menu"
          className="absolute top-3 right-3 z-20 pointer-coarse:top-1.5 pointer-coarse:right-1.5 pointer-coarse:size-11"
        />
      )}
      <CardHeader className={cn(!workspace.readOnly && "pr-12 pointer-coarse:pr-14")}>
        <CardTitle className="flex items-center gap-2">
          <span className="truncate">{collection.name}</span>
          {collection.isFavorite && (
            <Star className="size-4 shrink-0 fill-yellow-400 text-yellow-400" aria-label="Favorite" />
          )}
        </CardTitle>
        <CardDescription>
          {collection.itemCount} {collection.itemCount === 1 ? "item" : "items"}
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-3">
        {collection.description && (
          <p className="line-clamp-2 text-sm text-muted-foreground">{collection.description}</p>
        )}
        <div className="flex gap-2">
          {types.map((type) => {
            const { icon: Icon, textClass } = getItemTypeStyle(type.icon);
            return <Icon key={type.id} className={cn("size-4", textClass)} aria-label={type.name} />;
          })}
        </div>
      </CardContent>
    </Card>
  );
}
