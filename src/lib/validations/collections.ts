import { z } from "zod";

export const COLLECTION_FIELD_LIMITS = {
  name: 100,
  description: 2_000,
} as const;

const tooLong = (label: string, max: number) => `${label} must be at most ${max.toLocaleString("en-US")} characters`;

export const createCollectionSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "Name is required")
    .max(COLLECTION_FIELD_LIMITS.name, tooLong("Name", COLLECTION_FIELD_LIMITS.name)),
  // Empty or missing becomes null.
  description: z
    .string()
    .trim()
    .max(COLLECTION_FIELD_LIMITS.description, tooLong("Description", COLLECTION_FIELD_LIMITS.description))
    .nullish()
    .transform((value) => value || null),
});

export type CreateCollectionInput = z.input<typeof createCollectionSchema>;
export type CreateCollectionData = z.output<typeof createCollectionSchema>;

// Editing uses the same field rules as creating.
export const updateCollectionSchema = createCollectionSchema;

export type UpdateCollectionInput = z.input<typeof updateCollectionSchema>;
export type UpdateCollectionData = z.output<typeof updateCollectionSchema>;
