import { NextResponse } from "next/server";

import { auth } from "@/auth";
import { errorResponse } from "@/lib/api-response";
import { PLAN_MESSAGES } from "@/lib/constants/plan";
import { getCurrentItemOwnerId } from "@/lib/db/items";
import { isProUser } from "@/lib/db/plan";
import { UPLOAD_CONSTRAINTS, isUploadItemType, uploadContentType, validateUpload } from "@/lib/file-uploads";
import { buildFileKey, putFile } from "@/lib/r2";
import { rateLimit, rateLimitMessage, retryAfterSeconds } from "@/lib/rate-limit";
import type { UploadResultData } from "@/types/upload";

// Room for the multipart boundaries and the other form fields.
const MULTIPART_OVERHEAD = 64 * 1024;

// Stores a file or image in R2 under the current user's prefix. The returned key is then passed
// to the createItem server action, which re-reads the object's size and name from R2.
export async function POST(request: Request) {
  const session = await auth();
  if (!session?.user?.id) return errorResponse("Unauthorized", 401);

  // Checked before the rate limit, so Free users' attempts don't use up the quota.
  let isPro: boolean;
  try {
    isPro = await isProUser(session.user.id);
  } catch (error) {
    console.error("Loading the user's plan failed", error);
    return errorResponse("Upload failed. Please try again.", 500);
  }
  if (!isPro) return errorResponse(PLAN_MESSAGES.uploadsRequirePro, 403);

  const { success: allowed, reset } = await rateLimit("upload", session.user.id);
  if (!allowed) {
    return errorResponse(rateLimitMessage(reset), 429, { "Retry-After": String(retryAfterSeconds(reset)) });
  }

  // The size is checked before the body is read, so a missing length (e.g. a chunked body) is refused
  // rather than buffered unchecked. Browsers always send it for FormData uploads.
  const lengthHeader = request.headers.get("content-length");
  if (!lengthHeader || !/^\d+$/.test(lengthHeader)) return errorResponse("Invalid upload.", 411);
  if (Number(lengthHeader) > UPLOAD_CONSTRAINTS.file.maxBytes + MULTIPART_OVERHEAD) {
    return errorResponse("File is too large.", 413);
  }

  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return errorResponse("Invalid upload.", 400);
  }

  const typeName = form.get("type");
  const file = form.get("file");
  if (typeof typeName !== "string" || !isUploadItemType(typeName)) {
    return errorResponse("Choose a file or image item type.", 400);
  }
  if (!(file instanceof File)) return errorResponse("Choose a file to upload.", 400);

  const validationError = validateUpload(typeName, file);
  if (validationError) return errorResponse(validationError, 400);

  try {
    const userId = await getCurrentItemOwnerId();
    const key = buildFileKey(userId, file.name);
    await putFile({
      key,
      body: new Uint8Array(await file.arrayBuffer()),
      contentType: uploadContentType(typeName, file.name) ?? "application/octet-stream",
      fileName: file.name,
      itemType: typeName,
    });
    const data: UploadResultData = { key, fileName: file.name, fileSize: file.size };
    return NextResponse.json({ success: true, data, error: null }, { status: 201 });
  } catch (error) {
    console.error("Upload to R2 failed", error);
    return errorResponse("Upload failed. Please try again.", 500);
  }
}
