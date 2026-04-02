// ============================================
// Chapter 45: Cost-Aware Model Routing
// File: src/scripts/demo-cost-routing.ts
// ============================================
//
// Demonstrates cost-aware model routing: queries are automatically
// routed to the cheapest model that can handle their complexity.
//
// Usage: npx tsx src/scripts/demo-cost-routing.ts

import { mastra } from "../mastra/index.js";
import {
  TokenBudget,
  costAwareGenerate,
  analyzeComplexity,
} from "../config/cost-router.js";
import { logModelConfig } from "../config/models.js";

async function main() {
  console.log("═══════════════════════════════════════════");
  console.log("  Chapter 45: Cost-Aware Model Routing");
  console.log("═══════════════════════════════════════════\n");

  // ─── 1. Show model config ───
  logModelConfig();
  console.log();

  // ─── 2. Create a budget ───
  const budget = new TokenBudget(0.05);
  console.log("💰 Token budget: $0.05\n");

  // ─── 3. Test queries of varying complexity ───
  const queries = [
    "Say hello",
    "What day is it?",
    "Write a short Instagram caption about yoga",
    "Suggest 5 hashtags for a fitness post",
    "Create a detailed content strategy comparing Instagram Reels vs TikTok for fitness brands",
    "Analyze engagement trends across all platforms, identify top performers, and create a comprehensive quarterly report with recommendations",
  ];

  const agent = mastra.getAgent("ask-agent");

  console.log("━━━ Query Routing Results ━━━\n");

  for (const query of queries) {
    // Show complexity analysis
    const analysis = analyzeComplexity(query);
    console.log(`  📝 "${query}"`);
    console.log(
      `     Complexity: ${analysis.complexityScore}/10 → Tier: ${analysis.tier}`
    );
    console.log(`     Reasoning: ${analysis.reasoning}`);

    // Run cost-aware generation
    const result = await costAwareGenerate(agent, query, budget);
    console.log(`     Model: ${result.model}`);
    console.log(`     Response: "${result.text.slice(0, 100)}..."`);
    console.log(
      `     Cost: $${result.estimatedCost.toFixed(6)} | Budget remaining: $${budget.remaining.toFixed(6)}`
    );
    console.log();
  }

  // ─── 4. Budget summary ───
  const summary = budget.summary;
  console.log("━━━ Budget Summary ━━━\n");
  console.log(`  💰 Total cost:     $${summary.totalCost.toFixed(6)}`);
  console.log(`  📥 Input tokens:   ${summary.totalInputTokens}`);
  console.log(`  📤 Output tokens:  ${summary.totalOutputTokens}`);
  console.log(`  🔄 API calls:      ${summary.callCount}`);
  console.log(`  💵 Remaining:      $${budget.remaining.toFixed(6)}`);
  console.log(`  ⚠️  Exhausted:     ${budget.exhausted}`);

  console.log("\n═══════════════════════════════════════════");
  console.log("  Cost-Aware Routing Demo Complete!");
  console.log("═══════════════════════════════════════════\n");
}

main().catch((error) => {
  console.error("Demo error:", error.message);
  process.exit(1);
});
