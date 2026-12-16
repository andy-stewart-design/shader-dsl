import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    clearMocks: true,
    environment: "node",
    include: [
      "test/**/*.test.ts",
      "test/**/*.test.tsx",
      "src/**/__tests__/**/*.test.{ts,tsx}",
    ],
    passWithNoTests: false,
  },
});
