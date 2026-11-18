"use server";

import { auth } from "@/auth";
import type { z } from "zod";

import { PLAN_MESSAGES } from "@/lib/constants/plan";
import {
  createCollection as createCollectionRecord,
  deleteCollection as deleteCollectionRecord,
  getCollectionOptions as getCollectionOptionsRecord,
  setCollectionFavorite as setCollectionFavoriteRecord,
  updateCollection as updateCollectionRecord,
} from "@/lib/db/collections";
import { getCurrentItemOwnerId } from "@/lib/db/items";
import { isProUser } from "@/lib/db/plan";
import { canCreateCollection } from "@/lib/usage";
import { firstIssueMessage, firstIssuePerField } from "@/lib/validations/errors";
import {
  createCollectionSchema,
  updateCollectionSchema,
  type CreateCollectionInput,
  type UpdateCollectionInput,
} from "@/lib/validations/collections";
import type { CollectionMeta, CollectionOption, CollectionSummary } from "@/types/collection";
import type { FavoriteResult } from "@/types/favorites";

export type CollectionFieldErrors = Partial<Record<keyof CreateCollectionInput, string>>;
export type CreateCollectionFieldErrors = CollectionFieldErrors;

export interface CollectionMutationResult<T> {
  success: boolean;
  data: T | null;
  error: string | null;
  fieldErrors?: CollectionFieldErrors;
}

export type CreateCollectionResult = CollectionMutationResult<CollectionSummary>;
export type UpdateCollectionResult = CollectionMutationResult<CollectionMeta>;

const COLLECTION_FIELDS: (keyof CreateCollectionInput)[] = ["name", "description"];

function failure<T>(error: string, fieldErrors?: CollectionFieldErrors): CollectionMutationResult<T> {
  return { success: false, data: null, error, fieldErrors };
}

function invalid<T>(error: z.ZodError): CollectionMutationResult<T> {
  return failure(firstIssueMessage(error), firstIssuePerField<keyof CreateCollectionInput>(error, COLLECTION_FIELDS));
}

const isValidId = (id: unknown): id is string => typeof id === "string" && id.length > 0;

export async function createCollection(data: CreateCollectionInput): Promise<CreateCollectionResult> {
  const session = await auth();
  if (!session?.user?.id) return failure("You're not signed in.");

  const parsed = createCollectionSchema.safeParse(data);
  if (!parsed.success) return invalid(parsed.error);

  try {
    // The plan is the signed-in user's; the limit counts the records' owner (see getCurrentItemOwnerId).
    const isPro = await isProUser(session.user.id);
    if (!(await canCreateCollection(await getCurrentItemOwnerId(), isPro))) {
      return failure(PLAN_MESSAGES.collectionLimit);
    }

    const collection = await createCollectionRecord(parsed.data);
    return { success: true, data: collection, error: null };
  } catch (error) {
    console.error("Creating collection failed", error);
    return failure("Couldn't create the collection. Please try again.");
  }
}

export async function updateCollection(id: string, data: UpdateCollectionInput): Promise<UpdateCollectionResult> {
  const session = await auth();
  if (!session?.user?.id) return failure("You're not signed in.");
  if (!isValidId(id)) return failure("Collection not found.");

  const parsed = updateCollectionSchema.safeParse(data);
  if (!parsed.success) return invalid(parsed.error);

  try {
    const collection = await updateCollectionRecord(id, parsed.data);
    if (!collection) return failure("Collection not found.");
    return { success: true, data: collection, error: null };
  } catch (error) {
    console.error("Updating collection failed", error);
    return failure("Couldn't update the collection. Please try again.");
  }
}

export interface DeleteCollectionResult {
  success: boolean;
  data: { id: string } | null;
  error: string | null;
}

// Deletes the collection only; its items are kept.
export async function deleteCollection(id: string): Promise<DeleteCollectionResult> {
  const session = await auth();
  if (!session?.user?.id) return { success: false, data: null, error: "You're not signed in." };
  if (!isValidId(id)) return { success: false, data: null, error: "Collection not found." };

  try {
    const deleted = await deleteCollectionRecord(id);
    if (!deleted) return { success: false, data: null, error: "Collection not found." };
    return { success: true, data: { id }, error: null };
  } catch (error) {
    console.error("Deleting collection failed", error);
    return { success: false, data: null, error: "Couldn't delete the collection. Please try again." };
  }
}

// Sets (rather than flips) the flag, so a repeated or delayed request can't undo the user's choice.
export async function setCollectionFavorite(id: string, isFavorite: boolean): Promise<FavoriteResult> {
  const session = await auth();
  if (!session?.user?.id) return { success: false, data: null, error: "You're not signed in." };
  if (!isValidId(id) || typeof isFavorite !== "boolean") {
    return { success: false, data: null, error: "Collection not found." };
  }

  try {
    const updated = await setCollectionFavoriteRecord(id, isFavorite);
    if (!updated) return { success: false, data: null, error: "Collection not found." };
    return { success: true, data: { id, isFavorite }, error: null };
  } catch (error) {
    console.error("Updating collection favorite failed", error);
    return { success: false, data: null, error: "Couldn't update favorites. Please try again." };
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
