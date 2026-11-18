"use client";

import { useId, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

import { createItem, type CreateItemFieldErrors } from "@/actions/items";
import { PlanLimitNotice } from "@/components/billing/PlanLimitNotice";
import { usePlan } from "@/components/billing/PlanProvider";
import { ItemCollectionsField } from "@/components/collections/ItemCollectionsField";
import { FileUpload } from "@/components/items/FileUpload";
import { ItemFields, itemFieldId, type ItemFieldName, type ItemFieldValues } from "@/components/items/ItemFields";
import { ItemFormField as Field } from "@/components/items/ItemFormField";
import { ItemTypePicker } from "@/components/items/ItemTypePicker";
import { Button } from "@/components/ui/button";
import { DialogFooter } from "@/components/ui/dialog";
import { editableItemFields, type CreatableItemType } from "@/lib/constants/item-types";
import { PLAN_MESSAGES } from "@/lib/constants/plan";
import { UPLOAD_ITEM_TYPES, isUploadItemType } from "@/lib/file-uploads";
import { parseTags } from "@/lib/tags";
import type { CollectionOption } from "@/types/collection";
import type { UploadResultData } from "@/types/upload";

interface NewItemFormProps {
  defaultType: CreatableItemType;
  onCancel: () => void;
  onCreated: () => void;
}

const EMPTY_VALUES: ItemFieldValues = { title: "", description: "", content: "", language: "", url: "", tags: "" };

// Create form for the New Item dialog: controlled inputs, saved through the createItem server action.
export function NewItemForm({ defaultType, onCancel, onCreated }: NewItemFormProps) {
  const router = useRouter();
  const formId = useId();
  const [isPending, startTransition] = useTransition();
  const [errors, setErrors] = useState<CreateItemFieldErrors>({});
  const [typeName, setTypeName] = useState<CreatableItemType>(defaultType);
  const [values, setValues] = useState<ItemFieldValues>(EMPTY_VALUES);
  const [upload, setUpload] = useState<UploadResultData | null>(null);
  const [uploading, setUploading] = useState(false);
  const [collections, setCollections] = useState<CollectionOption[]>([]);

  const { isPro, canCreateItem } = usePlan();
  const fields = editableItemFields(typeName);
  const uploadType = isUploadItemType(typeName) ? typeName : null;
  // Only reachable through an "Add File/Image" button; the picker doesn't let Free users switch to it.
  const uploadLocked = uploadType !== null && !isPro;
  const fileFieldId = itemFieldId(formId, "fileKey");
  const canSubmit =
    values.title.trim() !== "" &&
    (!fields.url || values.url.trim() !== "") &&
    (!uploadType || upload !== null) &&
    !uploadLocked &&
    canCreateItem &&
    !uploading;

  function handleChange(field: ItemFieldName, value: string) {
    setValues((current) => ({ ...current, [field]: value }));
  }

  function handleTypeChange(next: CreatableItemType) {
    if (next !== typeName) setUpload(null);
    setTypeName(next);
  }

  // A file name is a sensible default title. Reads the latest title, since the user may type during the upload.
  function handleUploaded(result: UploadResultData | null) {
    setUpload(result);
    if (result) {
      setValues((current) => (current.title.trim() === "" ? { ...current, title: result.fileName } : current));
    }
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    startTransition(async () => {
      const result = await createItem({
        typeName,
        title: values.title,
        description: values.description,
        tags: parseTags(values.tags),
        content: fields.content ? values.content : null,
        language: fields.language ? values.language : null,
        url: fields.url ? values.url : null,
        fileKey: uploadType ? upload?.key : null,
        collectionIds: collections.map(({ id }) => id),
      });

      if (!result.success) {
        setErrors(result.fieldErrors ?? {});
        toast.error(result.error ?? "Couldn't create the item.");
        return;
      }

      toast.success("Item created");
      onCreated();
      router.refresh();
    });
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5" noValidate>
      <ItemTypePicker
        value={typeName}
        onChange={handleTypeChange}
        disabled={isPending || uploading}
        lockedTypes={isPro ? [] : UPLOAD_ITEM_TYPES}
      />

      {!canCreateItem ? (
        <PlanLimitNotice message={PLAN_MESSAGES.itemLimitReached} onNavigate={onCancel} />
      ) : (
        uploadLocked && <PlanLimitNotice message={PLAN_MESSAGES.uploadsRequirePro} onNavigate={onCancel} />
      )}

      {uploadType && !uploadLocked && (
        <Field id={fileFieldId} label={uploadType === "image" ? "Image" : "File"} error={errors.fileKey}>
          <FileUpload
            key={uploadType}
            id={fileFieldId}
            typeName={uploadType}
            value={upload}
            onChange={handleUploaded}
            onUploadingChange={setUploading}
            disabled={isPending}
            invalid={Boolean(errors.fileKey)}
            describedBy={errors.fileKey ? `${fileFieldId}-error` : undefined}
          />
        </Field>
      )}

      <ItemFields
        typeName={typeName}
        values={values}
        onChange={handleChange}
        errors={errors}
        formId={formId}
        autoFocusTitle
        fileName={uploadType ? upload?.fileName : null}
      />

      <ItemCollectionsField
        id={itemFieldId(formId, "collectionIds")}
        value={collections}
        onChange={setCollections}
        error={errors.collectionIds}
        disabled={isPending}
      />

      <DialogFooter>
        <Button type="button" variant="ghost" onClick={onCancel} disabled={isPending}>
          Cancel
        </Button>
        <Button type="submit" disabled={isPending || !canSubmit}>
          {isPending ? "Creating…" : "Create item"}
        </Button>
      </DialogFooter>
    </form>
  );
}
