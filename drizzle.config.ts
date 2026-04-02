// ============================================
// Chapter 17: Database Layer
// File: drizzle.config.ts
// ============================================
//
// Drizzle Kit configuration for migrations and schema management.
// Usage:
//   npx drizzle-kit generate   — Generate migration files
//   npx drizzle-kit migrate    — Apply migrations
//   npx drizzle-kit studio     — Open visual schema editor

import { defineConfig } from "drizzle-kit";

export default defineConfig({
  schema: "./src/db/schema/index.ts",
  out: "./drizzle",
  dialect: "postgresql",
  dbCredentials: {
    url: process.env.POSTGRES_URL ?? "postgresql://postgres:postgres@localhost:5432/mastra",
  },
});
