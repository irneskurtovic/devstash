"use client";

import { useId, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Check, X } from "lucide-react";
import { toast } from "sonner";

import { updateItem, type UpdateItemFieldErrors } from "@/actions/items";
import { ItemDrawerMeta } from "@/components/items/ItemDrawerMeta";
import { CodeEditor } from "@/components/items/CodeEditor";
import { ItemFormField as Field } from "@/components/items/ItemFormField";
import { MarkdownEditor } from "@/components/items/MarkdownEditor";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { editableItemFields, usesCodeEditor } from "@/lib/constants/item-types";
import { parseTags } from "@/lib/tags";
import type { ItemDetail } from "@/types/item";

interface ItemEditFormProps {
  item: ItemDetail;
  onCancel: () => void;
  onSaved: (item: ItemDetail) => void;
}

// Inline editor for the item drawer: controlled inputs, saved through the updateItem server action.
export function ItemEditForm({ item, onCancel, onSaved }: ItemEditFormProps) {
  const router = useRouter();
  const formId = useId();
  const [isPending, startTransition] = useTransition();
  const [errors, setErrors] = useState<UpdateItemFieldErrors>({});
  const [title, setTitle] = useState(item.title);
  const [description, setDescription] = useState(item.description ?? "");
  const [tags, setTags] = useState(item.tags.join(", "));
  const [content, setContent] = useState(item.content ?? "");
  const [language, setLanguage] = useState(item.language ?? "");
  const [url, setUrl] = useState(item.url ?? "");

  const fields = editableItemFields(item.type.name);
  const codeEditor = usesCodeEditor(item.type.name);
  const fieldId = (name: string) => `${formId}-${name}`;
  const errorProps = (name: keyof UpdateItemFieldErrors) =>
    errors[name] ? { "aria-invalid": true, "aria-describedby": `${fieldId(name)}-error` } : {};

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    startTransition(async () => {
      const result = await updateItem(item.id, {
        title,
        description,
        tags: parseTags(tags),
        content: fields.content ? content : null,
        language: fields.language ? language : null,
        url: fields.url ? url : null,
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
        <Button type="submit" size="sm" disabled={isPending || title.trim() === ""}>
          <Check />
          {isPending ? "Saving…" : "Save"}
        </Button>
      </div>

      <div className="flex-1 space-y-5 overflow-y-auto px-4 py-6">
        <Field id={fieldId("title")} label="Title" error={errors.title}>
          <Input id={fieldId("title")} value={title} onChange={(e) => setTitle(e.target.value)} required {...errorProps("title")} />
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

        <ItemDrawerMeta createdAt={item.createdAt} detail={item} error={null} />
      </div>
    </form>
  );
}
