import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

export default defineConfig({
  resolve: {
    alias: { "@": fileURLToPath(new URL("./", import.meta.url)) },
  },
  test: {
    include: ["tests/**/*.test.ts"],
    environment: "node",
    // Integrační testy startují PostgreSQL v Dockeru, to chvíli trvá.
    testTimeout: 30_000,
    hookTimeout: 180_000,
    fileParallelism: false,
  },
});
