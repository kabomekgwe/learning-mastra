// ============================================
// Chapter 50: Proactive Event-Driven Loop
// File: src/scripts/demo-proactive.ts
// ============================================
//
// Demonstrates the proactive autonomy loop: a perception agent
// evaluates context, decides if action is needed, and an action
// agent responds — all without human prompting.
//
// Usage: npx tsx src/scripts/demo-proactive.ts

import { mastra } from "../mastra/index.js";
import { ProactiveLoop } from "../mastra/orchestration/proactive-loop.js";
import { simulateContextProvider } from "../mastra/tools/event-trigger.js";

async function main() {
  console.log("═══════════════════════════════════════════");
  console.log("  Chapter 50: Proactive Event-Driven Loop");
  console.log("  Autonomous Agent Monitoring");
  console.log("═══════════════════════════════════════════\n");

  // --- Setup ---

  const scenarios = [
    "Trending topic detected: #AIFitness is up 340% on TikTok in the last 2 hours. " +
      "Multiple fitness influencers are posting about AI-powered workout plans.",
    "Engagement dropped 25% on Instagram this week compared to last week. " +
      "Stories reach is down 40%. Reels performance is stable.",
    "Normal day — no significant events or changes detected. " +
      "Engagement metrics are within expected ranges across all platforms.",
    "Competitor @FitTech just posted a viral reel with 2M views about morning routines. " +
      "Their comment section is full of our target audience asking for alternatives.",
  ];

  const contextProvider = simulateContextProvider(scenarios);
  const perceptionAgent = mastra.getAgent("ask-agent");
  const actionAgent = mastra.getAgent("copywriter-agent");

  const loop = new ProactiveLoop({
    intervalMs: 60_000, // 1 minute (won't use interval in demo)
    maxActionsPerHour: 3,
    perceptionAgent,
    actionAgent,
    contextProvider,
  });

  console.log("  🧠 Perception agent: ask-agent");
  console.log("  ✍️  Action agent:     copywriter-agent");
  console.log("  💰 Action budget:    3 per hour");
  console.log(`  📊 Scenarios:        ${scenarios.length}\n`);

  // --- Run 4 ticks manually ---

  for (let i = 0; i < 4; i++) {
    console.log(`━━━ Tick ${i + 1} of 4 ━━━\n`);
    console.log(`  📡 Context: ${scenarios[i]!.slice(0, 80)}...\n`);

    const result = await loop.runOnce();

    console.log("  🧠 Perception:");
    console.log(`     Should act: ${result.perception.shouldAct}`);
    console.log(`     Urgency:    ${result.perception.urgency}/10`);
    console.log(`     Reasoning:  ${result.perception.reasoning.slice(0, 150)}...`);

    if (result.action) {
      console.log("\n  ⚡ Action taken:");
      console.log(`     Type: ${result.action.actionType.slice(0, 80)}`);
      console.log(`     Response: ${result.action.response.slice(0, 200)}...`);
    } else {
      console.log("\n  💤 No action taken this tick");
    }

    console.log("");
  }

  // --- Summary ---

  console.log("━━━ Action Log Summary ━━━\n");

  const log = loop.getLog();
  const acted = log.filter((l) => l.action);
  const skipped = log.filter((l) => !l.action);

  console.log(`  📊 Total ticks:    ${log.length}`);
  console.log(`  ⚡ Actions taken:  ${acted.length}`);
  console.log(`  💤 Skipped:        ${skipped.length}\n`);

  for (const entry of log) {
    const time = new Date(entry.timestamp).toLocaleTimeString();
    const status = entry.action ? "✅ ACTED" : "⏭️  SKIPPED";
    console.log(
      `  [${time}] ${status} | urgency: ${entry.perception.urgency}/10 | ${entry.perception.reasoning.slice(0, 60)}...`
    );
  }

  console.log("\n═══════════════════════════════════════════");
  console.log("  Demo Complete!");
  console.log("═══════════════════════════════════════════\n");
}

main().catch((error) => {
  console.error("Demo error:", error.message);
  process.exit(1);
});
