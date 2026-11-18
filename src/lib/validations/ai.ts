import { z } from "zod";

import { ITEM_FIELD_LIMITS } from "@/lib/validations/items";

const optional = (max: number) => z.string().max(max).nullish();

// Draft item fields sent for tag suggestions (works for unsaved items too). Same limits as items.
export const autoTagsSchema = z.object({
  typeName: optional(50),
  title: z.string().trim().min(1, "Add a title first").max(ITEM_FIELD_LIMITS.title),
  description: optional(ITEM_FIELD_LIMITS.description),
  content: optional(ITEM_FIELD_LIMITS.content),
  url: optional(ITEM_FIELD_LIMITS.url),
  language: optional(ITEM_FIELD_LIMITS.language),
  tags: z.array(z.string().max(ITEM_FIELD_LIMITS.tagLength)).max(ITEM_FIELD_LIMITS.tags).default([]),
});

export type AutoTagsInput = z.input<typeof autoTagsSchema>;
