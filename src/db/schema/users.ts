// ============================================
// Chapter 17: Database Layer
// File: src/db/schema/users.ts
// ============================================

import { pgTable, text, timestamp, uuid, pgEnum } from "drizzle-orm/pg-core";
import { organizations } from "./organizations.js";

export const userRoleEnum = pgEnum("user_role", [
  "owner",
  "admin",
  "editor",
  "viewer",
]);

export const users = pgTable("users", {
  id: uuid("id").defaultRandom().primaryKey(),
  email: text("email").notNull().unique(),
  name: text("name").notNull(),
  orgId: uuid("org_id").references(() => organizations.id),
  role: userRoleEnum("role").notNull().default("editor"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});
