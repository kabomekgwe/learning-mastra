// ============================================
// Chapter 07: Memory Layers 3 & 4
// File: src/schemas/brand-profile.ts
// ============================================
//
// Zod schema for the brand profile — stored in Working Memory (Layer 3).
// Working Memory is structured persistent data that survives across threads.
// Think of it as the agent's "notepad" for remembering important facts.
//
// This schema defines what the agent should remember about a brand.
// The agent can read and update this data across conversations.

import { z } from "zod";

/**
 * Brand Profile Schema
 *
 * Stored in working memory — persists across all threads for a resource.
 * The agent automatically reads this before each conversation and can
 * update it when it learns new information about the brand.
 */
export const brandProfileSchema = z.object({
  brandName: z.string().optional().describe("The brand's name"),

  industry: z.string().optional().describe("Industry or niche (e.g., fitness, tech, food)"),

  tone: z
    .enum(["professional", "casual", "humorous", "inspirational", "edgy", "warm"])
    .optional()
    .describe("Primary brand voice tone"),

  targetAudience: z
    .string()
    .optional()
    .describe("Description of the target audience (demographics, interests)"),

  platforms: z
    .array(z.enum(["twitter", "instagram", "linkedin", "tiktok"]))
    .optional()
    .describe("Active social media platforms"),

  brandValues: z
    .array(z.string())
    .optional()
    .describe("Core brand values (e.g., authenticity, innovation, community)"),

  avoidTopics: z
    .array(z.string())
    .optional()
    .describe("Topics or words the brand should avoid"),

  preferredHashtags: z
    .array(z.string())
    .optional()
    .describe("Brand's go-to hashtags"),

  competitorBrands: z
    .array(z.string())
    .optional()
    .describe("Key competitors to differentiate from"),

  contentPillars: z
    .array(z.string())
    .optional()
    .describe("Main content themes or pillars (e.g., education, behind-the-scenes, tips)"),
});

export type BrandProfile = z.infer<typeof brandProfileSchema>;
