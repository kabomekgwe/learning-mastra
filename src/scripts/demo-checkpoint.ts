// ============================================
// Chapter 52: Checkpoint & Rollback Recovery Demo
// File: src/scripts/demo-checkpoint.ts
// ============================================
//
// Demonstrates checkpoint-based recovery: a 4-step pipeline where
// step 3 fails on the first attempt, then succeeds on retry by
// resuming from the last checkpoint.
//
// Usage: npx tsx src/scripts/demo-checkpoint.ts

import {
  CheckpointManager,
  runWithCheckpoints,
  type StepDefinition,
} from "../mastra/orchestration/checkpoint.js";

/** Track how many times step 3 has been called. */
let step3Attempts = 0;

function createPipelineSteps(): StepDefinition[] {
  return [
    {
      id: "fetch-content",
      execute: async (input: unknown) => {
        console.log("   📥 Step 1: Fetching content...");
        const data = input as { topic: string };
        return { ...data, rawContent: `Raw article about ${data.topic}` };
      },
    },
    {
      id: "analyze-sentiment",
      execute: async (input: unknown) => {
        console.log("   🔍 Step 2: Analyzing sentiment...");
        const data = input as { topic: string; rawContent: string };
        return { ...data, sentiment: "positive", sentimentScore: 0.82 };
      },
    },
    {
      id: "generate-summary",
      execute: async (input: unknown) => {
        step3Attempts++;
        console.log(`   ✍️  Step 3: Generating summary (attempt ${step3Attempts})...`);

        if (step3Attempts === 1) {
          throw new Error("API timeout — transient failure");
        }

        const data = input as {
          topic: string;
          rawContent: string;
          sentiment: string;
        };
        return {
          ...data,
          summary: `A ${data.sentiment} summary of ${data.topic}: key insights and trends.`,
        };
      },
    },
    {
      id: "format-output",
      execute: async (input: unknown) => {
        console.log("   📄 Step 4: Formatting final output...");
        const data = input as {
          topic: string;
          summary: string;
          sentimentScore: number;
        };
        return {
          title: `Report: ${data.topic}`,
          summary: data.summary,
          score: data.sentimentScore,
          formatted: true,
        };
      },
    },
  ];
}

async function main() {
  console.log("═══════════════════════════════════════════");
  console.log("  Chapter 52: Checkpoint & Rollback Recovery");
  console.log("  Resume from Last Good State");
  console.log("═══════════════════════════════════════════\n");

  const manager = new CheckpointManager();
  const workflowRunId = "demo-run-001";
  const steps = createPipelineSteps();
  const input = { topic: "AI in Social Media Marketing" };

  // --- First attempt: step 3 will fail ---
  console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
  console.log("  🚀 Attempt 1: Running pipeline...\n");

  const firstRun = await runWithCheckpoints(
    steps,
    input,
    workflowRunId,
    manager
  );

  console.log(`\n  📊 Result:`);
  console.log(`     Completed steps: ${firstRun.completedSteps.join(", ")}`);
  console.log(`     Failed step:     ${firstRun.failedStep ?? "none"}`);
  console.log(`     Error:           ${firstRun.error ?? "none"}`);
  console.log(`     Resumable:       ${firstRun.resumable}`);

  // Show checkpoints
  const checkpoints = manager.getAll(workflowRunId);
  console.log(`\n  💾 Checkpoints saved: ${checkpoints.length}`);
  for (const cp of checkpoints) {
    console.log(`     [${cp.stepIndex}] ${cp.stepId} — ${cp.status}`);
  }

  // --- Second attempt: should resume from checkpoint ---
  console.log("\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
  console.log("  🔄 Attempt 2: Resuming from checkpoint...\n");

  const secondRun = await runWithCheckpoints(
    steps,
    input,
    workflowRunId,
    manager
  );

  console.log(`\n  📊 Result:`);
  console.log(`     Completed steps: ${secondRun.completedSteps.join(", ")}`);
  console.log(`     Failed step:     ${secondRun.failedStep ?? "none"}`);
  console.log(`     Resumable:       ${secondRun.resumable}`);
  console.log(`     Final output:    ${JSON.stringify(secondRun.result, null, 2)}`);

  // Cleanup demo
  console.log("\n  🧹 Cleanup:");
  manager.clear(workflowRunId);
  console.log(`     Cleared checkpoints for ${workflowRunId}`);

  const staleCleared = manager.clearStale(0);
  console.log(`     Stale entries cleared: ${staleCleared}`);

  console.log("\n═══════════════════════════════════════════");
  console.log("  Demo Complete!");
  console.log("═══════════════════════════════════════════\n");
}

main().catch((error) => {
  console.error("Demo error:", error.message);
  process.exit(1);
});
