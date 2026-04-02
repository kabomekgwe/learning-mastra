// ============================================
// Chapter 03: Tools - Giving Agents Real-World Capabilities
// File: src/mastra/tools/hashtag-analyzer.ts
// ============================================
//
// This tool analyzes a hashtag's performance metrics.
// It demonstrates tools with more complex output schemas
// and how tools can provide data-driven insights to the agent.

import { createTool } from "@mastra/core/tools";
import { z } from "zod";

/**
 * Tool: Analyze Hashtag
 *
 * Returns engagement metrics and usage statistics for a given hashtag.
 * The LLM calls this when the user asks about specific hashtag performance,
 * or when it needs data to support content recommendations.
 */
export const hashtagAnalyzerTool = createTool({
  id: "analyze-hashtag",

  description:
    "Analyze a specific hashtag's performance metrics including engagement rate, " +
    "post volume, audience demographics, and competition level. " +
    "Use this when the user asks about a specific hashtag's effectiveness, " +
    "or when you need data to recommend hashtags for content.",

  inputSchema: z.object({
    hashtag: z
      .string()
      .describe(
        'The hashtag to analyze (with or without #). Example: "AIMarketing" or "#AIMarketing"'
      ),
    platform: z
      .enum(["twitter", "instagram", "linkedin", "tiktok"])
      .optional()
      .default("instagram")
      .describe("Platform to analyze the hashtag on (defaults to Instagram)"),
  }),

  outputSchema: z.object({
    hashtag: z.string(),
    platform: z.string(),
    metrics: z.object({
      totalPosts: z.number().describe("Total posts using this hashtag"),
      avgEngagementRate: z
        .number()
        .describe("Average engagement rate as a percentage"),
      avgLikes: z.number().describe("Average likes per post"),
      avgComments: z.number().describe("Average comments per post"),
      weeklyGrowth: z
        .number()
        .describe("Week-over-week growth percentage"),
    }),
    competition: z
      .enum(["low", "medium", "high", "very-high"])
      .describe("Competition level based on post volume"),
    recommendation: z
      .string()
      .describe("Brief recommendation on using this hashtag"),
  }),

  execute: async (inputData) => {
    // Strip the # prefix if present for normalization
    const cleanHashtag = inputData.hashtag.replace(/^#/, "");

    // Simulated hashtag data — in production, this would call social media APIs.
    // We use a hash-based approach to generate consistent but varied data
    // for any hashtag the user provides.
    const hash = cleanHashtag
      .split("")
      .reduce((acc: number, char: string) => acc + char.charCodeAt(0), 0);

    const totalPosts = (hash * 1337) % 500000 + 1000;
    const avgEngagementRate = ((hash % 80) + 10) / 10; // 1.0% - 9.0%
    const avgLikes = Math.floor(totalPosts * avgEngagementRate * 0.01);
    const avgComments = Math.floor(avgLikes * 0.15);
    const weeklyGrowth = ((hash % 40) - 10) / 2; // -5% to +15%

    // Determine competition level based on total posts.
    // Use `as const` to preserve the literal type for outputSchema compatibility.
    const competition = (
      totalPosts > 300000
        ? "very-high"
        : totalPosts > 100000
          ? "high"
          : totalPosts > 30000
            ? "medium"
            : "low"
    ) as "low" | "medium" | "high" | "very-high";

    // Generate a contextual recommendation
    const recommendations: Record<string, string> = {
      low: `#${cleanHashtag} has low competition — great for niche targeting. You can rank easily with quality content.`,
      medium: `#${cleanHashtag} has moderate competition. Mix it with niche hashtags for best results.`,
      high: `#${cleanHashtag} is competitive. Use it alongside 5-10 smaller hashtags to maximize reach.`,
      "very-high": `#${cleanHashtag} is highly competitive. Use sparingly — pair with niche hashtags for discoverability.`,
    };

    const platform = inputData.platform ?? "instagram";

    return {
      hashtag: `#${cleanHashtag}`,
      platform,
      metrics: {
        totalPosts,
        avgEngagementRate,
        avgLikes,
        avgComments,
        weeklyGrowth,
      },
      competition,
      recommendation: recommendations[competition]!,
    };
  },
});
