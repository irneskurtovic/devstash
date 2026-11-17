"use client";

import { useId, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

import { createItem, type CreateItemFieldErrors } from "@/actions/items";
import { CodeEditor } from "@/components/items/CodeEditor";
import { ItemFormField as Field } from "@/components/items/ItemFormField";
import { ItemTypePicker } from "@/components/items/ItemTypePicker";
import { MarkdownEditor } from "@/components/items/MarkdownEditor";
import { Button } from "@/components/ui/button";
import { DialogFooter } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { editableItemFields, usesCodeEditor, type CreatableItemType } from "@/lib/constants/item-types";
import { parseTags } from "@/lib/tags";

interface NewItemFormProps {
  defaultType: CreatableItemType;
  onCancel: () => void;
  onCreated: () => void;
}

// Create form for the New Item dialog: controlled inputs, saved through the createItem server action.
export function NewItemForm({ defaultType, onCancel, onCreated }: NewItemFormProps) {
  const router = useRouter();
  const formId = useId();
  const [isPending, startTransition] = useTransition();
  const [errors, setErrors] = useState<CreateItemFieldErrors>({});
  const [typeName, setTypeName] = useState<CreatableItemType>(defaultType);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [tags, setTags] = useState("");
  const [content, setContent] = useState("");
  const [language, setLanguage] = useState("");
  const [url, setUrl] = useState("");

  const fields = editableItemFields(typeName);
  const codeEditor = usesCodeEditor(typeName);
  const fieldId = (name: string) => `${formId}-${name}`;
  const errorProps = (name: keyof CreateItemFieldErrors) =>
    errors[name] ? { "aria-invalid": true, "aria-describedby": `${fieldId(name)}-error` } : {};
  const canSubmit = title.trim() !== "" && (!fields.url || url.trim() !== "");

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    startTransition(async () => {
      const result = await createItem({
        typeName,
        title,
        description,
        tags: parseTags(tags),
        content: fields.content ? content : null,
        language: fields.language ? language : null,
        url: fields.url ? url : null,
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
      <ItemTypePicker value={typeName} onChange={setTypeName} disabled={isPending} />

      <Field id={fieldId("title")} label="Title" error={errors.title}>
        <Input
          id={fieldId("title")}
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          required
          autoFocus
          {...errorProps("title")}
        />
      </Field>

      <Field id={fieldId("description")} label="Description" error={errors.description}>
        <Textarea
          id={fieldId("description")}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          rows={2}
          {...errorProps("description")}
        />
      </Field>

      {fields.content && (
        <Field id={fieldId("content")} label="Content" error={errors.content}>
          {codeEditor ? (
            <CodeEditor
              value={content}
              onChange={setContent}
              language={language}
              ariaLabel="Content"
              invalid={Boolean(errors.content)}
            />
          ) : (
            <MarkdownEditor
              id={fieldId("content")}
              value={content}
              onChange={setContent}
              invalid={Boolean(errors.content)}
              describedBy={errors.content ? `${fieldId("content")}-error` : undefined}
            />
          )}
        </Field>
      )}

      {fields.language && (
        <Field id={fieldId("language")} label="Language" error={errors.language}>
          <Input
            id={fieldId("language")}
            value={language}
            onChange={(e) => setLanguage(e.target.value)}
            placeholder="e.g. typescript"
            {...errorProps("language")}
          />
        </Field>
      )}

      {fields.url && (
        <Field id={fieldId("url")} label="URL" error={errors.url}>
          <Input
            id={fieldId("url")}
            type="url"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            placeholder="https://"
            required
            {...errorProps("url")}
          />
        </Field>
      )}

      <Field id={fieldId("tags")} label="Tags" error={errors.tags}>
        <Input
          id={fieldId("tags")}
          value={tags}
          onChange={(e) => setTags(e.target.value)}
          placeholder="react, hooks, auth"
          {...errorProps("tags")}
        />
        <p className="text-xs text-muted-foreground">Separate tags with commas.</p>
      </Field>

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
