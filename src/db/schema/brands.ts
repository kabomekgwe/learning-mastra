// ============================================
// Chapter 17: Database Layer
// File: src/db/schema/brands.ts
// ============================================

import { pgTable, text, timestamp, uuid, jsonb } from "drizzle-orm/pg-core";
import { organizations } from "./organizations.js";

export const brands = pgTable("brands", {
  id: uuid("id").defaultRandom().primaryKey(),
  orgId: uuid("org_id")
    .references(() => organizations.id)
    .notNull(),
  name: text("name").notNull(),
  industry: text("industry"),
  tone: text("tone"), // professional, casual, humorous, etc.
  targetAudience: text("target_audience"),
  brandValues: jsonb("brand_values").$type<string[]>(),
  avoidTopics: jsonb("avoid_topics").$type<string[]>(),
  preferredHashtags: jsonb("preferred_hashtags").$type<string[]>(),
  platforms: jsonb("platforms").$type<string[]>(),
  voiceProfile: jsonb("voice_profile").$type<Record<string, unknown>>(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});
