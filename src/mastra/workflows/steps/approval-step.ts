// ============================================
// Chapter 12: Human-in-the-Loop - Approval Workflows
// File: src/mastra/workflows/steps/approval-step.ts
// ============================================
//
// This step suspends workflow execution for human approval.
// The workflow pauses until a human reviews and approves/rejects the content.
//
// KEY CONCEPTS:
// 1. suspend() — Pauses workflow execution, stores state
// 2. resumeSchema — Zod schema for what the human provides when resuming
// 3. The workflow can be resumed hours/days later with resume data
// 4. State persists across suspension (stored in Mastra's storage)
//
// SUSPEND vs SLEEP:
// - suspend() = wait for EXTERNAL input (human, webhook, API call)
// - There's no built-in sleep — use external schedulers for time-based triggers

import { createStep } from "@mastra/core/workflows";
import { z } from "zod";

/**
 * Approval Step
 *
 * Reviews the draft and decides whether to suspend for human approval.
 * If quality score < 8, the workflow suspends and waits for human review.
 * If quality score >= 8, it auto-approves and continues.
 *
 * When suspended:
 * - The workflow state is persisted
 * - A human reviews the draft
 * - They resume with: { decision: "approve" | "revise" | "reject", notes?: string }
 * - The workflow continues based on their decision
 */
export const approvalStep = createStep({
  id: "approval-step",

  inputSchema: z.object({
    platform: z.string(),
    contentType: z.string(),
    draft: z.string(),
    qualityScore: z.number(),
    engagementPrediction: z.number(),
    feedback: z.array(z.string()),
    approved: z.boolean(),
  }),

  // resumeSchema defines what data the human provides when resuming.
  // This is validated just like inputSchema/outputSchema.
  resumeSchema: z.object({
    decision: z
      .enum(["approve", "revise", "reject"])
      .describe("Human's decision on the content"),
    notes: z
      .string()
      .optional()
      .describe("Optional notes or revision instructions"),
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

  execute: async ({ inputData, resumeData, suspend }) => {
    // If this is the FIRST execution (no resumeData), check quality
    if (!resumeData) {
      console.log(
        `  🔍 Quality score: ${inputData.qualityScore}/10`
      );

      // Auto-approve if quality is high enough
      if (inputData.qualityScore >= 8) {
        console.log("  ✅ Auto-approved (score >= 8)");
        return {
          platform: inputData.platform,
          contentType: inputData.contentType,
          draft: inputData.draft,
          qualityScore: inputData.qualityScore,
          humanDecision: "auto-approved",
          humanNotes: "Quality score met threshold",
          finalStatus: "approved" as const,
        };
      }

      // Quality below threshold — suspend for human review
      console.log("  ⏸️  Suspending for human approval...");

      // suspend() pauses execution and stores the current state.
      // The workflow transitions to status: "suspended".
      // It can be resumed later with data matching resumeSchema.
      await suspend({
        draft: inputData.draft,
        qualityScore: inputData.qualityScore,
        feedback: inputData.feedback,
        reason: `Quality score ${inputData.qualityScore}/10 is below auto-approval threshold (8)`,
      });
    }

    // This code runs AFTER the human resumes the workflow.
    // resumeData contains the human's decision (matching resumeSchema).
    const decision = resumeData?.decision ?? "reject";
    const notes = resumeData?.notes ?? "";

    console.log(`  👤 Human decision: ${decision}`);
    if (notes) console.log(`  📝 Notes: ${notes}`);

    const statusMap: Record<string, "approved" | "needs-revision" | "rejected"> = {
      approve: "approved",
      revise: "needs-revision",
      reject: "rejected",
    };

    return {
      platform: inputData.platform,
      contentType: inputData.contentType,
      draft: inputData.draft,
      qualityScore: inputData.qualityScore,
      humanDecision: decision,
      humanNotes: notes,
      finalStatus: statusMap[decision] ?? "rejected",
    };
  },
});
