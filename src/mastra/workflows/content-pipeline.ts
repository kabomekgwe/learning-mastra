// ============================================
// Chapter 05: Workflows - Orchestrating Multi-Step AI Pipelines
// File: src/mastra/workflows/content-pipeline.ts
// ============================================
//
// This is the content production pipeline — a multi-step workflow that:
// 1. Researches trends for a topic on a specific platform
// 2. Generates a content brief from the research
// 3. Drafts the actual content
// 4. Reviews and scores the draft
//
// KEY CONCEPTS:
// 1. createWorkflow() — Creates a workflow with input/output schemas
// 2. .then() — Chains steps sequentially (output flows to next input)
// 3. .commit() — Finalizes the workflow, making it executable
// 4. workflow.createRun() + run.start() — Executes the workflow
// 5. Result statuses: 'success' | 'failed' | 'suspended'
//
// WORKFLOW vs AGENT:
// - Agents are for open-ended reasoning ("figure it out")
// - Workflows are for deterministic pipelines ("do these steps in order")
// - Use workflows when you know the steps upfront
// - Use agents when the path depends on reasoning

import { createWorkflow } from "@mastra/core/workflows";
import { z } from "zod";
import { researchStep } from "./steps/research-step.js";
import { briefStep } from "./steps/brief-step.js";
import { draftStep } from "./steps/draft-step.js";
import { reviewStep } from "./steps/review-step.js";

/**
 * Content Production Pipeline
 *
 * A 4-step workflow: Research → Brief → Draft → Review
 *
 * Data flows through the pipeline:
 *   Input { platform, topic }
 *     → Research step produces { trendingTopics, hashtags, insights }
 *     → Brief step produces { title, hook, keyPoints, contentType }
 *     → Draft step produces { draft, wordCount }
 *     → Review step produces { qualityScore, feedback, approved }
 *
 * Each step's outputSchema must match the next step's inputSchema.
 * Mastra validates this at compile time and runtime.
 */
export const contentPipeline = createWorkflow({
  id: "content-pipeline",

  // What the workflow accepts as initial input
  inputSchema: z.object({
    platform: z
      .enum(["twitter", "instagram", "linkedin", "tiktok"])
      .describe("Target platform"),
    topic: z.string().describe("Content topic to create"),
  }),

  // What the workflow produces as final output
  // Must match the last step's outputSchema
  outputSchema: z.object({
    platform: z.string(),
    contentType: z.string(),
    draft: z.string(),
    qualityScore: z.number(),
    engagementPrediction: z.number(),
    feedback: z.array(z.string()),
    approved: z.boolean(),
  }),
})
  // Chain the 4 steps sequentially using .then()
  //
  // .then() means: "After the previous step completes, run this step
  // with the previous step's output as input."
  //
  // The data flow:
  // workflow input → researchStep → briefStep → draftStep → reviewStep → workflow output
  .then(researchStep)
  .then(briefStep)
  .then(draftStep)
  .then(reviewStep)

  // .commit() finalizes the workflow definition.
  // After this, no more steps can be added.
  // The workflow is now ready to be registered and executed.
  .commit();
