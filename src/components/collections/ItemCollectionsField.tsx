"use client";

import { CollectionPicker } from "@/components/collections/CollectionPicker";
import { ItemFormField as Field } from "@/components/items/ItemFormField";
import type { CollectionOption } from "@/types/collection";

interface ItemCollectionsFieldProps {
  id: string;
  value: CollectionOption[];
  onChange: (value: CollectionOption[]) => void;
  error?: string;
  disabled?: boolean;
}

// The Collections field of the item create and edit forms.
export function ItemCollectionsField({ id, value, onChange, error, disabled }: ItemCollectionsFieldProps) {
  return (
    <Field id={id} label="Collections" error={error}>
      <CollectionPicker
        id={id}
        value={value}
        onChange={onChange}
        disabled={disabled}
        invalid={Boolean(error)}
        describedBy={error ? `${id}-error` : undefined}
      />
    </Field>
  );
}
