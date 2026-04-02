// ============================================
// Chapter 42: Agent Reflection - Self-Critique Loop
// File: src/mastra/workflows/reflection-loop.ts
// ============================================
//
// Orchestrates the reflection loop: generate a draft, critique it,
// and loop back to refine until the quality score passes or max
// iterations are reached. Demonstrates .then() + .dountil() chaining.

import { createWorkflow } from "@mastra/core/workflows";
import { z } from "zod";
import { generateDraftStep } from "./steps/generate-draft-step.js";
import { selfCritiqueStep } from "./steps/self-critique-step.js";

/**
 * Reflection Loop Workflow
 *
 * Generate → Self-Critique → (loop until score >= 8 or 3 iterations)
 *
 * The .dountil() feeds the critique output back into the generate step,
 * so each iteration has access to the previous draft and feedback.
 */
export const reflectionLoop = createWorkflow({
  id: "reflection-loop",

  inputSchema: z.object({
    topic: z.string(),
    platform: z.enum(["twitter", "instagram", "linkedin", "tiktok"]),
  }),

  outputSchema: z.object({
    draft: z.string(),
    qualityScore: z.number(),
    passed: z.boolean(),
    iteration: z.number(),
    feedback: z.string(),
    topic: z.string(),
    platform: z.string(),
    previousDraft: z.string(),
  }),
})
  .then(generateDraftStep)
  .dountil(
    selfCritiqueStep,
    async ({ inputData }) => inputData.passed === true || inputData.iteration >= 3
  )
  .commit();
