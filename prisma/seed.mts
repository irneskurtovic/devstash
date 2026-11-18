// Seeds system item types, plus (only when SEED_DEMO=true) the Pro demo user with the bioinformatics showcase.
// The demo user gets no stored password (any old hash is cleared); the owner signs in with DEMO_ADMIN_PASSWORD.
// SEED_DEMO wipes and recreates the showcase content. Use it freely in development; in production run it
// only as a deliberate one-off (SEED_DEMO=true npx prisma db seed with the production env) to (re)publish the showcase.
// Idempotent: system types are upserted, and the demo user's content (rows and R2 files under
// users/<demoUserId>/) is wiped and recreated on every run, so edits made as the demo admin are lost.
// File and image items upload prisma/seed-files/* to R2; without the R2_* env vars they are skipped.
// .mts because the generated Prisma Client is ESM and the project is not "type": "module".
import "dotenv/config";
import { randomUUID } from "node:crypto";
import { readFile } from "node:fs/promises";

import {
  DeleteObjectsCommand,
  ListObjectsV2Command,
  PutObjectCommand,
  S3Client,
} from "@aws-sdk/client-s3";
import { PrismaNeon } from "@prisma/adapter-neon";

import { PrismaClient } from "../src/generated/prisma/client";
import { SYSTEM_ITEM_TYPES } from "../src/lib/constants/item-types";
import { fileExtension } from "../src/lib/file-uploads";
import { DEMO_USER, SEED_COLLECTIONS, type SeedItem } from "./seed-data.mjs";

const connectionString = process.env.DATABASE_URL;
if (!connectionString) throw new Error("DATABASE_URL is not set");

const prisma = new PrismaClient({ adapter: new PrismaNeon({ connectionString }) });

const HOUR_MS = 60 * 60 * 1000;

const systemTypeId = (name: string) => `system_${name}`;

async function seedSystemItemTypes() {
  for (const { name, icon, color, contentType } of SYSTEM_ITEM_TYPES) {
    // Stable ids: system types have userId = null, and Postgres treats NULLs as distinct in
    // @@unique([userId, name]), so upserting by id is what keeps this idempotent.
    const id = systemTypeId(name);
    const data = { name, icon, color, contentType, isSystem: true, userId: null };
    await prisma.itemType.upsert({ where: { id }, create: { id, ...data }, update: data });
  }
  console.log(`Seeded ${SYSTEM_ITEM_TYPES.length} system item types`);
}

async function seedDemoUser() {
  const data = { name: DEMO_USER.name, password: null, isPro: DEMO_USER.isPro, emailVerified: new Date() };
  const user = await prisma.user.upsert({
    where: { email: DEMO_USER.email },
    create: { email: DEMO_USER.email, ...data },
    update: data,
  });

  // Start from a clean slate so re-running never duplicates content (join rows cascade).
  await prisma.item.deleteMany({ where: { userId: user.id } });
  await prisma.collection.deleteMany({ where: { userId: user.id } });
  await prisma.tag.deleteMany({ where: { userId: user.id } });

  console.log(`Seeded demo user ${user.email}`);
  return user.id;
}

// ─── R2 (own client: src/lib/r2.ts is server-only) ───

const SEED_FILES_DIR = new URL("./seed-files/", import.meta.url);

// Seed files aren't all in the upload allow-list (.fasta, .fastq, .vcf, .bed), so types are set here.
const SEED_FILE_CONTENT_TYPES: Record<string, string> = {
  ".svg": "image/svg+xml",
  ".fasta": "text/plain",
  ".fastq": "text/plain",
  ".vcf": "text/plain",
  ".bed": "text/plain",
};

interface R2 {
  client: S3Client;
  bucket: string;
}

function createR2(): R2 | null {
  const { R2_ACCOUNT_ID, R2_ACCESS_KEY_ID, R2_SECRET_ACCESS_KEY, R2_BUCKET_NAME } = process.env;
  if (!R2_ACCOUNT_ID || !R2_ACCESS_KEY_ID || !R2_SECRET_ACCESS_KEY || !R2_BUCKET_NAME) return null;
  const client = new S3Client({
    region: "auto",
    endpoint: `https://${R2_ACCOUNT_ID}.r2.cloudflarestorage.com`,
    credentials: { accessKeyId: R2_ACCESS_KEY_ID, secretAccessKey: R2_SECRET_ACCESS_KEY },
  });
  return { client, bucket: R2_BUCKET_NAME };
}

