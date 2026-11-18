import { fileURLToPath } from "node:url";

import { defineConfig } from "vitest/config";

// Unit tests for server actions, utilities and API route handlers (no component tests), so everything runs in Node.
export default defineConfig({
  resolve: {
    // `@/*` from tsconfig.json.
    tsconfigPaths: true,
    alias: {
      // `server-only` throws outside a React Server Components bundle; use its no-op build in tests.
      "server-only": fileURLToPath(new URL("./node_modules/server-only/empty.js", import.meta.url)),
    },
  },
  test: {
    environment: "node",
    include: ["src/**/*.test.ts"],
    restoreMocks: true,
    unstubEnvs: true,
  },
});
