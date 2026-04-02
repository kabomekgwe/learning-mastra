// ============================================
// Chapter 17: Database Layer
// File: src/db/schema/content.ts
// ============================================

import { pgTable, text, timestamp, uuid, integer, jsonb, pgEnum } from "drizzle-orm/pg-core";
import { brands } from "./brands.js";
import { users } from "./users.js";

export const contentStatusEnum = pgEnum("content_status", [
  "draft",
  "in_review",
  "approved",
  "scheduled",
  "published",
  "rejected",
]);

export const contentItems = pgTable("content_items", {
  id: uuid("id").defaultRandom().primaryKey(),
  brandId: uuid("brand_id")
    .references(() => brands.id)
    .notNull(),
  createdBy: uuid("created_by").references(() => users.id),
  platform: text("platform").notNull(), // twitter, instagram, linkedin, tiktok
  contentType: text("content_type").notNull(), // thread, carousel, reel, post, article
  title: text("title"),
  body: text("body").notNull(),
  hashtags: jsonb("hashtags").$type<string[]>(),
  status: contentStatusEnum("status").notNull().default("draft"),
  qualityScore: integer("quality_score"),
  engagementScore: integer("engagement_score"),
  feedback: jsonb("feedback").$type<string[]>(),
  metadata: jsonb("metadata").$type<Record<string, unknown>>(),
  publishedAt: timestamp("published_at"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});
