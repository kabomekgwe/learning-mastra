// ============================================
// Chapter 17: Database Layer
// File: src/db/schema/schedules.ts
// ============================================

import { pgTable, text, timestamp, uuid } from "drizzle-orm/pg-core";
import { contentItems } from "./content.js";

export const contentSchedules = pgTable("content_schedules", {
  id: uuid("id").defaultRandom().primaryKey(),
  contentId: uuid("content_id")
    .references(() => contentItems.id)
    .notNull(),
  scheduledAt: timestamp("scheduled_at").notNull(),
  publishedAt: timestamp("published_at"),
  status: text("status").notNull().default("pending"), // pending, published, failed, cancelled
  error: text("error"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});
