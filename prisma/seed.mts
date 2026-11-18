// Seeds system item types, plus (only when SEED_DEMO=true) a demo user with sample collections and items.
// The demo user gets no stored password (any old hash is cleared); the owner signs in with DEMO_ADMIN_PASSWORD.
// SEED_DEMO wipes and recreates the showcase content, so keep it to development.
// Idempotent: system types are upserted, and the demo user's content is wiped and recreated on every run.
// .mts because the generated Prisma Client is ESM and the project is not "type": "module".
import "dotenv/config";
import { PrismaNeon } from "@prisma/adapter-neon";

import { PrismaClient } from "../src/generated/prisma/client";
import { SYSTEM_ITEM_TYPES } from "../src/lib/constants/item-types";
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

function contentTypeOf(type: SeedItem["type"]) {
  return SYSTEM_ITEM_TYPES.find((t) => t.name === type)!.contentType;
}

async function createItem(userId: string, collectionId: string, item: SeedItem) {
  const { type, tags, lastUsedHoursAgo, ...fields } = item;
  await prisma.item.create({
    data: {
      ...fields,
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
}

async function seedCollections(userId: string) {
  let itemCount = 0;
  for (const { items, ...collection } of SEED_COLLECTIONS) {
    const { id: collectionId } = await prisma.collection.create({ data: { ...collection, userId } });
    for (const item of items) {
      await createItem(userId, collectionId, item);
      itemCount++;
    }
  }
  console.log(`Seeded ${SEED_COLLECTIONS.length} collections with ${itemCount} items`);
}

try {
  await seedSystemItemTypes();
  if (process.env.SEED_DEMO === "true") {
    const userId = await seedDemoUser();
    await seedCollections(userId);
  } else {
    console.log("Skipped demo data (set SEED_DEMO=true to seed it)");
  }
} finally {
  await prisma.$disconnect();
}
