"use server";

import type { ZodError } from "zod";

import { auth } from "@/auth";
import { ownsCollections } from "@/lib/db/collections";
import {
  createItem as createItemRecord,
  deleteItem as deleteItemRecord,
  getCurrentItemOwnerId,
  isFileKeyInUse,
  setItemFavorite as setItemFavoriteRecord,
  setItemPinned as setItemPinnedRecord,
  updateItem as updateItemRecord,
  type UploadedFile,
} from "@/lib/db/items";
import { PLAN_MESSAGES } from "@/lib/constants/plan";
import { isProUser } from "@/lib/db/plan";
import { isUploadItemType } from "@/lib/file-uploads";
import { deleteFile, getFileInfo, isOwnedFileKey } from "@/lib/r2";
import { canCreateItem } from "@/lib/usage";
import { firstIssueMessage, firstIssuePerField } from "@/lib/validations/errors";
import {
  createItemSchema,
  updateItemSchema,
  type CreateItemInput,
  type UpdateItemInput,
} from "@/lib/validations/items";
import type { FavoriteResult } from "@/types/favorites";
import type { ItemDetail, PinResult } from "@/types/item";

type FieldErrors<T> = Partial<Record<keyof T, string>>;

export type UpdateItemFieldErrors = FieldErrors<UpdateItemInput>;
export type CreateItemFieldErrors = FieldErrors<CreateItemInput>;

export interface ItemMutationResult<T> {
  success: boolean;
  data: ItemDetail | null;
  error: string | null;
  fieldErrors?: FieldErrors<T>;
}

export type UpdateItemResult = ItemMutationResult<UpdateItemInput>;
export type CreateItemResult = ItemMutationResult<CreateItemInput>;

function failure<T>(error: string, fieldErrors?: FieldErrors<T>): ItemMutationResult<T> {
  return { success: false, data: null, error, fieldErrors };
}

// Result for input that failed validation: the first message overall and per field.
function invalid<T>(error: ZodError): ItemMutationResult<T> {
  return failure(firstIssueMessage(error), firstIssuePerField<keyof T & string>(error) as FieldErrors<T>);
}

const UPLOAD_MISSING = "Upload not found. Please upload the file again.";
const COLLECTIONS_MISSING = "One or more collections could not be found.";

// Collection ids come from the client, so each must be one of the current user's collections.
async function ownsAllCollections(collectionIds: string[]): Promise<boolean> {
  if (collectionIds.length === 0) return true;
  return ownsCollections(await getCurrentItemOwnerId(), collectionIds);
}

// Checks an uploaded R2 object belongs to the current user, was uploaded as this type and isn't
// already used by another item. Size and name come from R2, not the client.
async function resolveUploadedFile(typeName: string, key: string): Promise<UploadedFile | null> {
  const userId = await getCurrentItemOwnerId();
  if (!isOwnedFileKey(userId, key)) return null;
  if (await isFileKeyInUse(key)) return null;
  const info = await getFileInfo(key);
  if (!info || info.itemType !== typeName) return null;
  return { key, fileName: info.fileName, fileSize: info.fileSize };
}

export async function createItem(data: CreateItemInput): Promise<CreateItemResult> {
  const session = await auth();
  if (!session?.user?.id) return failure("You're not signed in.");

  const parsed = createItemSchema.safeParse(data);
  if (!parsed.success) {
    return invalid<CreateItemInput>(parsed.error);
  }

  try {
    const { typeName, fileKey, collectionIds } = parsed.data;
    // The plan is the signed-in user's; the limit counts the records' owner (see getCurrentItemOwnerId).
    const isPro = await isProUser(session.user.id);
    if (isUploadItemType(typeName) && !isPro) return failure(PLAN_MESSAGES.uploadsRequirePro);
    if (!(await canCreateItem(await getCurrentItemOwnerId(), isPro))) return failure(PLAN_MESSAGES.itemLimit);

    if (!(await ownsAllCollections(collectionIds))) {
      return failure(COLLECTIONS_MISSING, { collectionIds: COLLECTIONS_MISSING });
    }

    let file: UploadedFile | undefined;
    if (isUploadItemType(typeName) && fileKey) {
      const uploaded = await resolveUploadedFile(typeName, fileKey);
      if (!uploaded) return failure(UPLOAD_MISSING, { fileKey: UPLOAD_MISSING });
      file = uploaded;
    }

    const item = await createItemRecord(parsed.data, file);
    return { success: true, data: item, error: null };
  } catch (error) {
    console.error("Creating item failed", error);
    return failure("Couldn't create the item. Please try again.");
  }
}

