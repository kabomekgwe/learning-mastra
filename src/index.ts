// ============================================
// Chapter 12: Human-in-the-Loop - Approval Workflows
// File: src/index.ts
// ============================================
//
// Demonstrates workflow suspension and resumption for human approval.
// The pipeline generates content, and if quality is below threshold,
// it suspends and waits for human input before continuing.

import * as readline from "node:readline";
import { mastra } from "./mastra/index.js";

function askQuestion(prompt: string): Promise<string> {
  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
  });
  return new Promise((resolve) => {
    rl.question(prompt, (answer) => {
      rl.close();
      resolve(answer.trim());
    });
  });
}

async function main() {
  console.log("===========================================");
  console.log(" Chapter 12: Human-in-the-Loop Approval");
  console.log("===========================================\n");

  const workflow = mastra.getWorkflow("approval-pipeline");
  console.log(`✓ Workflow: "${workflow.id}"\n`);

  const input = {
    platform: "instagram" as const,
    topic: "Morning meditation for productivity",
  };

  console.log(`🚀 Running approval pipeline:`);
  console.log(`   Platform: ${input.platform}`);
  console.log(`   Topic: "${input.topic}"\n`);

  // Start the workflow
  const run = await workflow.createRun();
  const result = await run.start({ inputData: input });

  // Check if the workflow suspended (needs human approval)
  if (result.status === "suspended") {
    console.log("\n⏸️  WORKFLOW SUSPENDED — Human approval required\n");

    // The suspended result contains the suspend payload from the approval step.
    // This has the draft, quality score, and feedback for the human to review.
    // The `suspended` property contains info about which steps are suspended.
    // Its exact shape depends on the workflow engine version.
    if (result.suspended) {
      console.log("  📦 Suspended data:", JSON.stringify(result.suspended, null, 2).slice(0, 300));
    }

    // Simulate human review — in the SaaS, this would be a UI interaction
    console.log("\n-------------------------------------------");
    console.log("  HUMAN REVIEW REQUIRED");
    console.log("-------------------------------------------");

    const decision = await askQuestion(
      '\n  Your decision (approve/revise/reject): '
    );
    const notes = decision === "revise"
      ? await askQuestion("  Revision notes: ")
      : "";

    // Resume the workflow with the human's decision.
    //
    // run.resume() continues execution from the suspended step.
    // The resumeData is validated against the step's resumeSchema.
    // The step's execute function receives it as `resumeData`.
    console.log("\n▶️  Resuming workflow...\n");

    const resumeResult = await run.resume({
      step: "approval-step",
      resumeData: {
        decision: decision as "approve" | "revise" | "reject",
        notes: notes || undefined,
      },
    });

    if (resumeResult.status === "success") {
      const output = resumeResult.result;
      console.log("\n-------------------------------------------");
      console.log("📊 Final Result:");
      console.log("-------------------------------------------");
      console.log(`  Status:    ${output.finalStatus}`);
      console.log(`  Decision:  ${output.humanDecision}`);
      if (output.humanNotes) {
        console.log(`  Notes:     ${output.humanNotes}`);
      }
      console.log(`  Quality:   ${output.qualityScore}/10`);
    } else {
      console.log(`  ❌ Resume failed: ${resumeResult.status}`);
    }
  } else if (result.status === "success") {
    // Auto-approved (quality was >= 8)
    const output = result.result;
    console.log("\n-------------------------------------------");
    console.log("📊 Result (Auto-approved):");
    console.log("-------------------------------------------");
    console.log(`  Status:    ${output.finalStatus}`);
    console.log(`  Decision:  ${output.humanDecision}`);
    console.log(`  Quality:   ${output.qualityScore}/10`);
    console.log(`\n  Draft preview: "${output.draft.slice(0, 150)}..."`);
  } else {
    console.log(`  ❌ Pipeline ${result.status}`);
  }

  console.log("\n✅ Chapter 12 complete! Human-in-the-loop approval working.");
  console.log("   Next up: Chapter 13 — Guardrails: Making Agents Safe");
}

main().catch((error) => {
  console.error("\n❌ Error:", error.message);
  process.exit(1);
});
