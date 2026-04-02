// ============================================
// Chapter 48: Multi-Agent Debate Demo
// File: src/scripts/demo-debate.ts
// ============================================
//
// Demonstrates multi-agent debate: three specialist agents debate a
// strategic question, then a judge synthesizes the consensus.
//
// Usage: npx tsx src/scripts/demo-debate.ts

import { mastra } from "../mastra/index.js";
import { debateJudge } from "../mastra/agents/debate-judge.js";
import { runDebate } from "../mastra/orchestration/debate.js";

async function main() {
  console.log("═══════════════════════════════════════════");
  console.log("  Chapter 48: Multi-Agent Debate Demo");
  console.log("  Multi-Agent Debate with Consensus");
  console.log("═══════════════════════════════════════════\n");

  // Retrieve three specialist agents as debaters
  const researchAgent = mastra.getAgent("research-agent");
  const copywriterAgent = mastra.getAgent("copywriter-agent");
  const reviewAgent = mastra.getAgent("review-agent");

  const debaters = [researchAgent, copywriterAgent, reviewAgent];
  const prompt =
    "Should our fitness brand client invest more in short-form TikTok videos or long-form Instagram carousels for Q3? Consider engagement, reach, production cost, and brand building.";

  console.log(`  📋 Debate prompt:\n  ${prompt}\n`);
  console.log(`  👥 Participants: ${debaters.map((a) => a.name).join(", ")}`);
  console.log(`  ⚖️  Judge: ${debateJudge.name}`);
  console.log(`  🔄 Rounds: 2\n`);
  console.log("━━━ Starting Debate ━━━");

  const result = await runDebate(prompt, debaters, debateJudge, {
    rounds: 2,
    verbose: true,
  });

  // --- Final results ---
  console.log("\n━━━ Debate Results ━━━\n");
  console.log(`  🔄 Total rounds: ${result.totalRounds}`);
  console.log(`  👥 Participants: ${result.participants.join(", ")}\n`);

  console.log("  ⚖️  Judge Reasoning:");
  console.log("  ─────────────────────────────────────");
  console.log(`  ${result.judgeReasoning.slice(0, 500)}${result.judgeReasoning.length > 500 ? "..." : ""}`);
  console.log("  ─────────────────────────────────────\n");

  console.log("  ✅ Consensus:");
  console.log("  ─────────────────────────────────────");
  console.log(`  ${result.consensus.slice(0, 500)}${result.consensus.length > 500 ? "..." : ""}`);
  console.log("  ─────────────────────────────────────");

  console.log("\n═══════════════════════════════════════════");
  console.log("  Demo Complete!");
  console.log("═══════════════════════════════════════════\n");
}

main().catch((error) => {
  console.error("Demo error:", error.message);
  process.exit(1);
});
