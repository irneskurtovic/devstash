// Read-only database check: connection, migrations, row counts, system item types and seeded demo data.
// Run with: npm run db:test
import "dotenv/config"; // Prisma 7 does not load .env on its own.
import { PrismaNeon } from "@prisma/adapter-neon";

import { PrismaClient } from "../src/generated/prisma/client";
import { DEMO_USER_EMAIL as DEMO_EMAIL } from "../src/lib/demo-account";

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

async function checkDemoUser() {
  const user = await prisma.user.findUnique({ where: { email: DEMO_EMAIL } });
  if (!user) {
    console.log(`\n✖ Demo user ${DEMO_EMAIL} not found. Run: npx prisma db seed`);
    return null;
  }
  console.log(`\n✔ Demo user: ${user.name} <${user.email}>`);
  console.log(`  Pro: ${user.isPro}  Email verified: ${user.emailVerified?.toISOString() ?? "no"}`);
  // Sign-in uses DEMO_ADMIN_PASSWORD; a stored hash is ignored and cleared by re-seeding.
  console.log(`  Stored password: ${user.password ? "yes (ignored; re-seed to clear)" : "none ✔"}`);
  console.log(`  DEMO_ADMIN_PASSWORD set: ${process.env.DEMO_ADMIN_PASSWORD ? "yes" : "no (demo sign-in disabled)"}`);
  return user.id;
}

function formatItemFlags(item: { isFavorite: boolean; isPinned: boolean; lastUsedAt: Date | null }) {
  const flags: string[] = [];
  if (item.isPinned) flags.push("pinned");
  if (item.isFavorite) flags.push("favorite");
  if (item.lastUsedAt) flags.push(`used ${item.lastUsedAt.toISOString().slice(0, 16).replace("T", " ")}`);
  return flags.length ? ` (${flags.join(", ")})` : "";
}

async function checkDemoCollections(userId: string) {
  const collections = await prisma.collection.findMany({
    where: { userId },
    orderBy: { createdAt: "asc" },
    include: {
      items: {
        orderBy: { addedAt: "asc" },
        include: { item: { include: { itemType: true, tags: { include: { tag: true } } } } },
      },
    },
  });
  console.log(`\n✔ Demo collections: ${collections.length}`);
  for (const c of collections) {
    console.log(`\n  ${c.name}${c.isFavorite ? " ★" : ""} — ${c.description ?? ""} [${c.items.length} items]`);
    for (const { item } of c.items) {
      const preview = item.url ?? item.content?.split("\n")[0] ?? (item.fileName ? `${item.fileName} (${item.fileSize} bytes)` : "");
      const tags = item.tags.map((t) => `#${t.tag.name}`).join(" ");
      console.log(`    ${item.itemType.name.padEnd(8)} ${item.title}${formatItemFlags(item)}`);
      console.log(`             ${preview}  ${tags}`);
    }
  }
}

async function checkDemoSummary(userId: string) {
  const [items, pinned, favorites, tags] = await Promise.all([
    prisma.item.count({ where: { userId } }),
    prisma.item.count({ where: { userId, isPinned: true } }),
    prisma.item.count({ where: { userId, isFavorite: true } }),
    prisma.tag.count({ where: { userId } }),
  ]);
  console.log(`\n✔ Demo totals: ${items} items, ${pinned} pinned, ${favorites} favorite, ${tags} tags`);
}

async function main() {
  await checkConnection();
  await checkMigrations();
  await checkRowCounts();
  await checkSystemItemTypes();
  const demoUserId = await checkDemoUser();
  if (demoUserId) {
    await checkDemoCollections(demoUserId);
    await checkDemoSummary(demoUserId);
  }
  console.log("\nDatabase test passed.");
}

main()
  .catch((error: unknown) => {
    console.error("\n✖ Database test failed:", error instanceof Error ? error.message : error);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
