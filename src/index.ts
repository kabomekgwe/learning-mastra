// ============================================
// Chapter 15: Advanced Workflows - Loops, Iteration, Composition
// File: src/index.ts
// ============================================
//
// Demonstrates advanced workflow patterns:
// - .dountil() for iterative quality refinement
// - Running the content factory for multiple platforms

import { mastra } from "./mastra/index.js";

async function main() {
  console.log("===========================================");
  console.log(" Chapter 15: Advanced Workflows");
  console.log("===========================================\n");

  const workflow = mastra.getWorkflow("content-factory");
  console.log(`✓ Workflow: "${workflow.id}"\n`);

  // Run the content factory for each platform
  const platforms = ["twitter", "instagram", "linkedin", "tiktok"] as const;
  const topic = "AI-powered fitness coaching";

  console.log(`🏭 Content Factory: "${topic}"\n`);

  for (const platform of platforms) {
    console.log(`\n━━━ ${platform.toUpperCase()} ━━━`);

    const run = await workflow.createRun();
    const result = await run.start({
      inputData: { platform, topic },
    });

    if (result.status === "success") {
      const output = result.result;
      console.log(`  ✅ ${output.contentType} | Score: ${output.qualityScore}/10 | Iterations: ${output.iteration}`);
      console.log(`  📝 "${output.draft.slice(0, 100)}..."`);
    } else {
      console.log(`  ❌ ${result.status}`);
    }
  }

  console.log("\n\n✅ Chapter 15 complete! Advanced workflow patterns working.");
  console.log("   Phase 3: ADVANCED MASTRA complete!");
  console.log("   Next up: Chapter 16 — Next.js Integration (Phase 4: SaaS)");
}

main().catch((error) => {
  console.error("\n❌ Error:", error.message);
  process.exit(1);
});
