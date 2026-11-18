"use client";

import { useId, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Check, X } from "lucide-react";
import { toast } from "sonner";

import { updateItem, type UpdateItemFieldErrors } from "@/actions/items";
import { ItemCollectionsField } from "@/components/collections/ItemCollectionsField";
import { ItemDrawerMeta } from "@/components/items/ItemDrawerMeta";
import { ItemFields, itemFieldId, type ItemFieldName, type ItemFieldValues } from "@/components/items/ItemFields";
import { Button } from "@/components/ui/button";
import { editableItemFields } from "@/lib/constants/item-types";
import { parseTags } from "@/lib/tags";
import type { ItemDetail } from "@/types/item";

interface ItemEditFormProps {
  item: ItemDetail;
  onCancel: () => void;
  onSaved: (item: ItemDetail) => void;
}

function initialValues(item: ItemDetail): ItemFieldValues {
  return {
    title: item.title,
    description: item.description ?? "",
    content: item.content ?? "",
    language: item.language ?? "",
    url: item.url ?? "",
    tags: item.tags.join(", "),
  };
}

// Inline editor for the item drawer: controlled inputs, saved through the updateItem server action.
export function ItemEditForm({ item, onCancel, onSaved }: ItemEditFormProps) {
  const router = useRouter();
  const formId = useId();
  const [isPending, startTransition] = useTransition();
  const [errors, setErrors] = useState<UpdateItemFieldErrors>({});
  const [values, setValues] = useState(() => initialValues(item));
  const [collections, setCollections] = useState(item.collections);

  const fields = editableItemFields(item.type.name);

  function handleChange(field: ItemFieldName, value: string) {
    setValues((current) => ({ ...current, [field]: value }));
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    startTransition(async () => {
      const result = await updateItem(item.id, {
        title: values.title,
        description: values.description,
        tags: parseTags(values.tags),
        content: fields.content ? values.content : null,
        language: fields.language ? values.language : null,
        url: fields.url ? values.url : null,
        collectionIds: collections.map(({ id }) => id),
      });

      if (!result.success || !result.data) {
        setErrors(result.fieldErrors ?? {});
        toast.error(result.error ?? "Couldn't save your changes.");
        return;
      }

      toast.success("Item saved");
      onSaved(result.data);
      router.refresh();
    });
  }

  return (
    <form onSubmit={handleSubmit} className="flex min-h-0 flex-1 flex-col" noValidate>
      <div className="flex items-center justify-end gap-2 border-b px-4 pb-4">
        <Button type="button" variant="ghost" size="sm" onClick={onCancel} disabled={isPending}>
          <X />
          Cancel
        </Button>
        <Button type="submit" size="sm" disabled={isPending || values.title.trim() === ""}>
          <Check />
          {isPending ? "Saving…" : "Save"}
        </Button>
      </div>

      <div className="flex-1 space-y-5 overflow-y-auto px-4 py-6">
        <ItemFields
          typeName={item.type.name}
          values={values}
          onChange={handleChange}
          errors={errors}
          formId={formId}
          fileName={item.fileName}
        />
        <ItemCollectionsField
          id={itemFieldId(formId, "collectionIds")}
          value={collections}
          onChange={setCollections}
          error={errors.collectionIds}
          disabled={isPending}
        />
        <ItemDrawerMeta createdAt={item.createdAt} detail={item} error={null} showCollections={false} />
      </div>
    </form>
  );
}