export async function updateItem(itemId: string, data: UpdateItemInput): Promise<UpdateItemResult> {
  const session = await auth();
  if (!session?.user?.id) return failure("You're not signed in.");

  if (typeof itemId !== "string" || itemId.length === 0) return failure("Item not found.");

  const parsed = updateItemSchema.safeParse(data);
  if (!parsed.success) {
    return invalid<UpdateItemInput>(parsed.error);
  }

  try {
    if (!(await ownsAllCollections(parsed.data.collectionIds))) {
      return failure(COLLECTIONS_MISSING, { collectionIds: COLLECTIONS_MISSING });
    }

    const item = await updateItemRecord(itemId, parsed.data);
    if (!item) return failure("Item not found.");
    return { success: true, data: item, error: null };
  } catch (error) {
    console.error("Updating item failed", error);
    return failure("Couldn't save your changes. Please try again.");
  }
}

export interface DeleteItemResult {
  success: boolean;
  data: { id: string } | null;
  error: string | null;
}

// The item is already gone at this point, so a storage failure is logged rather than reported.
async function removeStoredFile(key: string): Promise<void> {
  try {
    await deleteFile(key);
  } catch (error) {
    console.error("Deleting file from R2 failed", { key, error });
  }
}

export async function deleteItem(itemId: string): Promise<DeleteItemResult> {
  const session = await auth();
  if (!session?.user?.id) return { success: false, data: null, error: "You're not signed in." };

  if (typeof itemId !== "string" || itemId.length === 0) {
    return { success: false, data: null, error: "Item not found." };
  }

  try {
    const deleted = await deleteItemRecord(itemId);
    if (!deleted) return { success: false, data: null, error: "Item not found." };
    if (deleted.fileKey) await removeStoredFile(deleted.fileKey);
    return { success: true, data: { id: itemId }, error: null };
  } catch (error) {
    console.error("Deleting item failed", error);
    return { success: false, data: null, error: "Couldn't delete the item. Please try again." };
  }
}

// Sets (rather than flips) the flag, so a repeated or delayed request can't undo the user's choice.
export async function setItemFavorite(itemId: string, isFavorite: boolean): Promise<FavoriteResult> {
  const session = await auth();
  if (!session?.user?.id) return { success: false, data: null, error: "You're not signed in." };

  if (typeof itemId !== "string" || itemId.length === 0 || typeof isFavorite !== "boolean") {
    return { success: false, data: null, error: "Item not found." };
  }

  try {
    const updated = await setItemFavoriteRecord(itemId, isFavorite);
    if (!updated) return { success: false, data: null, error: "Item not found." };
    return { success: true, data: { id: itemId, isFavorite }, error: null };
  } catch (error) {
    console.error("Updating item favorite failed", error);
    return { success: false, data: null, error: "Couldn't update favorites. Please try again." };
  }
}

// Sets (rather than flips) the pin, so a repeated or delayed request can't undo the user's choice.
export async function toggleItemPin(itemId: string, isPinned: boolean): Promise<PinResult> {
  const session = await auth();
  if (!session?.user?.id) return { success: false, data: null, error: "You're not signed in." };

  if (typeof itemId !== "string" || itemId.length === 0 || typeof isPinned !== "boolean") {
    return { success: false, data: null, error: "Item not found." };
  }

  try {
    const updated = await setItemPinnedRecord(itemId, isPinned);
    if (!updated) return { success: false, data: null, error: "Item not found." };
    return { success: true, data: { id: itemId, isPinned }, error: null };
  } catch (error) {
    console.error("Updating item pin failed", error);
    return { success: false, data: null, error: "Couldn't update the pin. Please try again." };
  }
}
