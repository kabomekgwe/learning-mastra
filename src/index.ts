// ============================================
// Chapter 05: Workflows - Orchestrating Multi-Step AI Pipelines
// File: src/index.ts
// ============================================
//
// This chapter demonstrates Mastra workflows — deterministic, multi-step
// pipelines that chain operations in a defined order.
//
// We run the Content Production Pipeline:
// Research → Brief → Draft → Review
//
// KEY DIFFERENCE from agents:
// - Agents decide what to do (open-ended reasoning)
// - Workflows follow a fixed path (deterministic steps)
// - Use workflows when you know the steps upfront

import { mastra } from "./mastra/index.js";

async function main() {
  console.log("===========================================");
  console.log(" Chapter 05: Workflows - Multi-Step Pipelines");
  console.log("===========================================\n");

  // Get the workflow from the Mastra registry.
  // Workflows are registered just like agents, and retrieved by ID.
  const workflow = mastra.getWorkflow("content-pipeline");
  console.log(`✓ Workflow loaded: "${workflow.id}"\n`);

  // Define the workflow input — this kicks off the pipeline.
  const input = {
    platform: "instagram" as const,
    topic: "AI-powered fitness coaching",
  };

  console.log(`🚀 Running content pipeline:`);
  console.log(`   Platform: ${input.platform}`);
  console.log(`   Topic: "${input.topic}"\n`);

  // Execute the workflow.
  //
  // Step 1: createRun() — Creates a workflow run instance.
  //   Each run has its own state and can be tracked independently.
  //   In production, you'd store the run ID for monitoring.
  //
  // Step 2: run.start() — Executes all steps sequentially.
  //   Returns the final result after all steps complete.
  //   Blocks until the entire pipeline finishes.
  const run = await workflow.createRun();
  const result = await run.start({ inputData: input });

  console.log("\n-------------------------------------------");
  console.log("📊 Pipeline Result:");
  console.log("-------------------------------------------");

  // The result is a discriminated union based on `status`.
  // Possible statuses: 'success' | 'failed' | 'suspended' | 'tripwire' | 'paused'
  if (result.status === "success") {
    const output = result.result;

    console.log(`\n  Platform:     ${output.platform}`);
    console.log(`  Content Type: ${output.contentType}`);
    console.log(`  Quality:      ${output.qualityScore}/10`);
    console.log(`  Engagement:   ${output.engagementPrediction}/10`);
    console.log(`  Approved:     ${output.approved ? "✅ Yes" : "❌ No"}`);

    console.log(`\n  📝 Draft:`);
    console.log(`  ${"-".repeat(40)}`);
    for (const line of output.draft.split("\n")) {
      console.log(`  ${line}`);
    }
    console.log(`  ${"-".repeat(40)}`);

    console.log(`\n  💡 Feedback:`);
    for (const item of output.feedback) {
      console.log(`     • ${item}`);
    }
  } else if (result.status === "failed") {
    console.log(`\n  ❌ Pipeline failed: ${result.error}`);
  } else if (result.status === "suspended") {
    // Suspended workflows are covered in Chapter 12 (Human-in-the-Loop)
    console.log(`\n  ⏸️  Pipeline suspended (waiting for human input)`);
  }

  // ─── Demo 2: Run the pipeline for multiple platforms ───
  console.log("\n\n===========================================");
  console.log(" Running pipeline for multiple platforms...");
  console.log("===========================================\n");

  const platforms = ["twitter", "linkedin", "tiktok"] as const;

  for (const p of platforms) {
    console.log(`\n📌 ${p.toUpperCase()}:`);
    const multiRun = await workflow.createRun();
    const multiResult = await multiRun.start({
      inputData: { platform: p, topic: "Sustainable fashion" },
    });

    if (multiResult.status === "success") {
      const o = multiResult.result;
      console.log(
        `   ✓ ${o.contentType} | Quality: ${o.qualityScore}/10 | ` +
          `Engagement: ${o.engagementPrediction}/10 | ` +
          `${o.approved ? "Approved ✅" : "Needs revision ❌"}`
      );
    } else {
      console.log(`   ✗ Failed`);
    }
  }

  console.log("\n\n✅ Chapter 05 complete! You've built a multi-step content pipeline.");
  console.log("   Next up: Chapter 06 — Memory: Message History & Observational Memory");
}

main().catch((error) => {
  console.error("\n❌ Error:", error.message);
  if (error.message?.includes("API key") || error.message?.includes("401")) {
    console.error("\n💡 Hint: Set OLLAMA_API_KEY in your .env file.");
  }
  process.exit(1);
});
