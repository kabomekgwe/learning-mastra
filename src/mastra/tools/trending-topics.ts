// ============================================
// Chapter 03: Tools - Giving Agents Real-World Capabilities
// File: src/mastra/tools/trending-topics.ts
// ============================================
//
// This tool fetches trending topics for a given social media platform.
// For now, it returns simulated data — in later chapters, we'll connect
// to real APIs (Twitter API, Instagram Graph API, etc.).
//
// KEY CONCEPTS:
// 1. createTool() — Factory function for creating Mastra tools
// 2. id — Unique identifier the LLM uses to reference this tool
// 3. description — Crucial! The LLM reads this to decide WHEN to call the tool
// 4. inputSchema — Zod schema defining what parameters the tool accepts
// 5. outputSchema — Zod schema defining what the tool returns
// 6. execute — Async function that runs when the tool is called
//
// The LLM decides whether to call a tool based on:
// - The tool's description (most important)
// - The input schema (what parameters it needs)
// - The user's message (does it match the tool's purpose?)

import { createTool } from "@mastra/core/tools";
import { z } from "zod";

/**
 * Tool: Get Trending Topics
 *
 * Returns trending topics for a specified social media platform.
 * The LLM will call this when the user asks about trends, popular topics,
 * or what's happening on a particular platform.
 *
 * IMPORTANT: The `description` is what the LLM reads to decide if this tool
 * is relevant. Be specific about what it does and when to use it.
 */
export const trendingTopicsTool = createTool({
  // The ID is how the tool is referenced internally and in logs.
  id: "get-trending-topics",

  // The description is THE MOST IMPORTANT part of a tool definition.
  // The LLM reads this to decide whether to call this tool.
  // Good descriptions answer: What does it do? When should I use it?
  description:
    "Get the current trending topics and hashtags for a specific social media platform. " +
    "Use this when the user asks about what's trending, popular topics, or current trends " +
    "on Twitter/X, Instagram, LinkedIn, or TikTok.",

  // inputSchema defines the parameters the tool accepts.
  // Uses Zod for runtime validation AND TypeScript type inference.
  // The LLM will generate JSON matching this schema.
  inputSchema: z.object({
    platform: z
      .enum(["twitter", "instagram", "linkedin", "tiktok"])
      .describe("The social media platform to get trends for"),
    category: z
      .enum(["general", "tech", "business", "entertainment", "fitness", "food"])
      .optional()
      .default("general")
      .describe("Optional category to filter trends by"),
  }),

  // outputSchema defines the shape of the tool's return value.
  // This helps the LLM understand what data it will receive back.
  outputSchema: z.object({
    platform: z.string(),
    trends: z.array(
      z.object({
        topic: z.string(),
        hashtag: z.string(),
        volume: z.number().describe("Approximate post volume in last 24h"),
        growth: z
          .number()
          .describe("Percentage growth compared to yesterday"),
      })
    ),
    fetchedAt: z.string().describe("ISO timestamp of when trends were fetched"),
  }),

  // execute is the async function that runs when the LLM calls this tool.
  // It receives the validated input data (matching inputSchema).
  // Whatever it returns must match outputSchema.
  execute: async (inputData) => {
    // In a real SaaS, this would call the Twitter API, Instagram Graph API, etc.
    // For now, we return realistic simulated data.
    // Chapter 22 will connect to real trend monitoring APIs.

    type Trend = { topic: string; hashtag: string; volume: number; growth: number };
    const trendsByPlatform: Record<string, Trend[]> = {
      twitter: [
        {
          topic: "AI Agents in Marketing",
          hashtag: "#AIMarketing",
          volume: 45200,
          growth: 23,
        },
        {
          topic: "Short-Form Video Strategy",
          hashtag: "#ReelsStrategy",
          volume: 32100,
          growth: 15,
        },
        {
          topic: "Brand Authenticity",
          hashtag: "#AuthenticBrands",
          volume: 28900,
          growth: 8,
        },
        {
          topic: "Social Commerce 2025",
          hashtag: "#SocialCommerce",
          volume: 21300,
          growth: 31,
        },
        {
          topic: "Creator Economy",
          hashtag: "#CreatorEconomy",
          volume: 19800,
          growth: 12,
        },
      ],
      instagram: [
        {
          topic: "Carousel Best Practices",
          hashtag: "#CarouselTips",
          volume: 38700,
          growth: 18,
        },
        {
          topic: "Reels Algorithm Changes",
          hashtag: "#ReelsAlgorithm",
          volume: 29400,
          growth: 42,
        },
        {
          topic: "UGC Content Strategy",
          hashtag: "#UGCStrategy",
          volume: 25100,
          growth: 9,
        },
        {
          topic: "Instagram Shopping",
          hashtag: "#InstaShop",
          volume: 22800,
          growth: 5,
        },
        {
          topic: "Aesthetic Feed Design",
          hashtag: "#FeedGoals",
          volume: 18200,
          growth: -3,
        },
      ],
      linkedin: [
        {
          topic: "B2B Content Marketing",
          hashtag: "#B2BMarketing",
          volume: 15600,
          growth: 11,
        },
        {
          topic: "Thought Leadership",
          hashtag: "#ThoughtLeadership",
          volume: 12400,
          growth: 7,
        },
        {
          topic: "AI in Business",
          hashtag: "#AIBusiness",
          volume: 31200,
          growth: 28,
        },
        {
          topic: "Remote Work Culture",
          hashtag: "#RemoteWork",
          volume: 9800,
          growth: -5,
        },
        {
          topic: "Personal Branding",
          hashtag: "#PersonalBrand",
          volume: 14300,
          growth: 16,
        },
      ],
      tiktok: [
        {
          topic: "Micro-Content Strategy",
          hashtag: "#MicroContent",
          volume: 52100,
          growth: 35,
        },
        {
          topic: "Duet Marketing",
          hashtag: "#DuetMarketing",
          volume: 28700,
          growth: 22,
        },
        {
          topic: "Sound Trends",
          hashtag: "#TrendingSound",
          volume: 67300,
          growth: 48,
        },
        {
          topic: "Day in the Life Content",
          hashtag: "#DITL",
          volume: 41200,
          growth: 14,
        },
        {
          topic: "Behind the Scenes",
          hashtag: "#BTS",
          volume: 35600,
          growth: 9,
        },
      ],
    };

    const trends = trendsByPlatform[inputData.platform] ?? trendsByPlatform.twitter!;

    return {
      platform: inputData.platform,
      trends,
      fetchedAt: new Date().toISOString(),
    };
  },
});
