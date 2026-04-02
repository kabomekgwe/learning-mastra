// ============================================
// Chapter 05: Workflows - Orchestrating Multi-Step AI Pipelines
// File: src/mastra/workflows/steps/research-step.ts
// ============================================
//
// This step uses the research agent to gather trending data for a platform.
// Steps are the building blocks of workflows — each does one focused thing.
//
// KEY CONCEPTS:
// 1. createStep() — Creates a workflow step with input/output schemas
// 2. inputSchema — What data this step receives (from workflow input or previous step)
// 3. outputSchema — What data this step produces (passed to next step)
// 4. execute — Async function that does the work

import { createStep } from "@mastra/core/workflows";
import { z } from "zod";

/**
 * Research Step
 *
 * Takes a platform and topic, returns trending data relevant to the content.
 * In a real implementation, this would call the research agent with tools.
 * For now, it returns simulated research results to demonstrate the workflow pattern.
 */
export const researchStep = createStep({
  id: "research-step",

  // What this step receives — either from workflow input or a previous step
  inputSchema: z.object({
    platform: z
      .enum(["twitter", "instagram", "linkedin", "tiktok"])
      .describe("Target platform for content"),
    topic: z.string().describe("The content topic to research"),
  }),

  // What this step produces — becomes input for the next step
  outputSchema: z.object({
    platform: z.string(),
    topic: z.string(),
    trendingTopics: z.array(z.string()),
    recommendedHashtags: z.array(z.string()),
    competitorInsights: z.string(),
  }),

  execute: async ({ inputData }) => {
    // Simulate research results.
    // In Chapter 09, this step will call the research agent with real tools.
    console.log(`  📡 Researching "${inputData.topic}" on ${inputData.platform}...`);

    return {
      platform: inputData.platform,
      topic: inputData.topic,
      trendingTopics: [
        `${inputData.topic} trends`,
        "AI-powered solutions",
        "User-generated content",
        "Behind-the-scenes content",
      ],
      recommendedHashtags: [
        `#${inputData.topic.replace(/\s+/g, "")}`,
        "#ContentStrategy",
        "#SocialMedia",
        "#DigitalMarketing",
      ],
      competitorInsights:
        `Top competitors on ${inputData.platform} are posting 3-5x weekly about ${inputData.topic}. ` +
        "Engagement peaks with carousel and short-form video content.",
    };
  },
});
