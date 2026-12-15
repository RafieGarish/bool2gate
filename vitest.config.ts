import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    include: ["tests/unit/**/*.test.ts"],
    coverage: {
      include: ["lib/logic/**/*.ts", "lib/layout/**/*.ts"],
      thresholds: { lines: 90, statements: 90, functions: 90, branches: 90 },
      reporter: ["text"],
    },
  },
});
