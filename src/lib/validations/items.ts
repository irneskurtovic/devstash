import { z } from "zod";

import { CREATABLE_ITEM_TYPES } from "@/lib/constants/item-types";
import { isUploadItemType } from "@/lib/file-uploads";

// Upper bounds keep a single request from storing huge rows or creating thousands of tags.
export const ITEM_FIELD_LIMITS = {
  title: 200,
  description: 2_000,
  content: 100_000,
  language: 50,
  url: 2_048,
  tags: 20,
  tagLength: 50,
  collections: 100,
} as const;

const tooLong = (label: string, max: number) => `${label} must be at most ${max.toLocaleString("en-US")} characters`;

// Empty or missing text becomes null so optional fields can be cleared.
function optionalText(label: string, max: number) {
  return z
    .string()
    .trim()
    .max(max, tooLong(label, max))
    .nullish()
    .transform((value) => value || null);
}

// Content keeps its whitespace (code indentation); only an all-blank value is cleared.
const optionalContent = z
  .string()
  .max(ITEM_FIELD_LIMITS.content, tooLong("Content", ITEM_FIELD_LIMITS.content))
  .nullish()
  .transform((value) => (value && value.trim() ? value : null));

const optionalUrl = optionalText("URL", ITEM_FIELD_LIMITS.url).pipe(
  z.url({ protocol: /^https?$/, message: "Enter a valid http(s) URL" }).nullable(),
);

const itemFieldsSchema = z.object({
  title: z
    .string()
    .trim()
    .min(1, "Title is required")
    .max(ITEM_FIELD_LIMITS.title, tooLong("Title", ITEM_FIELD_LIMITS.title)),
  description: optionalText("Description", ITEM_FIELD_LIMITS.description),
  content: optionalContent,
  url: optionalUrl,
  language: optionalText("Language", ITEM_FIELD_LIMITS.language),
  tags: z
    .array(
      z
        .string()
        .trim()
        .min(1, "Tags can't be empty")
        .max(ITEM_FIELD_LIMITS.tagLength, tooLong("Each tag", ITEM_FIELD_LIMITS.tagLength)),
    )
    .transform((tags) => [...new Set(tags)])
    .pipe(z.array(z.string()).max(ITEM_FIELD_LIMITS.tags, `Use at most ${ITEM_FIELD_LIMITS.tags} tags`)),
  // Ids of the user's collections the item belongs to; ownership is checked on the server.
  collectionIds: z
    .array(z.string().trim().min(1, "Invalid collection"))
    .max(ITEM_FIELD_LIMITS.collections, `Choose at most ${ITEM_FIELD_LIMITS.collections} collections`)
    .optional()
    .transform((ids) => [...new Set(ids ?? [])]),
});

export const updateItemSchema = itemFieldsSchema;

export const createItemSchema = itemFieldsSchema
  .extend({
    typeName: z.enum(CREATABLE_ITEM_TYPES, "Choose an item type"),
    // R2 key returned by POST /api/upload, for file and image items.
    fileKey: z.string().trim().nullish().transform((value) => value || null),
  })
  .superRefine((item, ctx) => {
    if (item.typeName === "link" && !item.url) {
      ctx.addIssue({ code: "custom", path: ["url"], message: "URL is required" });
    }
    if (isUploadItemType(item.typeName) && !item.fileKey) {
      ctx.addIssue({ code: "custom", path: ["fileKey"], message: "Upload a file first" });
    }
  });

export type UpdateItemInput = z.input<typeof updateItemSchema>;
export type UpdateItemData = z.output<typeof updateItemSchema>;
export type CreateItemInput = z.input<typeof createItemSchema>;
export type CreateItemData = z.output<typeof createItemSchema>;
