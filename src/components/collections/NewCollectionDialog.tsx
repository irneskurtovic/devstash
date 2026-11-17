"use client";

import { useState } from "react";
import { FolderPlus } from "lucide-react";

import { NewCollectionForm } from "@/components/collections/NewCollectionForm";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";

interface NewCollectionDialogProps {
  className?: string;
}

// Button that opens the New Collection dialog. The form remounts on every open, so it always starts empty.
export function NewCollectionDialog({ className }: NewCollectionDialogProps) {
  const [open, setOpen] = useState(false);
  const [formKey, setFormKey] = useState(0);

  function handleOpenChange(nextOpen: boolean) {
    if (nextOpen) setFormKey((key) => key + 1);
    setOpen(nextOpen);
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger render={<Button size="lg" variant="outline" className={className} aria-label="New Collection" />}>
        <FolderPlus />
        <span className="hidden sm:inline">New Collection</span>
      </DialogTrigger>
      <DialogContent className="max-h-[90dvh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>New collection</DialogTitle>
          <DialogDescription>Group related items of any type.</DialogDescription>
        </DialogHeader>
        <NewCollectionForm key={formKey} onCancel={() => setOpen(false)} onCreated={() => setOpen(false)} />
      </DialogContent>
    </Dialog>
  );
}
