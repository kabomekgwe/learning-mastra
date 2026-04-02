// ============================================
// Chapter 54: Autonomous A/B Experiment Loop Demo
// File: src/scripts/demo-ab-experiment.ts
// ============================================
//
// Creates an experiment with 3 content variants, simulates
// engagement data (variant B performs best), evaluates for
// statistical significance, and shows the winner.
//
// Usage: npx tsx src/scripts/demo-ab-experiment.ts

import { ABExperiment } from "../mastra/orchestration/ab-experiment.js";

/** Simulate engagement with some randomness, centered on a base rate. */
function simulateBatches(
  baseRate: number,
  batchCount: number,
  batchSize: number
): Array<{ impressions: number; engagements: number }> {
  const batches: Array<{ impressions: number; engagements: number }> = [];

  for (let i = 0; i < batchCount; i++) {
    // Add some noise around the base rate
    const noise = (Math.random() - 0.5) * 0.04;
    const rate = Math.max(0, Math.min(1, baseRate + noise));
    const engagements = Math.round(batchSize * rate);
    batches.push({ impressions: batchSize, engagements });
  }

  return batches;
}

async function main() {
  console.log("═══════════════════════════════════════════");
  console.log("  Chapter 54: Autonomous A/B Experiment Loop");
  console.log("  Statistical Content Testing");
  console.log("═══════════════════════════════════════════\n");

  const experiment = new ABExperiment("caption-hook-test");

  // Add 3 variants with different hooks
  const variantA = experiment.addVariant(
    "Introducing our new product — here's what you need to know. #newlaunch",
    "Control: straightforward announcement"
  );

  const variantB = experiment.addVariant(
    "We almost didn't launch this. Here's why we did anyway... #newlaunch",
    "Curiosity gap hook increases engagement"
  );

  const variantC = experiment.addVariant(
    "3 reasons this changes everything for your morning routine. #newlaunch",
    "Numbered list hook drives clicks"
  );

  console.log("  📋 Experiment: caption-hook-test");
  console.log("  🧪 Testing: Which hook style drives more engagement?\n");
  console.log(`  Variant A (control): "${variantA.content.slice(0, 50)}..."`);
  console.log(`  Variant B (curiosity): "${variantB.content.slice(0, 50)}..."`);
  console.log(`  Variant C (numbered): "${variantC.content.slice(0, 50)}..."`);

  // Simulate engagement data — B performs best
  console.log("\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
  console.log("  📊 Simulating engagement data...\n");

  const batchesA = simulateBatches(0.032, 10, 1000); // 3.2% base rate
  const batchesB = simulateBatches(0.058, 10, 1000); // 5.8% base rate (winner)
  const batchesC = simulateBatches(0.041, 10, 1000); // 4.1% base rate

  for (const batch of batchesA) {
    experiment.recordMetric(variantA.id, batch.impressions, batch.engagements);
  }
  for (const batch of batchesB) {
    experiment.recordMetric(variantB.id, batch.impressions, batch.engagements);
  }
  for (const batch of batchesC) {
    experiment.recordMetric(variantC.id, batch.impressions, batch.engagements);
  }

  console.log("  ✅ Recorded 10 batches x 1,000 impressions per variant");
  console.log("     Total: 30,000 impressions across 3 variants\n");

  // Evaluate
  console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
  console.log("  🏆 Evaluating Results...\n");

  const result = experiment.evaluate();

  console.log("  Variant Results:");
  for (const vm of result.variants) {
    const variant = [variantA, variantB, variantC].find(
      (v) => v.id === vm.variantId
    );
    const label = variant === variantA ? "A (control)" : variant === variantB ? "B (curiosity)" : "C (numbered)";
    const isWinner = vm.variantId === result.winnerId;
    const icon = isWinner ? "🏆" : "  ";

    console.log(`  ${icon} ${label}:`);
    console.log(`     Impressions:    ${vm.impressions.toLocaleString()}`);
    console.log(`     Engagements:    ${vm.engagements.toLocaleString()}`);
    console.log(`     Rate:           ${(vm.engagementRate * 100).toFixed(2)}%`);
    console.log(`     Sample batches: ${vm.samples.length}`);
    console.log();
  }

  console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
  console.log("  📈 Statistical Analysis:\n");

  const sigIcon = result.significant ? "✅" : "⚠️";
  console.log(`  ${sigIcon} Significant: ${result.significant}`);
  console.log(`  📊 p-value:      ${result.pValue.toFixed(4)}`);
  console.log(`  📈 Improvement:  ${result.improvement.toFixed(1)}% over control`);
  console.log(`  🏆 Winner:       ${result.winnerId}`);
  console.log(`\n  💡 Insight: ${result.insight}`);

  // Bonus: show the t-test works with known data
  console.log("\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
  console.log("  🔬 T-test Sanity Check:\n");

  const obvious = ABExperiment.tTest([0.1, 0.12, 0.11, 0.09, 0.1], [0.5, 0.48, 0.52, 0.51, 0.49]);
  console.log(`  Clearly different samples: p = ${obvious.toFixed(6)} (should be << 0.05)`);

  const similar = ABExperiment.tTest([0.1, 0.12, 0.11, 0.09, 0.1], [0.1, 0.11, 0.09, 0.12, 0.1]);
  console.log(`  Nearly identical samples:  p = ${similar.toFixed(6)} (should be > 0.05)`);

  console.log("\n═══════════════════════════════════════════");
  console.log("  Demo Complete!");
  console.log("═══════════════════════════════════════════\n");
}

main().catch((error) => {
  console.error("Demo error:", error.message);
  process.exit(1);
});
