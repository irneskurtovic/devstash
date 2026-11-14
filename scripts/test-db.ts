// Read-only database check: connection, migrations, tables, row counts and system item types.
// Run with: npm run db:test
import "dotenv/config"; // Prisma 7 does not load .env on its own.
import { PrismaNeon } from "@prisma/adapter-neon";

import { PrismaClient } from "../src/generated/prisma/client";

const connectionString = process.env.DATABASE_URL;
if (!connectionString) {
  console.error("DATABASE_URL is not set. Add it to .env.");
  process.exit(1);
}

const prisma = new PrismaClient({ adapter: new PrismaNeon({ connectionString }) });

async function checkConnection() {
  const [{ version }] = await prisma.$queryRaw<{ version: string }[]>`SELECT version()`;
  const host = new URL(connectionString!).hostname;
  console.log(`✔ Connected to ${host}`);
  console.log(`  ${version.split(",")[0]}`);
}

async function checkMigrations() {
  const migrations = await prisma.$queryRaw<{ migration_name: string; finished_at: Date | null }[]>`
    SELECT migration_name, finished_at FROM _prisma_migrations ORDER BY started_at`;
  console.log(`\n✔ Migrations applied: ${migrations.length}`);
  for (const m of migrations) {
    console.log(`  ${m.finished_at ? "✔" : "✖ (not finished)"} ${m.migration_name}`);
  }
}

async function checkRowCounts() {
  const counts = {
    User: await prisma.user.count(),
    Account: await prisma.account.count(),
    Session: await prisma.session.count(),
    ItemType: await prisma.itemType.count(),
    Item: await prisma.item.count(),
    Collection: await prisma.collection.count(),
    Tag: await prisma.tag.count(),
  };
  console.log("\n✔ Row counts:");
  for (const [model, count] of Object.entries(counts)) {
    console.log(`  ${model.padEnd(12)} ${count}`);
  }
}

async function checkSystemItemTypes() {
  const types = await prisma.itemType.findMany({
    where: { isSystem: true },
    orderBy: { createdAt: "asc" },
  });
  console.log(`\n✔ System item types: ${types.length}`);
  for (const t of types) {
    console.log(`  ${t.name.padEnd(8)} ${t.icon.padEnd(11)} ${t.color}  ${t.contentType}`);
  }
  if (types.length === 0) console.log("  None found. Run: npx prisma db seed");
}

async function main() {
  await checkConnection();
  await checkMigrations();
  await checkRowCounts();
  await checkSystemItemTypes();
  console.log("\nDatabase test passed.");
}

main()
  .catch((error: unknown) => {
    console.error("\n✖ Database test failed:", error instanceof Error ? error.message : error);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
