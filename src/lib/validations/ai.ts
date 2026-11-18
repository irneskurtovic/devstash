import { z } from "zod";

import { CODE_EDITOR_ITEM_TYPES } from "@/lib/constants/item-types";
import { ITEM_FIELD_LIMITS } from "@/lib/validations/items";

const optional = (max: number) => z.string().max(max).nullish();
const TITLE_REQUIRED = "Add a title first";

// Draft item fields sent to AI features (works for unsaved items too). Same limits as items.
const draftItemFields = {
  typeName: optional(50),
  content: optional(ITEM_FIELD_LIMITS.content),
  url: optional(ITEM_FIELD_LIMITS.url),
  language: optional(ITEM_FIELD_LIMITS.language),
  tags: z.array(z.string().max(ITEM_FIELD_LIMITS.tagLength)).max(ITEM_FIELD_LIMITS.tags).default([]),
};

export const autoTagsSchema = z.object({
  ...draftItemFields,
  title: z.string().trim().min(1, TITLE_REQUIRED).max(ITEM_FIELD_LIMITS.title),
  description: optional(ITEM_FIELD_LIMITS.description),
});

export type AutoTagsInput = z.input<typeof autoTagsSchema>;

// The current description isn't sent, so the model writes a fresh one. Files may only have a name.
export const aiDescriptionSchema = z
  .object({
    ...draftItemFields,
    title: z.string().trim().max(ITEM_FIELD_LIMITS.title).nullish(),
    fileName: z.string().trim().max(255).nullish(),
  })
  .refine((item) => Boolean(item.title || item.fileName), { message: TITLE_REQUIRED, path: ["title"] });

export type AiDescriptionInput = z.input<typeof aiDescriptionSchema>;

// Explain is only offered for code: snippets and commands.
export const explainCodeSchema = z.object({
  typeName: z.enum(CODE_EDITOR_ITEM_TYPES, "Only snippets and commands can be explained."),
  title: z.string().trim().max(ITEM_FIELD_LIMITS.title).nullish(),
  language: optional(ITEM_FIELD_LIMITS.language),
  content: z.string().max(ITEM_FIELD_LIMITS.content).refine((code) => code.trim().length > 0, "There's no code to explain."),
});

// Callers pass the item's type name as-is; the schema rejects anything but snippet/command.
export type ExplainCodeInput = Omit<z.input<typeof explainCodeSchema>, "typeName"> & { typeName: string };

export type ExplainCodeData = z.output<typeof explainCodeSchema>;
