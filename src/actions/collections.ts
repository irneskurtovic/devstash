"use server";

import { auth } from "@/auth";
import {
  createCollection as createCollectionRecord,
  getCollectionOptions as getCollectionOptionsRecord,
} from "@/lib/db/collections";
import { firstIssueMessage, firstIssuePerField } from "@/lib/validations/errors";
import { createCollectionSchema, type CreateCollectionInput } from "@/lib/validations/collections";
import type { CollectionOption, CollectionSummary } from "@/types/collection";

export type CreateCollectionFieldErrors = Partial<Record<keyof CreateCollectionInput, string>>;

export interface CreateCollectionResult {
  success: boolean;
  data: CollectionSummary | null;
  error: string | null;
  fieldErrors?: CreateCollectionFieldErrors;
}

function failure(error: string, fieldErrors?: CreateCollectionFieldErrors): CreateCollectionResult {
  return { success: false, data: null, error, fieldErrors };
}

export async function createCollection(data: CreateCollectionInput): Promise<CreateCollectionResult> {
  const session = await auth();
  if (!session?.user?.id) return failure("You're not signed in.");

  const parsed = createCollectionSchema.safeParse(data);
  if (!parsed.success) {
    return failure(
      firstIssueMessage(parsed.error),
      firstIssuePerField<keyof CreateCollectionInput>(parsed.error, ["name", "description"]),
    );
  }

  try {
    const collection = await createCollectionRecord(parsed.data);
    return { success: true, data: collection, error: null };
  } catch (error) {
    console.error("Creating collection failed", error);
    return failure("Couldn't create the collection. Please try again.");
  }
}

export interface CollectionOptionsResult {
  success: boolean;
  data: CollectionOption[] | null;
  error: string | null;
}

// The current user's collections, by name, for the item form's collection picker.
export async function getCollectionOptions(): Promise<CollectionOptionsResult> {
  const session = await auth();
  if (!session?.user?.id) return { success: false, data: null, error: "You're not signed in." };

  try {
    const collections = await getCollectionOptionsRecord();
    return { success: true, data: collections, error: null };
  } catch (error) {
    console.error("Loading collections failed", error);
    return { success: false, data: null, error: "Couldn't load your collections." };
  }
}
