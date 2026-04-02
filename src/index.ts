// ============================================
// Chapter 14: Provider Switching
// File: src/index.ts
// ============================================
//
// Demonstrates model configuration, tier selection, and failover.

import { mastra } from "./mastra/index.js";
import { getModel, logModelConfig } from "./config/models.js";
import { generateWithFailover, estimateCost } from "./config/model-factory.js";

async function main() {
  console.log("===========================================");
  console.log(" Chapter 14: Provider Switching");
  console.log("===========================================\n");

  // Display current model configuration
  logModelConfig();

  console.log("\n  Configure via environment variables:");
  console.log("    MODEL_PROVIDER=ollama-cloud");
  console.log("    MODEL_QUALITY=cogito-2.1:671b");
  console.log("    MODEL_FAST=gemma3");
  console.log("");

  const agent = mastra.getAgent("copywriter-agent");
  const prompt = "Write a short Instagram caption about healthy morning habits";

  console.log(`📝 Generating with failover...`);
  console.log(`   Primary: ${getModel("quality")}`);
  console.log(`   Backup:  ${getModel("fast")}\n`);

  const response = await generateWithFailover(
    agent,
    prompt,
    getModel("fast") // Fallback to fast model if primary fails
  );

  console.log("🤖 Response:");
  console.log("-------------------------------------------");
  console.log(response.text);
  console.log("-------------------------------------------");

  // Cost estimation
  if (response.usage) {
    const cost = estimateCost(
      response.usage.inputTokens ?? 0,
      response.usage.outputTokens ?? 0,
      getModel("quality")
    );
    console.log(`\n💰 Cost estimate: $${cost.totalCost.toFixed(6)}`);
    console.log(`   Input:  ${response.usage.inputTokens} tokens ($${cost.inputCost.toFixed(6)})`);
    console.log(`   Output: ${response.usage.outputTokens} tokens ($${cost.outputCost.toFixed(6)})`);
  }

  console.log("\n✅ Chapter 14 complete! Provider switching configured.");
  console.log("   Next up: Chapter 15 — Advanced Workflows");
}

main().catch((error) => {
  console.error("\n❌ Error:", error.message);
  process.exit(1);
});
