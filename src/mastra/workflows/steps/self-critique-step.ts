// ============================================
// Chapter 42: Agent Reflection - Self-Critique Loop
// File: src/mastra/workflows/steps/self-critique-step.ts
// ============================================
//
// Self-critique step that scores a draft and provides actionable feedback.
// Uses structured output to extract a numeric score and textual feedback.
// The workflow loops until the score passes the threshold or max iterations.

import { createStep } from "@mastra/core/workflows";
import { z } from "zod";
import { reflectiveWriter } from "../../agents/reflective-writer.js";

const critiqueSchema = z.object({
  score: z.number().describe("Quality score from 1 to 10"),
  feedback: z.string().describe("Specific, actionable feedback for improvement"),
});

/**
 * Self-Critique Step
 *
 * Evaluates a draft with a critic prompt and structured output.
 * Returns the original draft alongside the critique so the workflow
 * can decide whether to loop back to the generate step.
 */
export const selfCritiqueStep = createStep({
  id: "self-critique",

  inputSchema: z.object({
    draft: z.string(),
    topic: z.string(),
    platform: z.string(),
    iteration: z.number(),
  }),

  outputSchema: z.object({
    draft: z.string(),
    topic: z.string(),
    platform: z.string(),
    previousDraft: z.string(),
    feedback: z.string(),
    qualityScore: z.number(),
    passed: z.boolean(),
    iteration: z.number(),
  }),

  stateSchema: z.object({
    iterationCount: z.number().optional(),
  }),

  execute: async ({ inputData, state, setState }) => {
    const iteration = (state?.iterationCount ?? 0) + 1;
    setState({ iterationCount: iteration });

    const critiquePrompt = [
      `You are a harsh but fair social media content critic.`,
      `Score the following ${inputData.platform} post about "${inputData.topic}" on a scale of 1-10.`,
      "",
      "Evaluate on these criteria:",
      "- Hook strength (does it stop the scroll?)",
      "- Value delivery (does the reader learn or feel something?)",
      "- Platform fit (is the format right for the platform?)",
      "- Call to action (does it drive engagement?)",
      "- Overall polish (grammar, flow, readability)",
      "",
      "Draft to evaluate:",
      inputData.draft,
      "",
      "Provide a numeric score and specific feedback on what to improve.",
    ].join("\n");

    const response = await reflectiveWriter.generate(critiquePrompt, {
      structuredOutput: { schema: critiqueSchema },
    });

    const critique = response.object as { score: number; feedback: string };
    const score = critique.score;
    const passed = score >= 8;

    console.log(
      `  🔍 Self-critique (iteration ${iteration}): Score ${score}/10 ${passed ? "✅ PASSED" : "❌ needs refinement"}`
    );

    return {
      draft: inputData.draft,
      topic: inputData.topic,
      platform: inputData.platform,
      previousDraft: inputData.draft,
      feedback: critique.feedback,
      qualityScore: score,
      passed,
      iteration: inputData.iteration,
    };
  },
});
