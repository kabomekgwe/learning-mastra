// ============================================
// Chapter 52: Checkpoint & Rollback Recovery
// File: src/mastra/workflows/steps/checkpointed-step.ts
// ============================================
//
// Wrapper that adds checkpoint save/load logic to any async function.
// This lets you turn a plain function into a recoverable step.

import { CheckpointManager } from "../../orchestration/checkpoint.js";

/**
 * Wraps a plain async function with checkpoint support.
 *
 * On execution the wrapper checks for an existing checkpoint.
 * If found, it returns the cached result. Otherwise it runs the
 * function, saves a checkpoint, and returns the result.
 */
export function createCheckpointedStep<TIn, TOut>(
  stepFn: (input: TIn) => Promise<TOut>,
  stepId: string,
  manager: CheckpointManager
) {
  return {
    id: stepId,
    execute: async (input: TIn, workflowRunId?: string): Promise<TOut> => {
      if (workflowRunId) {
        const existing = manager
          .getAll(workflowRunId)
          .find((c) => c.stepId === stepId && c.status === "completed");

        if (existing) {
          console.log(`   📦 Checkpoint hit for "${stepId}" — using cached result`);
          return existing.data as TOut;
        }
      }

      const result = await stepFn(input);

      if (workflowRunId) {
        const all = manager.getAll(workflowRunId);
        const nextIndex = all.length;
        manager.save(workflowRunId, stepId, nextIndex, result);
        console.log(`   💾 Checkpoint saved for "${stepId}"`);
      }

      return result;
    },
  };
}
