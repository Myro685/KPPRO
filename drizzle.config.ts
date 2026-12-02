import { defineConfig } from "drizzle-kit";

// Konfigurace pro drizzle-kit: ze schématu v lib/db/schema.ts generuje SQL migrace do složky drizzle/.
export default defineConfig({
  dialect: "postgresql",
  schema: "./lib/db/schema.ts",
  out: "./drizzle",
  dbCredentials: {
    url: process.env.DATABASE_URL ?? "",
  },
});
