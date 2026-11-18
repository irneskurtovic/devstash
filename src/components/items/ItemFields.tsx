"use client";

import { AiDescriptionButton } from "@/components/items/AiDescriptionButton";
import { SuggestTagsButton, TagSuggestionList, useTagSuggestions } from "@/components/items/AiTagSuggestions";
import { CodeEditor } from "@/components/items/CodeEditor";
import { ItemFormField as Field } from "@/components/items/ItemFormField";
import { LanguageSelect } from "@/components/items/LanguageSelect";
import { MarkdownEditor } from "@/components/items/MarkdownEditor";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { editableItemFields, usesCodeEditor } from "@/lib/constants/item-types";
import { appendTag } from "@/lib/tags";

// Raw form values; tags are the comma-separated text as typed.
export interface ItemFieldValues {
  title: string;
  description: string;
  content: string;
  language: string;
  url: string;
  tags: string;
}

export type ItemFieldName = keyof ItemFieldValues;

interface ItemFieldsProps {
  typeName: string;
  values: ItemFieldValues;
  onChange: (field: ItemFieldName, value: string) => void;
  errors: Partial<Record<ItemFieldName, string>>;
  // Prefix for input ids (from useId), so labels and error messages link to their inputs.
  formId: string;
  autoFocusTitle?: boolean;
  // Uploaded file's name (file and image items), used by the AI description.
  fileName?: string | null;
}

// Id of a form field's input; its error message uses the same id with an "-error" suffix.
export function itemFieldId(formId: string, name: string): string {
  return `${formId}-${name}`;
}

// The editable item fields shared by the create and edit forms. Which ones show depends on the type.
export function ItemFields({ typeName, values, onChange, errors, formId, autoFocusTitle, fileName }: ItemFieldsProps) {
  const fields = editableItemFields(typeName);
  const tagSuggestions = useTagSuggestions(typeName, values);
  const fieldId = (name: ItemFieldName) => itemFieldId(formId, name);
  const errorId = (name: ItemFieldName) => (errors[name] ? `${fieldId(name)}-error` : undefined);
  const inputProps = (name: ItemFieldName) => ({
    id: fieldId(name),
    value: values[name],
    onChange: (event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => onChange(name, event.target.value),
    ...(errors[name] ? { "aria-invalid": true, "aria-describedby": errorId(name) } : {}),
  });

  return (
    <>
      <Field id={fieldId("title")} label="Title" error={errors.title}>
        <Input {...inputProps("title")} required autoFocus={autoFocusTitle} />
      </Field>

      <Field
        id={fieldId("description")}
        label="Description"
        error={errors.description}
        action={
          <AiDescriptionButton
            typeName={typeName}
            values={values}
            fileName={fileName}
            onGenerated={(description) => onChange("description", description)}
          />
        }
      >
        <Textarea {...inputProps("description")} rows={2} />
      </Field>

      {fields.language && (
        <Field id={fieldId("language")} label="Language" error={errors.language}>
          <LanguageSelect
            id={fieldId("language")}
            value={values.language}
            onChange={(value) => onChange("language", value)}
            invalid={Boolean(errors.language)}
            describedBy={errorId("language")}
          />
        </Field>
      )}

      {fields.content && (
        <Field id={fieldId("content")} label="Content" error={errors.content}>
          {usesCodeEditor(typeName) ? (
            <CodeEditor
              value={values.content}
              onChange={(value) => onChange("content", value)}
              language={values.language}
              ariaLabel="Content"
              invalid={Boolean(errors.content)}
            />
          ) : (
            <MarkdownEditor
              id={fieldId("content")}
              value={values.content}
              onChange={(value) => onChange("content", value)}
              invalid={Boolean(errors.content)}
              describedBy={errorId("content")}
            />
          )}
        </Field>
      )}

      {fields.url && (
        <Field id={fieldId("url")} label="URL" error={errors.url}>
          <Input {...inputProps("url")} type="url" placeholder="https://" required />
        </Field>
      )}

      <Field
        id={fieldId("tags")}
        label="Tags"
        error={errors.tags}
        action={<SuggestTagsButton suggestions={tagSuggestions} />}
      >
        <Input {...inputProps("tags")} placeholder="react, hooks, auth" />
        <p className="text-xs text-muted-foreground">Separate tags with commas.</p>
        <TagSuggestionList
          suggestions={tagSuggestions}
          onAccept={(tag) => onChange("tags", appendTag(values.tags, tag))}
        />
      </Field>
    </>
  );
}
