// ============================================
// Chapter 17: Database Layer
// File: src/db/schema/organizations.ts
// ============================================
//
// Organizations table — the multi-tenant boundary.
// Each organization represents an agency client in the SaaS.

import { pgTable, text, timestamp, uuid } from "drizzle-orm/pg-core";

export const organizations = pgTable("organizations", {
  id: uuid("id").defaultRandom().primaryKey(),
  name: text("name").notNull(),
  slug: text("slug").notNull().unique(),
  plan: text("plan").notNull().default("free"), // free, pro, enterprise
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});
