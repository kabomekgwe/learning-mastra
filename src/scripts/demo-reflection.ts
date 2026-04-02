// ============================================
// Chapter 42: Agent Reflection - Self-Critique Loop
// File: src/scripts/demo-reflection.ts
// ============================================
//
// Demonstrates the reflection loop workflow: an agent writes a draft,
// critiques itself, and iteratively refines until quality passes.
//
// Usage: npx tsx src/scripts/demo-reflection.ts

import { mastra } from "../mastra/index.js";

async function main() {
  console.log("═══════════════════════════════════════════");
  console.log("  Chapter 42: Agent Reflection Demo");
  console.log("  Self-Critique Loop");
  console.log("═══════════════════════════════════════════\n");

  const topic = "AI-powered morning routines for productivity";
  const platform = "instagram" as const;

  console.log(`  📝 Topic:    ${topic}`);
  console.log(`  📱 Platform: ${platform}\n`);
  console.log("━━━ Starting Reflection Loop ━━━\n");

  const workflow = mastra.getWorkflow("reflection-loop");
  const run = await workflow.createRun();
  const result = await run.start({
    inputData: { topic, platform },
  });

  if (result.status === "success") {
    const r = result.result;

    console.log("\n━━━ Results ━━━\n");
    console.log(`  🔄 Iterations:   ${r.iteration}`);
    console.log(`  ⭐ Final score:  ${r.qualityScore}/10`);
    console.log(`  ✅ Passed:       ${r.passed}`);
    console.log(`  💬 Last feedback: ${r.feedback.slice(0, 120)}...`);
    console.log("\n  📄 Final draft:");
    console.log("  ─────────────────────────────────────");
    console.log(`  ${r.draft.slice(0, 500)}${r.draft.length > 500 ? "..." : ""}`);
    console.log("  ─────────────────────────────────────");
  } else {
    console.log(`\n  ❌ Workflow ${result.status}`);
    if ("error" in result) {
      console.log(`  Error: ${result.error}`);
    }
  }

  console.log("\n═══════════════════════════════════════════");
  console.log("  Demo Complete!");
  console.log("═══════════════════════════════════════════\n");
}

main().catch((error) => {
  console.error("Demo error:", error.message);
  process.exit(1);
});
