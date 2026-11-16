"use client";

import { useState } from "react";
import { Plus } from "lucide-react";

import { NewItemForm } from "@/components/items/NewItemForm";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";

// "New Item" button in the top bar. The form remounts on every open, so it always starts empty.
export function NewItemDialog() {
  const [open, setOpen] = useState(false);
  const [formKey, setFormKey] = useState(0);

  function handleOpenChange(nextOpen: boolean) {
    if (nextOpen) setFormKey((key) => key + 1);
    setOpen(nextOpen);
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger render={<Button size="lg" className="ml-auto" />}>
        <Plus />
        New Item
      </DialogTrigger>
      <DialogContent className="max-h-[90dvh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>New item</DialogTitle>
          <DialogDescription>Pick a type and fill in the details.</DialogDescription>
        </DialogHeader>
        <NewItemForm key={formKey} onCancel={() => setOpen(false)} onCreated={() => setOpen(false)} />
      </DialogContent>
    </Dialog>
  );
}
