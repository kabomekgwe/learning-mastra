// ============================================
// Chapter 12: Human-in-the-Loop - Approval Workflows
// File: src/mastra/workflows/approval-pipeline.ts
// ============================================
//
// Extension of the content pipeline that adds a human approval gate.
// After the review step, if quality is below threshold, the workflow
// suspends and waits for human approval before finalizing.

import { createWorkflow } from "@mastra/core/workflows";
import { z } from "zod";
import { researchStep } from "./steps/research-step.js";
import { briefStep } from "./steps/brief-step.js";
import { draftStep } from "./steps/draft-step.js";
import { reviewStep } from "./steps/review-step.js";
import { approvalStep } from "./steps/approval-step.js";

/**
 * Content Pipeline with Human Approval
 *
 * Extended pipeline: Research → Brief → Draft → Review → Approval
 *
 * The approval step:
 * - Auto-approves if quality >= 8/10
 * - Suspends for human review if quality < 8/10
 * - Human can approve, request revisions, or reject
 */
export const approvalPipeline = createWorkflow({
  id: "approval-pipeline",

  inputSchema: z.object({
    platform: z.enum(["twitter", "instagram", "linkedin", "tiktok"]),
    topic: z.string(),
  }),

  outputSchema: z.object({
    platform: z.string(),
    contentType: z.string(),
    draft: z.string(),
    qualityScore: z.number(),
    humanDecision: z.string(),
    humanNotes: z.string(),
    finalStatus: z.enum(["approved", "needs-revision", "rejected"]),
  }),
})
  .then(researchStep)
  .then(briefStep)
  .then(draftStep)
  .then(reviewStep)
  .then(approvalStep) // NEW: human approval gate
  .commit();
