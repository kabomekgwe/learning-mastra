// ============================================
// Chapter 53: Episodic Memory Consolidation Demo
// File: src/scripts/demo-consolidation.ts
// ============================================
//
// Records 5 episodes of varying quality, consolidates them into
// generalized rules, and shows how they would be injected into
// an agent's working memory.
//
// Usage: npx tsx src/scripts/demo-consolidation.ts

import { Agent } from "@mastra/core/agent";
import { mastra } from "../mastra/index.js";
import { EpisodicMemory } from "../mastra/memory/consolidation.js";

async function main() {
  console.log("═══════════════════════════════════════════");
  console.log("  Chapter 53: Episodic Memory Consolidation");
  console.log("  Learning from Past Interactions");
  console.log("═══════════════════════════════════════════\n");

  const memory = new EpisodicMemory();

  // Record episodes with varying quality
  const episodes = [
    {
      task: "Write Instagram caption for new sneaker launch",
      approach: "Used emoji-heavy casual tone with slang",
      outcome: "High engagement — 4.2% rate, 200+ comments",
      feedback: "Audience loved the casual vibe, emojis drove clicks",
      score: 9,
    },
    {
      task: "Write LinkedIn post about company culture",
      approach: "Used same casual/emoji tone as Instagram",
      outcome: "Low engagement — 0.3% rate, perceived as unprofessional",
      feedback: "LinkedIn audience expects more professional tone",
      score: 3,
    },
    {
      task: "Write Twitter thread about product features",
      approach: "Led with a provocative question hook, numbered points",
      outcome: "Good engagement — 2.8% rate, high retweet ratio",
      feedback: "Question hooks work well on Twitter, threading is effective",
      score: 8,
    },
    {
      task: "Write Instagram story for flash sale",
      approach: "Urgency-driven copy with countdown and scarcity language",
      outcome: "Very high engagement — 6.1% rate, drove conversions",
      feedback: "Scarcity + urgency is powerful for time-sensitive content",
      score: 10,
    },
    {
      task: "Write Twitter reply to customer complaint",
      approach: "Defensive tone, pointed to FAQ without empathy",
      outcome: "Negative reaction — went viral for wrong reasons",
      feedback: "Always lead with empathy for complaints, never be defensive",
      score: 2,
    },
  ];

  console.log("  📝 Recording 5 episodes...\n");

  for (const ep of episodes) {
    const recorded = memory.record(ep);
    const icon = ep.score >= 7 ? "✅" : ep.score >= 5 ? "🟡" : "❌";
    console.log(`  ${icon} [Score: ${ep.score}/10] ${ep.task.slice(0, 50)}`);
    console.log(`     ID: ${recorded.id.slice(0, 8)}`);
  }

  // Show filtering
  const highPerformers = memory.getEpisodes({ minScore: 7 });
  console.log(`\n  📊 High-performing episodes (score >= 7): ${highPerformers.length}`);

  const lowPerformers = memory.getEpisodes({ minScore: 1 });
  console.log(`  📊 All episodes: ${lowPerformers.length}`);

  // Consolidate with an agent
  console.log("\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
  console.log("  🧠 Consolidating episodes into rules...\n");

  const askAgent = mastra.getAgent("ask-agent") as unknown as Agent;
  const rules = await memory.consolidate(askAgent);

  console.log(`  📋 Extracted ${rules.length} rules:\n`);

  for (const rule of rules) {
    const confIcon =
      rule.confidence >= 0.8 ? "🟢" : rule.confidence >= 0.5 ? "🟡" : "🔴";
    console.log(`  ${confIcon} ${rule.rule}`);
    console.log(`     Confidence: ${(rule.confidence * 100).toFixed(0)}% | Evidence: ${rule.evidenceCount} episodes | ${rule.source}`);
    console.log();
  }

  // Show how rules would be injected
  console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
  console.log("  💉 Working Memory Injection Preview:\n");

  const injection = memory.formatRulesForInjection(rules);
  console.log(injection);

  console.log("\n═══════════════════════════════════════════");
  console.log("  Demo Complete!");
  console.log("═══════════════════════════════════════════\n");
}

main().catch((error) => {
  console.error("Demo error:", error.message);
  process.exit(1);
});
