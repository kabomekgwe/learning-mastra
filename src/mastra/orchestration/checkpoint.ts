// ============================================
// Chapter 52: Checkpoint & Rollback Recovery
// File: src/mastra/orchestration/checkpoint.ts
// ============================================
//
// Serialize agent state at each workflow step. On failure, restore
// from last checkpoint instead of restarting the entire run.
//
// KEY CONCEPTS:
// 1. Checkpoint — serialized snapshot of step output
// 2. Recovery — load last checkpoint, skip completed steps
// 3. TTL — auto-cleanup stale checkpoints
// 4. Compensation — handle steps that can't be rolled back

import { randomUUID } from "crypto";

export interface Checkpoint {
  id: string;
  workflowRunId: string;
  stepId: string;
  stepIndex: number;
  data: unknown;
  timestamp: number;
  status: "completed" | "failed";
}

export interface StepDefinition<TIn = unknown, TOut = unknown> {
  id: string;
  execute: (input: TIn) => Promise<TOut>;
}

export interface CheckpointRunResult<T = unknown> {
  result: T | null;
  completedSteps: string[];
  failedStep?: string;
  error?: string;
  resumable: boolean;
}

/**
 * In-memory checkpoint manager for learning purposes.
 * In production you would back this with a database.
 */
export class CheckpointManager {
  private checkpoints: Map<string, Checkpoint[]> = new Map();

  save(
    workflowRunId: string,
    stepId: string,
    stepIndex: number,
    data: unknown
  ): Checkpoint {
    const checkpoint: Checkpoint = {
      id: randomUUID(),
      workflowRunId,
      stepId,
      stepIndex,
      data,
      timestamp: Date.now(),
      status: "completed",
    };

    const existing = this.checkpoints.get(workflowRunId) ?? [];
    existing.push(checkpoint);
    this.checkpoints.set(workflowRunId, existing);

    return checkpoint;
  }

  loadLatest(workflowRunId: string): Checkpoint | null {
    const all = this.checkpoints.get(workflowRunId) ?? [];
    const completed = all.filter((c) => c.status === "completed");
    if (completed.length === 0) return null;
    return completed.reduce((a, b) =>
      a.stepIndex > b.stepIndex ? a : b
    );
  }

  getAll(workflowRunId: string): Checkpoint[] {
    return this.checkpoints.get(workflowRunId) ?? [];
  }

  clear(workflowRunId: string): void {
    this.checkpoints.delete(workflowRunId);
  }

  clearStale(maxAgeMs: number = 3_600_000): number {
    const cutoff = Date.now() - maxAgeMs;
    let cleared = 0;

    for (const [runId, cps] of this.checkpoints.entries()) {
      const fresh = cps.filter((c) => c.timestamp >= cutoff);
      cleared += cps.length - fresh.length;
      if (fresh.length === 0) {
        this.checkpoints.delete(runId);
      } else {
        this.checkpoints.set(runId, fresh);
      }
    }

    return cleared;
  }
}

/**
 * Run a series of steps with checkpoint support.
 *
 * If a checkpoint exists for a step, its cached result is used instead
 * of re-executing. On failure the function returns partial results so
 * the caller can retry with the same workflowRunId to resume.
 */
export async function runWithCheckpoints<T>(
  steps: StepDefinition[],
  input: unknown,
  workflowRunId: string,
  manager: CheckpointManager
): Promise<CheckpointRunResult<T>> {
  const completedSteps: string[] = [];
  let currentData: unknown = input;

  // Find the latest checkpoint to resume from
  const latest = manager.loadLatest(workflowRunId);
  const startIndex = latest ? latest.stepIndex + 1 : 0;

  if (latest) {
    // Restore state from checkpoint
    currentData = latest.data;
    // Mark all checkpointed steps as completed
    const allCheckpoints = manager.getAll(workflowRunId);
    for (const cp of allCheckpoints) {
      if (cp.status === "completed" && cp.stepIndex < startIndex) {
        completedSteps.push(cp.stepId);
      }
    }
  }

  for (let i = startIndex; i < steps.length; i++) {
    const step = steps[i];

    // Check if we already have a checkpoint for this exact step
    const existing = manager
      .getAll(workflowRunId)
      .find((c) => c.stepIndex === i && c.status === "completed");

    if (existing) {
      currentData = existing.data;
      completedSteps.push(step.id);
      continue;
    }

    try {
      currentData = await step.execute(currentData);
      manager.save(workflowRunId, step.id, i, currentData);
      completedSteps.push(step.id);
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      console.error(`   Step "${step.id}" failed: ${message}`);
      return {
        result: currentData as T,
        completedSteps,
        failedStep: step.id,
        error: message,
        resumable: true,
      };
    }
  }

  return {
    result: currentData as T,
    completedSteps,
    resumable: false,
  };
}
