// ============================================
// Chapter 05: Workflows - Orchestrating Multi-Step AI Pipelines
// File: src/mastra/workflows/steps/review-step.ts
// ============================================
//
// This step reviews a draft and assigns quality scores.
// It demonstrates the final step in a pipeline producing the workflow output.

import { createStep } from "@mastra/core/workflows";
import { z } from "zod";

/**
 * Review Step
 *
 * Reviews a drafted post for quality, engagement potential,
 * and brand consistency. Returns a scored review.
 * In Chapter 10, this will use the eval scoring system.
 */
export const reviewStep = createStep({
  id: "review-step",

  inputSchema: z.object({
    platform: z.string(),
    contentType: z.string(),
    draft: z.string(),
    hashtags: z.array(z.string()),
    wordCount: z.number(),
  }),

  outputSchema: z.object({
    platform: z.string(),
    contentType: z.string(),
    draft: z.string(),
    qualityScore: z.number(),
    engagementPrediction: z.number(),
    feedback: z.array(z.string()),
    approved: z.boolean(),
  }),

  execute: async ({ inputData }) => {
    console.log(`  🔍 Reviewing ${inputData.contentType} for ${inputData.platform}...`);

    // Simulate review scoring.
    // In Chapter 10, this will use model-graded eval scorers.
    const hasHook = inputData.draft.includes("?") || inputData.draft.includes("!");
    const hasHashtags = inputData.hashtags.length >= 3;
    const goodLength = inputData.wordCount > 30 && inputData.wordCount < 500;
    const hasCTA = inputData.draft.toLowerCase().includes("follow") ||
      inputData.draft.toLowerCase().includes("share") ||
      inputData.draft.toLowerCase().includes("ready");

    // Score based on content quality signals
    let qualityScore = 5;
    if (hasHook) qualityScore += 1.5;
    if (hasHashtags) qualityScore += 1;
    if (goodLength) qualityScore += 1;
    if (hasCTA) qualityScore += 1.5;
    qualityScore = Math.min(10, Math.round(qualityScore * 10) / 10);

    const feedback: string[] = [];
    if (!hasHook) feedback.push("Add a stronger hook — start with a question or bold statement");
    if (!hasHashtags) feedback.push("Include at least 3 relevant hashtags");
    if (!goodLength) feedback.push(`Adjust length (${inputData.wordCount} words — aim for 30-500)`);
    if (!hasCTA) feedback.push("Add a clear call to action");
    if (feedback.length === 0) feedback.push("Great draft! Ready for publishing.");

    // Engagement prediction based on quality and platform
    const platformMultiplier: Record<string, number> = {
      tiktok: 1.2,
      instagram: 1.1,
      twitter: 1.0,
      linkedin: 0.9,
    };
    const engagementPrediction = Math.min(
      10,
      Math.round(qualityScore * (platformMultiplier[inputData.platform] ?? 1) * 10) / 10
    );

    return {
      platform: inputData.platform,
      contentType: inputData.contentType,
      draft: inputData.draft,
      qualityScore,
      engagementPrediction,
      feedback,
      approved: qualityScore >= 7,
    };
  },
});
