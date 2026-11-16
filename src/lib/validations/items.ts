import { z } from "zod";

// Empty or missing text becomes null so optional fields can be cleared.
const optionalText = z
  .string()
  .trim()
  .nullish()
  .transform((value) => value || null);

// Content keeps its whitespace (code indentation); only an all-blank value is cleared.
const optionalContent = z
  .string()
  .nullish()
  .transform((value) => (value && value.trim() ? value : null));

const optionalUrl = optionalText.pipe(
  z.url({ protocol: /^https?$/, message: "Enter a valid http(s) URL" }).nullable(),
);

export const updateItemSchema = z.object({
  title: z.string().trim().min(1, "Title is required"),
  description: optionalText,
  content: optionalContent,
  url: optionalUrl,
  language: optionalText,
  tags: z
    .array(z.string().trim().min(1, "Tags can't be empty"))
    .transform((tags) => [...new Set(tags)]),
});

export type UpdateItemInput = z.input<typeof updateItemSchema>;
export type UpdateItemData = z.output<typeof updateItemSchema>;
