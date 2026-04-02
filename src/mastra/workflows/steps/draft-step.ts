// ============================================
// Chapter 05: Workflows - Orchestrating Multi-Step AI Pipelines
// File: src/mastra/workflows/steps/draft-step.ts
// ============================================
//
// This step takes a content brief and produces a draft post.
// It demonstrates how steps can produce different outputs based on input.

import { createStep } from "@mastra/core/workflows";
import { z } from "zod";

/**
 * Draft Content Step
 *
 * Transforms a content brief into an actual draft post.
 * The draft format varies by platform (thread for Twitter,
 * carousel slides for Instagram, etc.).
 */
export const draftStep = createStep({
  id: "draft-step",

  inputSchema: z.object({
    platform: z.string(),
    title: z.string(),
    hook: z.string(),
    keyPoints: z.array(z.string()),
    hashtags: z.array(z.string()),
    contentType: z.string(),
    tone: z.string(),
  }),

  outputSchema: z.object({
    platform: z.string(),
    contentType: z.string(),
    draft: z.string(),
    hashtags: z.array(z.string()),
    wordCount: z.number(),
  }),

  execute: async ({ inputData }) => {
    console.log(`  ✍️  Drafting ${inputData.contentType} for ${inputData.platform}...`);

    // Simulate draft generation.
    // In Chapter 09, this will use the copywriter agent.
    const draft = [
      inputData.hook,
      "",
      ...inputData.keyPoints.map((point, i) => `${i + 1}. ${point}`),
      "",
      `Ready to transform your ${inputData.platform} presence?`,
      `Follow for more insights on ${inputData.title.split(":")[0]}.`,
      "",
      inputData.hashtags.join(" "),
    ].join("\n");

    return {
      platform: inputData.platform,
      contentType: inputData.contentType,
      draft,
      hashtags: inputData.hashtags,
      wordCount: draft.split(/\s+/).length,
    };
  },
});
