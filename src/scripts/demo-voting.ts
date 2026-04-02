// ============================================
// Chapter 60: Agent Voting / Consensus Demo
// File: src/scripts/demo-voting.ts
// ============================================
//
// Demonstrates parallel response generation with scoring-based
// consensus. The same agent generates N responses and the best wins.
//
// Usage: npx tsx src/scripts/demo-voting.ts

import { mastra } from "../mastra/index.js";
import { voteOnResponse } from "../mastra/orchestration/voting.js";

async function main() {
  console.log("═══════════════════════════════════════════");
  console.log("  Chapter 60: Agent Voting Demo");
  console.log("  Consensus via Parallel Generation");
  console.log("═══════════════════════════════════════════\n");

  const copywriter = mastra.getAgent("copywriter-agent");

  // --- Round 1: 3 instances ---
  const prompt1 =
    "Write an Instagram caption about sustainable fashion for Gen Z";

  console.log("━━━ Round 1: 3 Instances ━━━\n");
  console.log(`  📋 Prompt: ${prompt1}\n`);

  const result1 = await voteOnResponse(prompt1, copywriter as any, {
    instances: 3,
  });

  console.log("  📊 Candidates:\n");
  for (const c of result1.candidates) {
    const preview = c.response.slice(0, 80).replace(/\n/g, " ");
    const isWinner = c === result1.winner ? " 🏆" : "";
    console.log(`    [${c.score}pts] ${preview}...${isWinner}`);
  }

  console.log(`\n  🏆 Winner: ${result1.winner.agentId}`);
  console.log(`  📈 Score: ${result1.winner.score}`);
  console.log(`  🎯 Confidence: ${result1.confidence}`);
  console.log(`  📐 Scoring: ${result1.scoringMethod}`);

  // --- Round 2: 5 instances, different prompt ---
  const prompt2 =
    "Write a TikTok caption about the benefits of cold showers, make it funny and relatable";

  console.log("\n━━━ Round 2: 5 Instances ━━━\n");
  console.log(`  📋 Prompt: ${prompt2}\n`);

  const result2 = await voteOnResponse(prompt2, copywriter as any, {
    instances: 5,
  });

  console.log("  📊 Candidates:\n");
  for (const c of result2.candidates) {
    const preview = c.response.slice(0, 80).replace(/\n/g, " ");
    const isWinner = c === result2.winner ? " 🏆" : "";
    console.log(`    [${c.score}pts] ${preview}...${isWinner}`);
  }

  console.log(`\n  🏆 Winner: ${result2.winner.agentId}`);
  console.log(`  📈 Score: ${result2.winner.score}`);
  console.log(`  🎯 Confidence: ${result2.confidence}`);
  console.log(`  📐 Scoring: ${result2.scoringMethod}`);

  // --- Comparison ---
  console.log("\n━━━ Comparison ━━━\n");
  console.log(`  3 instances -> confidence: ${result1.confidence}`);
  console.log(`  5 instances -> confidence: ${result2.confidence}`);
  console.log(
    "  More instances generally yield higher confidence in the winner.",
  );
}

main().catch(console.error);
