import { defineConfig } from "vitest/config";
import { createRequire } from "node:module";
import path from "node:path";

const require = createRequire(import.meta.url);
const serverOnlyMain = require.resolve("server-only");
const serverOnlyEmpty = path.join(path.dirname(serverOnlyMain), "empty.js");

process.env.WP_GRAPHQL_ENDPOINT ??= "http://localhost/graphql";
process.env.WP_GRAPHQL_REVALIDATE ??= "60";
process.env.WP_GRAPHQL_TIMEOUT_MS ??= "8000";

export default defineConfig({
  resolve: {
    alias: {
      "server-only": serverOnlyEmpty,
      "@": path.resolve(__dirname, "src"),
    },
  },
  test: {
    environment: "jsdom",
    include: ["src/**/*.{test,spec}.{ts,tsx}"],
  },
});
