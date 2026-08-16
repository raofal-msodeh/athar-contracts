/** Test topology: repository-root tests exercise the shared engine and local CLI independently of Vite's client root. */
import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    include: ["tests/**/*.test.ts"],
    environment: "node",
    testTimeout: 15_000,
  },
});
