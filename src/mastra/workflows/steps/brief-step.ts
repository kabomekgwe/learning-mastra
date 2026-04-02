// ============================================
// Chapter 05: Workflows - Orchestrating Multi-Step AI Pipelines
// File: src/mastra/workflows/steps/brief-step.ts
// ============================================
//
// This step takes research results and generates a content brief.
// It demonstrates how one step's output becomes the next step's input.

import { createStep } from "@mastra/core/workflows";
import { z } from "zod";

/**
 * Brief Generation Step
 *
 * Receives research data from the previous step and generates
 * a structured content brief. This step transforms raw research
 * into an actionable content plan.
 */
export const briefStep = createStep({
  id: "brief-step",

  // This input matches the research step's output.
  // In a .then() chain, Mastra automatically connects output → input.
  inputSchema: z.object({
    platform: z.string(),
    topic: z.string(),
    trendingTopics: z.array(z.string()),
    recommendedHashtags: z.array(z.string()),
    competitorInsights: z.string(),
  }),

  outputSchema: z.object({
    platform: z.string(),
    title: z.string(),
    hook: z.string(),
    keyPoints: z.array(z.string()),
    hashtags: z.array(z.string()),
    contentType: z.string(),
    tone: z.string(),
  }),

  execute: async ({ inputData }) => {
    console.log(`  📋 Generating brief for "${inputData.topic}" on ${inputData.platform}...`);

    // Simulate brief generation.
    // In Chapter 09, this will use the brief-agent with structured output.
    const contentTypeMap: Record<string, string> = {
      twitter: "thread",
      instagram: "carousel",
      linkedin: "article",
      tiktok: "reel",
    };

    return {
      platform: inputData.platform,
      title: `${inputData.topic}: A Complete Guide for ${inputData.platform}`,
      hook: `Did you know that ${inputData.trendingTopics[0]} is reshaping how brands connect with their audience?`,
      keyPoints: [
        `Current trends in ${inputData.topic}`,
        `How top brands leverage ${inputData.trendingTopics[1] ?? inputData.topic}`,
        "Actionable tips for immediate implementation",
        `Competitor analysis: ${inputData.competitorInsights.slice(0, 80)}`,
      ],
      hashtags: inputData.recommendedHashtags,
      contentType: contentTypeMap[inputData.platform] ?? "post",
      tone: inputData.platform === "linkedin" ? "professional" : "casual",
    };
  },
});
