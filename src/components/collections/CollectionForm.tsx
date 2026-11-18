"use client";

import { useId, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

import { createCollection, updateCollection, type CollectionFieldErrors } from "@/actions/collections";
import { PlanLimitNotice } from "@/components/billing/PlanLimitNotice";
import { usePlan } from "@/components/billing/PlanProvider";
import { ItemFormField as Field } from "@/components/items/ItemFormField";
import { Button } from "@/components/ui/button";
import { DialogFooter } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { PLAN_MESSAGES } from "@/lib/constants/plan";
import type { CollectionMeta } from "@/types/collection";

interface CollectionFormProps {
  // Edits this collection when given, otherwise creates a new one.
  collection?: CollectionMeta;
  onCancel: () => void;
  onSaved: () => void;
}

type FieldName = "name" | "description";

// Name + description form for the New and Edit Collection dialogs.
export function CollectionForm({ collection, onCancel, onSaved }: CollectionFormProps) {
  const router = useRouter();
  const formId = useId();
  const [isPending, startTransition] = useTransition();
  const [errors, setErrors] = useState<CollectionFieldErrors>({});
  const [values, setValues] = useState<Record<FieldName, string>>({
    name: collection?.name ?? "",
    description: collection?.description ?? "",
  });
  const { canCreateCollection } = usePlan();
  const isEdit = collection !== undefined;
  // Editing is always allowed; only new collections count against the Free limit.
  const limitReached = !isEdit && !canCreateCollection;

  const fieldId = (name: FieldName) => `${formId}-${name}`;
  const inputProps = (name: FieldName) => ({
    id: fieldId(name),
    value: values[name],
    onChange: (event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
      setValues((current) => ({ ...current, [name]: event.target.value })),
    ...(errors[name] ? { "aria-invalid": true, "aria-describedby": `${fieldId(name)}-error` } : {}),
  });

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    startTransition(async () => {
      const result = isEdit ? await updateCollection(collection.id, values) : await createCollection(values);

      if (!result.success) {
        setErrors(result.fieldErrors ?? {});
        toast.error(result.error ?? `Couldn't ${isEdit ? "update" : "create"} the collection.`);
        return;
      }

      toast.success(isEdit ? "Collection updated" : "Collection created");
      onSaved();
      router.refresh();
    });
  }

  const submitLabel = isEdit ? (isPending ? "Saving…" : "Save") : isPending ? "Creating…" : "Create collection";

  return (
    <form onSubmit={handleSubmit} className="space-y-5" noValidate>
      {limitReached && <PlanLimitNotice message={PLAN_MESSAGES.collectionLimitReached} onNavigate={onCancel} />}

      <Field id={fieldId("name")} label="Name" error={errors.name}>
        <Input {...inputProps("name")} required autoFocus placeholder="e.g. React Patterns" />
      </Field>

      <Field id={fieldId("description")} label="Description" error={errors.description}>
        <Textarea {...inputProps("description")} rows={3} placeholder="What goes in this collection? (optional)" />
      </Field>

      <DialogFooter>
        <Button type="button" variant="ghost" onClick={onCancel} disabled={isPending}>
          Cancel
        </Button>
        <Button type="submit" disabled={isPending || limitReached || values.name.trim() === ""}>
          {submitLabel}
        </Button>
      </DialogFooter>
    </form>
  );
}
