// ============================================
// Chapter 81: Custom Eval Scorers Demo
// File: src/scripts/demo-custom-scorers.ts
// ============================================
//
// Generate content via copywriter-agent, score with all 4
// custom scorers + composite, and display a results table.
//
// Usage: npx tsx src/scripts/demo-custom-scorers.ts

import { Agent } from "@mastra/core/agent";
import { mastra } from "../mastra/index.js";
import {
  engagementPredictionScorer,
  brandAlignmentScorer,
  platformFitScorer,
  hookStrengthScorer,
  socialMediaCompositeScorer,
  type ScoreResult,
} from "../mastra/evals/custom-scorers.js";

async function main() {
  console.log("═══════════════════════════════════════════");
  console.log("  Chapter 81: Custom Eval Scorers");
  console.log("  Domain-Specific Quality Measurement");
  console.log("═══════════════════════════════════════════\n");

  const copywriter = mastra.getAgent("copywriter-agent") as unknown as Agent;
  const askAgent = mastra.getAgent("ask-agent") as unknown as Agent;

  // Generate content to evaluate
  const prompt =
    "Write an Instagram caption for a new sustainable fashion brand launching their summer collection. Tone: bold and eco-conscious. Platform: Instagram.";

  console.log("  Generating content to evaluate...\n");
  const response = await copywriter.generate(prompt);
  const content = response.text;

  console.log("  --- Generated Content ---");
  console.log(`  ${content.slice(0, 300)}${content.length > 300 ? "..." : ""}`);
  console.log("  -------------------------\n");

  // Score with individual scorers
  console.log("  Scoring with custom scorers...\n");
  const context = "Instagram post for sustainable fashion brand, summer collection launch";

  const scorers = [
    engagementPredictionScorer,
    brandAlignmentScorer,
    platformFitScorer,
    hookStrengthScorer,
  ];

  const results: ScoreResult[] = [];
  for (const scorer of scorers) {
    const result = await scorer.score(content, context, askAgent);
    results.push(result);
  }

  // Display results table
  console.log("  ┌──────────────────────────┬───────┬──────────┬────────┐");
  console.log("  │ Scorer                   │ Score │ Threshold│ Result │");
  console.log("  ├──────────────────────────┼───────┼──────────┼────────┤");

  for (const r of results) {
    const name = r.scorerName.padEnd(24);
    const score = r.score.toFixed(2).padStart(5);
    const threshold = r.threshold.toFixed(2).padStart(8);
    const result = r.passed ? " PASS " : " FAIL ";
    console.log(`  │ ${name} │ ${score} │ ${threshold} │ ${result} │`);
  }

  console.log("  └──────────────────────────┴───────┴──────────┴────────┘\n");

  // Show reasoning
  for (const r of results) {
    console.log(`  ${r.scorerName}: ${r.reasoning}\n`);
  }

  // Composite score
  console.log("  Running composite scorer...\n");
  const composite = await socialMediaCompositeScorer.score(content, context, askAgent);

  console.log(`  Composite Overall Score: ${composite.overall.toFixed(3)}`);
  console.log(`  All Passed: ${composite.passed ? "YES" : "NO"}\n`);

  console.log("═══════════════════════════════════════════");
  console.log("  Demo Complete!");
  console.log("═══════════════════════════════════════════\n");
}

main().catch((error) => {
  console.error("Demo error:", error.message);
  process.exit(1);
});
