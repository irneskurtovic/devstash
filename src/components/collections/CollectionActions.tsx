"use client";

import { useState } from "react";
import { MoreHorizontal, Pencil, Star, Trash2 } from "lucide-react";

import { setCollectionFavorite } from "@/actions/collections";
import { DeleteCollectionDialog } from "@/components/collections/DeleteCollectionDialog";
import { EditCollectionDialog } from "@/components/collections/EditCollectionDialog";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useWorkspace } from "@/components/workspace/WorkspaceProvider";
import { useFavoriteToggle } from "@/hooks/use-favorite-toggle";
import { cn } from "@/lib/utils";
import type { CollectionMeta } from "@/types/collection";

interface CollectionActionsProps {
  collection: CollectionMeta & { isFavorite: boolean };
  // "buttons" for the collection page header, "menu" (3-dots dropdown) for cards.
  variant: "buttons" | "menu";
  // Passed to the delete dialog, e.g. to leave the deleted collection's page.
  redirectOnDelete?: string;
  className?: string;
}

// Favorite, Edit and Delete for a collection.
export function CollectionActions({ collection, variant, redirectOnDelete, className }: CollectionActionsProps) {
  const [editOpen, setEditOpen] = useState(false);
  const [editKey, setEditKey] = useState(0);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const favorite = useFavoriteToggle({
    isFavorite: collection.isFavorite,
    save: (isFavorite) => setCollectionFavorite(collection.id, isFavorite),
  });
  const { isFavorite } = favorite;
  const { readOnly } = useWorkspace();

  if (readOnly) return null;

  function openEdit() {
    setEditKey((key) => key + 1);
    setEditOpen(true);
  }

  return (
    <>
      {variant === "buttons" ? (
        <div className={cn("flex items-center gap-1", className)}>
          <Button
            variant="ghost"
            size="sm"
            aria-pressed={isFavorite}
            onClick={favorite.toggle}
            disabled={favorite.pending}
            className={cn(isFavorite && "text-yellow-400 hover:text-yellow-400")}
          >
            <Star className={cn(isFavorite && "fill-yellow-400")} />
            Favorite
          </Button>
          <Button variant="ghost" size="sm" onClick={openEdit}>
            <Pencil />
            Edit
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setDeleteOpen(true)}
            className="text-destructive hover:text-destructive"
          >
            <Trash2 />
            Delete
          </Button>
        </div>
      ) : (
        <DropdownMenu>
          <DropdownMenuTrigger
            render={
              <Button
                variant="ghost"
                size="icon-sm"
                aria-label={`Actions for ${collection.name}`}
                className={className}
              />
            }
          >
            <MoreHorizontal />
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-40">
            <DropdownMenuItem onClick={openEdit}>
              <Pencil />
              Edit
            </DropdownMenuItem>
            <DropdownMenuItem onClick={favorite.toggle} disabled={favorite.pending}>
              <Star className={cn(isFavorite && "fill-yellow-400 text-yellow-400")} />
              {isFavorite ? "Unfavorite" : "Favorite"}
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem variant="destructive" onClick={() => setDeleteOpen(true)}>
              <Trash2 />
              Delete
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      )}

      <EditCollectionDialog collection={collection} open={editOpen} onOpenChange={setEditOpen} formKey={editKey} />
      <DeleteCollectionDialog
        collection={collection}
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
        redirectTo={redirectOnDelete}
      />
    </>
  );
}
