// ============================================
// Chapter 42: Agent Reflection - Self-Critique Loop
// File: src/mastra/workflows/steps/generate-draft-step.ts
// ============================================
//
// Generates (or refines) a social media content draft using the
// reflective writer agent. On the first pass it creates an initial
// draft; on subsequent passes it incorporates critique feedback.

import { createStep } from "@mastra/core/workflows";
import { z } from "zod";
import { reflectiveWriter } from "../../agents/reflective-writer.js";

/**
 * Generate Draft Step
 *
 * When previousDraft and feedback exist, asks the agent to revise.
 * Otherwise produces an initial draft from scratch.
 */
export const generateDraftStep = createStep({
  id: "generate-draft",

  inputSchema: z.object({
    topic: z.string(),
    platform: z.string(),
    previousDraft: z.string().optional(),
    feedback: z.string().optional(),
    iteration: z.number().default(0),
  }),

  outputSchema: z.object({
    draft: z.string(),
    topic: z.string(),
    platform: z.string(),
    iteration: z.number(),
  }),

  execute: async ({ inputData }) => {
    const { topic, platform, previousDraft, feedback, iteration } = inputData;

    const prompt =
      previousDraft && feedback
        ? [
            `Revise the following ${platform} post about "${topic}".`,
            "",
            "Previous draft:",
            previousDraft,
            "",
            "Feedback to address:",
            feedback,
            "",
            "Produce an improved version that addresses every point of feedback.",
          ].join("\n")
        : `Write a ${platform} post about "${topic}". Make it engaging, platform-appropriate, and high quality.`;

    console.log(
      `  ✍️  ${previousDraft ? "Revising" : "Drafting"} ${platform} post (iteration ${iteration + 1})...`
    );

    const response = await reflectiveWriter.generate(prompt);

    return {
      draft: response.text,
      topic,
      platform,
      iteration: iteration + 1,
    };
  },
});
