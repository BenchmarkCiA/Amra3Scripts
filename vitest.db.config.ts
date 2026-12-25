import { defineConfig } from "vitest/config"
import path from "path"

/** Integration tests against a local Postgres: TEST_DATABASE_URL=postgres://... npm run test:db */
export default defineConfig({
  test: {
    include: ["__tests__/db/**/*.test.ts"],
    environment: "node",
    // Files share one database
    fileParallelism: false,
    env: { DATABASE_URL: process.env.TEST_DATABASE_URL ?? "postgres://postgres@127.0.0.1:5432/otzma_test" },
  },
  resolve: { alias: { "@": path.resolve(__dirname, ".") } },
})
