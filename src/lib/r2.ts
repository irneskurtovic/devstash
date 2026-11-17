import "server-only";

import { randomUUID } from "node:crypto";

import {
  DeleteObjectCommand,
  GetObjectCommand,
  HeadObjectCommand,
  NoSuchKey,
  NotFound,
  PutObjectCommand,
  S3Client,
} from "@aws-sdk/client-s3";

import { fileExtension, isUploadItemType, type UploadItemType } from "@/lib/file-uploads";

// Cloudflare R2 (S3-compatible). Objects live under users/<userId>/<uuid><ext>.

let client: S3Client | null = null;

function r2Config() {
  const { R2_ACCOUNT_ID, R2_ACCESS_KEY_ID, R2_SECRET_ACCESS_KEY, R2_BUCKET_NAME } = process.env;
  if (!R2_ACCOUNT_ID || !R2_ACCESS_KEY_ID || !R2_SECRET_ACCESS_KEY || !R2_BUCKET_NAME) {
    throw new Error("Cloudflare R2 is not configured (R2_ACCOUNT_ID, R2_ACCESS_KEY_ID, R2_SECRET_ACCESS_KEY, R2_BUCKET_NAME).");
  }
  return {
    accountId: R2_ACCOUNT_ID,
    accessKeyId: R2_ACCESS_KEY_ID,
    secretAccessKey: R2_SECRET_ACCESS_KEY,
    bucket: R2_BUCKET_NAME,
  };
}

function r2() {
  const config = r2Config();
  client ??= new S3Client({
    region: "auto",
    endpoint: `https://${config.accountId}.r2.cloudflarestorage.com`,
    credentials: { accessKeyId: config.accessKeyId, secretAccessKey: config.secretAccessKey },
  });
  return { client, bucket: config.bucket };
}

const KEY_PATTERN = /^users\/([^/]+)\/[0-9a-f-]{36}(\.[a-z0-9]+)?$/;

// New, unguessable object key for a user's upload; keeps the original extension.
export function buildFileKey(userId: string, fileName: string): string {
  return `users/${userId}/${randomUUID()}${fileExtension(fileName)}`;
}

// True only for keys this app generated for the given user.
export function isOwnedFileKey(userId: string, key: string): boolean {
  const match = KEY_PATTERN.exec(key);
  return match !== null && match[1] === userId;
}

export interface StoredFileInfo {
  fileName: string;
  fileSize: number;
  contentType: string;
  itemType: UploadItemType;
}

interface PutFileInput {
  key: string;
  body: Uint8Array;
  contentType: string;
  fileName: string;
  itemType: UploadItemType;
}

export async function putFile({ key, body, contentType, fileName, itemType }: PutFileInput): Promise<void> {
  const { client, bucket } = r2();
  await client.send(
    new PutObjectCommand({
      Bucket: bucket,
      Key: key,
      Body: body,
      ContentType: contentType,
      ContentLength: body.byteLength,
      // Metadata travels as HTTP headers, so the original name is URI-encoded.
      Metadata: { "file-name": encodeURIComponent(fileName), "item-type": itemType },
    }),
  );
}

function isMissing(error: unknown): boolean {
  return error instanceof NotFound || error instanceof NoSuchKey;
}

function toFileInfo(output: {
  ContentLength?: number;
  ContentType?: string;
  Metadata?: Record<string, string>;
}): StoredFileInfo | null {
  const itemType = output.Metadata?.["item-type"] ?? "";
  const encodedName = output.Metadata?.["file-name"];
  if (!isUploadItemType(itemType) || !encodedName || output.ContentLength === undefined) return null;
  return {
    fileName: decodeURIComponent(encodedName),
    fileSize: output.ContentLength,
    contentType: output.ContentType ?? "application/octet-stream",
    itemType,
  };
}

// Size, name and type recorded at upload; null if the object doesn't exist.
export async function getFileInfo(key: string): Promise<StoredFileInfo | null> {
  const { client, bucket } = r2();
  try {
    return toFileInfo(await client.send(new HeadObjectCommand({ Bucket: bucket, Key: key })));
  } catch (error) {
    if (isMissing(error)) return null;
    throw error;
  }
}

export interface StoredFile {
  body: ReadableStream;
  contentType: string;
  size: number | undefined;
}

// Object contents as a web stream; null if the object doesn't exist.
export async function getFile(key: string): Promise<StoredFile | null> {
  const { client, bucket } = r2();
  try {
    const output = await client.send(new GetObjectCommand({ Bucket: bucket, Key: key }));
    if (!output.Body) return null;
    return {
      body: output.Body.transformToWebStream(),
      contentType: output.ContentType ?? "application/octet-stream",
      size: output.ContentLength,
    };
  } catch (error) {
    if (isMissing(error)) return null;
    throw error;
  }
}

// Deleting a missing object succeeds in S3/R2, so this is safe to retry.
export async function deleteFile(key: string): Promise<void> {
  const { client, bucket } = r2();
  await client.send(new DeleteObjectCommand({ Bucket: bucket, Key: key }));
}