// Removes every object under users/<userId>/ (old demo uploads and files from earlier seeds).
async function deleteUserFiles(r2: R2, userId: string) {
  const prefix = `users/${userId}/`;
  let deleted = 0;
  let token: string | undefined;
  do {
    const page = await r2.client.send(
      new ListObjectsV2Command({ Bucket: r2.bucket, Prefix: prefix, ContinuationToken: token }),
    );
    const keys = (page.Contents ?? []).flatMap((o) => (o.Key ? [{ Key: o.Key }] : []));
    if (keys.length > 0) {
      await r2.client.send(new DeleteObjectsCommand({ Bucket: r2.bucket, Delete: { Objects: keys, Quiet: true } }));
      deleted += keys.length;
    }
    token = page.IsTruncated ? page.NextContinuationToken : undefined;
  } while (token);
  console.log(`Deleted ${deleted} old demo files from R2`);
}

// Same key shape and metadata as POST /api/upload, so ownership checks and downloads work.
async function uploadSeedFile(r2: R2, userId: string, type: "file" | "image", fileName: string) {
  const body = await readFile(new URL(fileName, SEED_FILES_DIR));
  const ext = fileExtension(fileName);
  const contentType = SEED_FILE_CONTENT_TYPES[ext];
  if (!contentType) throw new Error(`No content type for seed file ${fileName}`);
  const key = `users/${userId}/${randomUUID()}${ext}`;
  await r2.client.send(
    new PutObjectCommand({
      Bucket: r2.bucket,
      Key: key,
      Body: body,
      ContentType: contentType,
      ContentLength: body.byteLength,
      Metadata: { "file-name": encodeURIComponent(fileName), "item-type": type },
    }),
  );
  return { fileUrl: key, fileName, fileSize: body.byteLength };
}

// ─── Items ───

function contentTypeOf(type: SeedItem["type"]) {
  return SYSTEM_ITEM_TYPES.find((t) => t.name === type)!.contentType;
}

async function fileFields(r2: R2, userId: string, item: SeedItem) {
  if (item.type !== "file" && item.type !== "image") return {};
  if (!item.file) throw new Error(`Seed ${item.type} "${item.title}" has no file`);
  return uploadSeedFile(r2, userId, item.type, item.file);
}

async function createItem(r2: R2 | null, userId: string, collectionId: string, item: SeedItem) {
  const { type, tags, lastUsedHoursAgo, file, ...fields } = item;
  if (file && !r2) return false;
  await prisma.item.create({
    data: {
      ...fields,
      ...(r2 ? await fileFields(r2, userId, item) : {}),
      contentType: contentTypeOf(type),
      lastUsedAt: lastUsedHoursAgo === undefined ? null : new Date(Date.now() - lastUsedHoursAgo * HOUR_MS),
      userId,
      itemTypeId: systemTypeId(type),
      collections: { create: { collectionId } },
      tags: {
        create: tags.map((name) => ({
          tag: {
            connectOrCreate: {
              where: { userId_name: { userId, name } },
              create: { userId, name },
            },
          },
        })),
      },
    },
  });
  return true;
}

async function seedCollections(r2: R2 | null, userId: string) {
  let itemCount = 0;
  let skipped = 0;
  for (const { items, ...collection } of SEED_COLLECTIONS) {
    const { id: collectionId } = await prisma.collection.create({ data: { ...collection, userId } });
    for (const item of items) {
      if (await createItem(r2, userId, collectionId, item)) itemCount++;
      else skipped++;
    }
  }
  console.log(`Seeded ${SEED_COLLECTIONS.length} collections with ${itemCount} items`);
  if (skipped > 0) console.warn(`Skipped ${skipped} file/image items: R2 is not configured (R2_* env vars)`);
}

try {
  await seedSystemItemTypes();
  if (process.env.SEED_DEMO === "true") {
    const userId = await seedDemoUser();
    const r2 = createR2();
    if (r2) await deleteUserFiles(r2, userId);
    await seedCollections(r2, userId);
  } else {
    console.log("Skipped demo data (set SEED_DEMO=true to seed it)");
  }
} finally {
  await prisma.$disconnect();
}
