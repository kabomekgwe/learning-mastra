// ============================================
// Chapter 15: Advanced Workflows - Loops, Iteration, Composition
// File: src/mastra/workflows/steps/quality-gate.ts
// ============================================
//
// Quality gate step that scores content and determines if it needs refinement.
// Used with .dountil() to iterate until quality meets the threshold.

import { createStep } from "@mastra/core/workflows";
import { z } from "zod";

/**
 * Quality Gate Step
 *
 * Scores content quality and returns whether it passes the threshold.
 * When used with .dountil(), the workflow loops until qualityPassed = true.
 */
export const qualityGateStep = createStep({
  id: "quality-gate",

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
    qualityPassed: z.boolean(),
    iteration: z.number(),
    feedback: z.string(),
  }),

  // Use stateSchema to track iteration count across loop cycles
  stateSchema: z.object({
    iterationCount: z.number().optional(),
  }),

  execute: async ({ inputData, state, setState }) => {
    const iteration = (state?.iterationCount ?? 0) + 1;
    setState({ iterationCount: iteration });

    console.log(`  🔍 Quality check (iteration ${iteration})...`);

    // Simulate quality scoring — improves with each iteration
    // (In reality, the content would be refined between iterations)
    const baseScore = 5 + Math.min(iteration * 1.5, 4);
    const hasHook = inputData.draft.includes("?") || inputData.draft.includes("!");
    const hasHashtags = inputData.draft.includes("#");

    let score = baseScore;
    if (hasHook) score += 0.5;
    if (hasHashtags) score += 0.5;
    score = Math.min(10, Math.round(score * 10) / 10);

    const passed = score >= 8;
    console.log(`     Score: ${score}/10 ${passed ? "✅ PASSED" : "❌ needs refinement"}`);

    return {
      platform: inputData.platform,
      contentType: inputData.contentType,
      draft: inputData.draft,
      qualityScore: score,
      qualityPassed: passed,
      iteration,
      feedback: passed
        ? "Quality meets threshold"
        : `Iteration ${iteration}: Score ${score}/10 — needs improvement`,
    };
  },
});
