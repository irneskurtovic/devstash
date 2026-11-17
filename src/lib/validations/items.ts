import { z } from "zod";

import { CREATABLE_ITEM_TYPES } from "@/lib/constants/item-types";
import { isUploadItemType } from "@/lib/file-uploads";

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

const itemFieldsSchema = z.object({
  title: z.string().trim().min(1, "Title is required"),
  description: optionalText,
  content: optionalContent,
  url: optionalUrl,
  language: optionalText,
  tags: z
    .array(z.string().trim().min(1, "Tags can't be empty"))
    .transform((tags) => [...new Set(tags)]),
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
