"use server";

import { z } from "zod";

import { auth } from "@/auth";
import { deleteItem as deleteItemRecord, updateItem as updateItemRecord } from "@/lib/db/items";
import { updateItemSchema, type UpdateItemInput } from "@/lib/validations/items";
import type { ItemDetail } from "@/types/item";

export type UpdateItemFieldErrors = Partial<Record<keyof UpdateItemInput, string>>;

export interface UpdateItemResult {
  success: boolean;
  data: ItemDetail | null;
  error: string | null;
  fieldErrors?: UpdateItemFieldErrors;
}

function failure(error: string, fieldErrors?: UpdateItemFieldErrors): UpdateItemResult {
  return { success: false, data: null, error, fieldErrors };
}

// First message per field, e.g. { title: "Title is required" }.
function firstFieldErrors(error: z.ZodError<UpdateItemInput>): UpdateItemFieldErrors {
  const { fieldErrors } = z.flattenError(error);
  return Object.fromEntries(
    Object.entries(fieldErrors).map(([field, messages]) => [field, (messages as string[] | undefined)?.[0]]),
  ) as UpdateItemFieldErrors;
}

export async function updateItem(itemId: string, data: UpdateItemInput): Promise<UpdateItemResult> {
  const session = await auth();
  if (!session?.user?.id) return failure("You're not signed in.");

  if (typeof itemId !== "string" || itemId.length === 0) return failure("Item not found.");

  const parsed = updateItemSchema.safeParse(data);
  if (!parsed.success) {
    return failure(parsed.error.issues[0]?.message ?? "Invalid input", firstFieldErrors(parsed.error));
  }

  try {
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

export async function deleteItem(itemId: string): Promise<DeleteItemResult> {
  const session = await auth();
  if (!session?.user?.id) return { success: false, data: null, error: "You're not signed in." };

  if (typeof itemId !== "string" || itemId.length === 0) {
    return { success: false, data: null, error: "Item not found." };
  }

  try {
    const deleted = await deleteItemRecord(itemId);
    if (!deleted) return { success: false, data: null, error: "Item not found." };
    return { success: true, data: { id: itemId }, error: null };
  } catch (error) {
    console.error("Deleting item failed", error);
    return { success: false, data: null, error: "Couldn't delete the item. Please try again." };
  }
}
