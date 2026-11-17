"use client";

import { CollectionForm } from "@/components/collections/CollectionForm";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import type { CollectionMeta } from "@/types/collection";

interface EditCollectionDialogProps {
  collection: CollectionMeta;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  // Changed by the parent on every open so the form remounts from the current values.
  formKey: number;
}

// Controlled dialog for editing a collection's name and description.
export function EditCollectionDialog({ collection, open, onOpenChange, formKey }: EditCollectionDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90dvh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Edit collection</DialogTitle>
          <DialogDescription>Change the collection&apos;s name and description.</DialogDescription>
        </DialogHeader>
        <CollectionForm
          key={formKey}
          collection={collection}
          onCancel={() => onOpenChange(false)}
          onSaved={() => onOpenChange(false)}
        />
      </DialogContent>
    </Dialog>
  );
}
