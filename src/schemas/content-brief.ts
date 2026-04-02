// ============================================
// Chapter 04: Structured Output - Type-Safe Agent Responses
// File: src/schemas/content-brief.ts
// ============================================
//
// Zod schemas for structured content briefs.
// These schemas serve dual purpose:
// 1. Runtime validation — ensures the LLM output matches the expected shape
// 2. TypeScript types — `z.infer<typeof schema>` gives you compile-time types
//
// This schema will be reused across many chapters as the foundation
// for content generation in the SaaS.

import { z } from "zod";

/**
 * Content Brief Schema
 *
 * Defines the structure of a content brief — the "blueprint" for
 * generating a social media post. The LLM must return data matching
 * this exact shape when using structured output.
 */
export const contentBriefSchema = z.object({
  title: z.string().describe("A catchy title for the content piece"),

  hook: z
    .string()
    .describe(
      "The opening line or hook — the first thing the audience sees. " +
        "Should grab attention in the first 3 seconds."
    ),

  keyPoints: z
    .array(z.string())
    .min(3)
    .max(7)
    .describe("Main talking points or ideas to cover in the content"),

  hashtags: z
    .array(z.string())
    .min(3)
    .max(10)
    .describe("Recommended hashtags including the # prefix"),

  estimatedEngagement: z
    .number()
    .min(1)
    .max(10)
    .describe(
      "Predicted engagement score from 1-10, based on topic relevance, " +
        "timing, and platform fit"
    ),

  tone: z
    .enum([
      "professional",
      "casual",
      "humorous",
      "inspirational",
      "educational",
      "provocative",
    ])
    .describe("The recommended tone for this content"),

  contentType: z
    .enum(["thread", "carousel", "reel", "story", "post", "article"])
    .describe("The recommended content format for the platform"),

  targetAudience: z
    .string()
    .describe("Brief description of who this content is for"),

  callToAction: z
    .string()
    .describe("The CTA — what do you want the audience to do after seeing this?"),
});

/**
 * TypeScript type inferred from the Zod schema.
 * Use this type when you need to reference the content brief shape in code.
 *
 * Example:
 * ```typescript
 * function displayBrief(brief: ContentBrief) { ... }
 * ```
 */
export type ContentBrief = z.infer<typeof contentBriefSchema>;
