// ============================================
// Chapter 86: Chain-of-Thought Steering Demo
// File: src/scripts/demo-cot.ts
// ============================================
//
// Demonstrates structured reasoning through predefined templates
// that guide an agent step-by-step through a thinking process.
//
// Usage: npx tsx src/scripts/demo-cot.ts

import { mastra } from "../mastra/index.js";
import { CoTSteerer, type CoTResult } from "../mastra/orchestration/cot-steerer.js";

function printResult(result: CoTResult): void {
  console.log(`\n  Template: ${result.templateName}`);
  console.log(`  Total duration: ${result.totalDurationMs}ms`);
  console.log(`  Steps completed: ${result.steps.length}\n`);

  for (const step of result.steps) {
    console.log(`  --- Step: ${step.stepName} (${step.durationMs}ms) ---`);
    console.log(`  ${step.output.slice(0, 300)}`);
    if (step.output.length > 300) console.log("  ...(truncated)");
    console.log();
  }

  console.log("  === Final Output ===");
  console.log(`  ${result.finalOutput.slice(0, 500)}`);
  if (result.finalOutput.length > 500) console.log("  ...(truncated)");
}

async function main() {
  console.log("===========================================");
  console.log("  Chapter 86: Chain-of-Thought Steering Demo");
  console.log("  Guided Reasoning with Templates");
  console.log("===========================================\n");

  const steerer = new CoTSteerer();
  const agent = mastra.getAgent("ask-agent");

  console.log(
    `Available templates: ${steerer.getTemplateNames().join(", ")}\n`
  );

  // --- Test 1: Content creation template ---
  console.log("============================================");
  console.log("  Test 1: Content Creation Template");
  console.log("============================================");

  const contentResult = await steerer.run(
    agent,
    "content-creation",
    "Create a LinkedIn post about the future of remote work"
  );
  printResult(contentResult);

  // --- Test 2: Problem analysis template ---
  console.log("\n============================================");
  console.log("  Test 2: Problem Analysis Template");
  console.log("============================================");

  const analysisResult = await steerer.run(
    agent,
    "problem-analysis",
    "Our Instagram engagement dropped 40% this month"
  );
  printResult(analysisResult);

  console.log("\n=== Demo complete ===");
}

main().catch(console.error);
