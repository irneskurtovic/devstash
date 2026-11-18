// Deletes every user except the demo user, along with all their content
// (items, collections, tags, custom item types, accounts, sessions, verification tokens).
// Dry run by default; pass --confirm to actually delete.
// Run with: npx tsx scripts/delete-users.ts [--confirm]
import "dotenv/config"; // Prisma 7 does not load .env on its own.
import { PrismaNeon } from "@prisma/adapter-neon";

import { PrismaClient } from "../src/generated/prisma/client";
import { DEMO_USER_EMAIL as KEEP_EMAIL } from "../src/lib/demo-account";

const connectionString = process.env.DATABASE_URL;
if (!connectionString) {
  console.error("DATABASE_URL is not set. Add it to .env.");
  process.exit(1);
}

const confirm = process.argv.includes("--confirm");
const prisma = new PrismaClient({ adapter: new PrismaNeon({ connectionString }) });

async function main() {
  console.log(`Database host: ${new URL(connectionString!).hostname}`);

  const keepUser = await prisma.user.findUnique({ where: { email: KEEP_EMAIL }, select: { id: true } });
  if (!keepUser) {
    console.error(`${KEEP_EMAIL} not found. Aborting so this doesn't wipe every user.`);
    process.exit(1);
  }

  const users = await prisma.user.findMany({
    where: { id: { not: keepUser.id } },
    select: {
      id: true,
      email: true,
      _count: { select: { items: true, collections: true, tags: true, itemTypes: true, accounts: true } },
    },
    orderBy: { createdAt: "asc" },
  });

  if (users.length === 0) {
    console.log(`Nothing to delete: ${KEEP_EMAIL} is the only user.`);
    return;
  }

  console.log(`\n${users.length} user(s) to delete (keeping ${KEEP_EMAIL}):`);
  for (const { email, _count } of users) {
    console.log(
      `  - ${email}: ${_count.items} items, ${_count.collections} collections, ${_count.tags} tags, ` +
        `${_count.itemTypes} custom types, ${_count.accounts} linked accounts`,
    );
  }

  if (!confirm) {
    console.log("\nDry run: nothing was deleted. Re-run with --confirm to delete.");
    return;
  }

  const userIds = users.map((user) => user.id);
  const emails = users.map((user) => user.email);

  const [items, , , verificationTokens, deletedUsers] = await prisma.$transaction([
    // Items first: they restrict deletion of their item type, which would otherwise block custom types.
    prisma.item.deleteMany({ where: { userId: { in: userIds } } }),
    prisma.collection.deleteMany({ where: { userId: { in: userIds } } }),
    prisma.tag.deleteMany({ where: { userId: { in: userIds } } }),
    // Not linked to users by a foreign key, so they don't cascade.
    prisma.verificationToken.deleteMany({ where: { identifier: { in: emails } } }),
    // Cascades to accounts, sessions and custom item types.
    prisma.user.deleteMany({ where: { id: { in: userIds } } }),
  ]);

  console.log(
    `\n✔ Deleted ${deletedUsers.count} user(s), ${items.count} item(s) and ${verificationTokens.count} verification token(s).`,
  );
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
