// Seeds the system item types. Idempotent: safe to run on every environment, any number of times.
// .mts because the generated Prisma Client is ESM and the project is not "type": "module".
import "dotenv/config";
import { PrismaNeon } from "@prisma/adapter-neon";

import { PrismaClient } from "../src/generated/prisma/client";
import { SYSTEM_ITEM_TYPES } from "../src/lib/constants/item-types";

const connectionString = process.env.DATABASE_URL;
if (!connectionString) throw new Error("DATABASE_URL is not set");

const prisma = new PrismaClient({ adapter: new PrismaNeon({ connectionString }) });

async function seedSystemItemTypes() {
  for (const { name, icon, color, contentType } of SYSTEM_ITEM_TYPES) {
    // Stable ids: system types have userId = null, and Postgres treats NULLs as distinct in
    // @@unique([userId, name]), so upserting by id is what keeps this idempotent.
    const id = `system_${name}`;
    const data = { name, icon, color, contentType, isSystem: true, userId: null };
    await prisma.itemType.upsert({ where: { id }, create: { id, ...data }, update: data });
  }
  console.log(`Seeded ${SYSTEM_ITEM_TYPES.length} system item types`);
}

try {
  await seedSystemItemTypes();
} finally {
  await prisma.$disconnect();
}
