"use server";

import { auth } from "@/auth";
import { createCollection as createCollectionRecord } from "@/lib/db/collections";
import { firstIssueMessage, firstIssuePerField } from "@/lib/validations/errors";
import { createCollectionSchema, type CreateCollectionInput } from "@/lib/validations/collections";
import type { CollectionSummary } from "@/types/collection";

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
