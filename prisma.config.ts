// Prisma 7 no longer loads .env automatically.
import "dotenv/config";
import { defineConfig } from "prisma/config";

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
    // Prisma 7 never runs this automatically; use `npx prisma db seed`.
    seed: "tsx prisma/seed.mts",
  },
  datasource: {
    // The CLI (migrations) uses Neon's direct, non-pooled connection.
    // The app connects through the pooled DATABASE_URL in src/lib/prisma.ts.
    // process.env (not env()) so `prisma generate` works where no database URL is set, e.g. CI.
    url: process.env.DIRECT_URL,
  },
});
