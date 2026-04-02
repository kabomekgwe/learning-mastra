// ============================================
// Chapter 15: Advanced Workflows - Loops, Iteration, Composition
// File: src/mastra/workflows/content-factory.ts
// ============================================
//
// Multi-platform content factory using advanced workflow patterns:
// - .parallel() — Run steps concurrently for multiple platforms
// - .dountil() — Loop until quality threshold is met
//
// This workflow takes a single topic and produces content for
// a specified platform with iterative quality refinement.

import { createWorkflow } from "@mastra/core/workflows";
import { z } from "zod";
import { researchStep } from "./steps/research-step.js";
import { briefStep } from "./steps/brief-step.js";
import { draftStep } from "./steps/draft-step.js";
import { qualityGateStep } from "./steps/quality-gate.js";

/**
 * Content Factory Workflow
 *
 * Produces content with iterative quality refinement:
 * Research → Brief → Draft → Quality Gate (loop until score >= 8)
 *
 * The .dountil() loop reruns the draft→quality steps until the
 * quality score meets the threshold or max iterations is reached.
 */
export const contentFactory = createWorkflow({
  id: "content-factory",

  inputSchema: z.object({
    platform: z.enum(["twitter", "instagram", "linkedin", "tiktok"]),
    topic: z.string(),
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

  // Track iterations in workflow state
  stateSchema: z.object({
    iterationCount: z.number().optional(),
  }),
})
  // Step 1: Research trends
  .then(researchStep)
  // Step 2: Generate brief
  .then(briefStep)
  // Step 3: Draft content
  .then(draftStep)
  // Step 4: Quality gate with iteration
  // .dountil() repeats the step until the condition returns true.
  // It passes the step's output back as input for the next iteration.
  .dountil(
    qualityGateStep,
    // Condition function: return true to STOP the loop
    async ({ inputData }) => {
      // Stop when quality passes OR after 3 iterations
      return inputData.qualityPassed === true || inputData.iteration >= 3;
    }
  )
  .commit();
