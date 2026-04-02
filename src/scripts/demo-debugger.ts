// ============================================
// Chapter 82: Agent Decision Debugger Demo
// File: src/scripts/demo-debugger.ts
// ============================================
//
// Trace agent reasoning, run counterfactual analysis,
// and show where decisions diverge.
//
// Usage: npx tsx src/scripts/demo-debugger.ts

import { Agent } from "@mastra/core/agent";
import { mastra } from "../mastra/index.js";
import { DecisionDebugger } from "../mastra/testing/decision-debugger.js";

async function main() {
  console.log("═══════════════════════════════════════════");
  console.log("  Chapter 82: Agent Decision Debugger Demo");
  console.log("  Trace Why Agents Decide What They Decide");
  console.log("═══════════════════════════════════════════\n");

  const askAgent = mastra.getAgent("ask-agent") as unknown as Agent;
  const debugger_ = new DecisionDebugger();

  // 1. Trace a decision
  console.log("  1. Tracing agent reasoning...\n");

  const traceInput =
    "Should we focus on Instagram Reels or TikTok for our fitness brand?";
  const trace = await debugger_.trace(askAgent, traceInput);

  console.log(debugger_.formatTrace(trace));
  console.log("");

  // 2. Counterfactual analysis
  console.log("  2. Running counterfactual analysis...\n");

  const originalInput =
    "Should we focus on Instagram Reels or TikTok for our fitness brand?";
  const modifiedInput =
    "Should we focus on Instagram Reels or TikTok for our luxury fashion brand?";

  console.log(`  Original: "${originalInput}"`);
  console.log(`  Modified: "${modifiedInput}"\n`);

  const counterfactual = await debugger_.counterfactual(
    askAgent,
    originalInput,
    modifiedInput
  );

  console.log("  --- Original Output (first 300 chars) ---");
  console.log(`  ${counterfactual.originalOutput.slice(0, 300)}`);
  console.log("");

  console.log("  --- Modified Output (first 300 chars) ---");
  console.log(`  ${counterfactual.modifiedOutput.slice(0, 300)}`);
  console.log("");

  console.log("  --- Divergence Point ---");
  console.log(`  ${counterfactual.divergencePoint}`);
  console.log("");

  console.log("═══════════════════════════════════════════");
  console.log("  Demo Complete!");
  console.log("═══════════════════════════════════════════\n");
}

main().catch((error) => {
  console.error("Demo error:", error.message);
  process.exit(1);
});
