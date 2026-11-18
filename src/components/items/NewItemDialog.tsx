"use client";

import { useState } from "react";
import { Plus } from "lucide-react";

import { NewItemForm } from "@/components/items/NewItemForm";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import type { CreatableItemType } from "@/lib/constants/item-types";

interface NewItemDialogProps {
  // Type selected when the dialog opens; the user can still switch.
  defaultType?: CreatableItemType;
  label?: string;
  variant?: "default" | "outline";
  className?: string;
  iconClassName?: string;
  // Icon-only below `sm`; the label stays the accessible name.
  compactLabel?: boolean;
}

// Button that opens the New Item dialog. The form remounts on every open, so it always starts empty.
export function NewItemDialog({ defaultType = "snippet", label = "New Item", variant = "default", className, iconClassName, compactLabel = false }: NewItemDialogProps) {
  const [open, setOpen] = useState(false);
  const [formKey, setFormKey] = useState(0);

  function handleOpenChange(nextOpen: boolean) {
    if (nextOpen) setFormKey((key) => key + 1);
    setOpen(nextOpen);
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger
        render={<Button size="lg" variant={variant} className={className} aria-label={compactLabel ? label : undefined} />}
      >
        <Plus className={iconClassName} />
        {compactLabel ? <span className="hidden sm:inline">{label}</span> : label}
      </DialogTrigger>
      <DialogContent className="max-h-[90dvh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>New item</DialogTitle>
          <DialogDescription>Pick a type and fill in the details.</DialogDescription>
        </DialogHeader>
        <NewItemForm
          key={formKey}
          defaultType={defaultType}
          onCancel={() => setOpen(false)}
          onCreated={() => setOpen(false)}
        />
      </DialogContent>
    </Dialog>
  );
}
