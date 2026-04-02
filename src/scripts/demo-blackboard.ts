// ============================================
// Chapter 49: Blackboard - Shared Agent Workspace
// File: src/scripts/demo-blackboard.ts
// ============================================
//
// Demonstrates the blackboard pattern: agents read/write to a shared
// workspace, and a controller cascades work through the team.
//
// Usage: npx tsx src/scripts/demo-blackboard.ts

import { mastra } from "../mastra/index.js";
import { Blackboard } from "../mastra/orchestration/blackboard.js";
import { BlackboardController } from "../mastra/orchestration/blackboard-controller.js";

async function main() {
  console.log("═══════════════════════════════════════════");
  console.log("  Chapter 49: Blackboard Demo");
  console.log("  Shared Agent Workspace");
  console.log("═══════════════════════════════════════════\n");

  // --- Setup ---

  const board = new Blackboard();
  const contentSupervisor = mastra.getAgent("content-supervisor");
  const reviewAgent = mastra.getAgent("review-agent");

  const controller = new BlackboardController(board, {
    "content-supervisor": contentSupervisor,
    "review-agent": reviewAgent,
  });

  // Rule 1: When a trend appears, ask content-supervisor to draft content
  controller.addRule(
    "trend",
    "content-supervisor",
    "A new trend has been detected: {{data}}. " +
      "Draft a short, engaging Instagram post about this trend for our brand. " +
      "Return ONLY the post text."
  );

  // Rule 2: When content appears, ask review-agent to review it
  controller.addRule(
    "content",
    "review-agent",
    "Review the following social media draft for quality and brand consistency:\n\n{{data}}\n\n" +
      "Provide a score (1-10) and brief feedback."
  );

  console.log("  🏗️  Blackboard created");
  console.log("  📋 Rules configured:");
  console.log("     trend   → content-supervisor (draft content)");
  console.log("     content → review-agent (review draft)");
  console.log("     review  → log final result\n");

  // --- Step 1: Seed a trend ---

  console.log("━━━ Step 1: Seeding Trend ━━━\n");

  const trendEntry = board.write({
    agentId: "trend-monitor",
    category: "trend",
    data: "AI-powered fitness coaching is trending on TikTok — up 340% in 2 hours with #AIFitness",
    metadata: { platform: "tiktok", growth: "340%" },
  });

  console.log(`  📈 Trend posted: ${trendEntry.data.slice(0, 80)}...`);
  console.log(`     ID: ${trendEntry.id}\n`);

  // --- Step 2: Content supervisor reacts to trend ---

  console.log("━━━ Step 2: Content Supervisor Drafts ━━━\n");
  console.log("  ⏳ Generating content based on trend...\n");

  const trendRule = {
    category: "trend",
    agentId: "content-supervisor",
    promptTemplate:
      "A new trend has been detected: {{data}}. " +
      "Draft a short, engaging Instagram post about this trend for our brand. " +
      "Return ONLY the post text.",
  };

  const contentEntry = await controller.processEntry(trendEntry, trendRule);

  if (contentEntry) {
    console.log("  ✅ Content drafted and posted to blackboard");
    console.log(`     Category: ${contentEntry.category}`);
    console.log(`     Preview: ${contentEntry.data.slice(0, 150)}...\n`);
  }

  // --- Step 3: Review agent reacts to content ---

  console.log("━━━ Step 3: Review Agent Reviews ━━━\n");
  console.log("  ⏳ Reviewing content draft...\n");

  if (contentEntry) {
    const contentRule = {
      category: "content",
      agentId: "review-agent",
      promptTemplate:
        "Review the following social media draft for quality and brand consistency:\n\n{{data}}\n\n" +
        "Provide a score (1-10) and brief feedback.",
    };

    const reviewEntry = await controller.processEntry(contentEntry, contentRule);

    if (reviewEntry) {
      console.log("  ✅ Review posted to blackboard");
      console.log(`     Category: ${reviewEntry.category}`);
      console.log(`     Review: ${reviewEntry.data.slice(0, 200)}...\n`);
    }
  }

  // --- Final state ---

  console.log("━━━ Blackboard Final State ━━━\n");

  const allEntries = board.read();
  console.log(`  📊 Total entries: ${allEntries.length}\n`);

  for (const entry of allEntries.reverse()) {
    const time = new Date(entry.timestamp).toLocaleTimeString();
    console.log(`  [${time}] (${entry.category}) by ${entry.agentId}`);
    console.log(`     ${entry.data.slice(0, 120)}${entry.data.length > 120 ? "..." : ""}\n`);
  }

  console.log("━━━ Blackboard Summary ━━━\n");
  console.log(board.summary());

  console.log("\n═══════════════════════════════════════════");
  console.log("  Demo Complete!");
  console.log("═══════════════════════════════════════════\n");
}

main().catch((error) => {
  console.error("Demo error:", error.message);
  process.exit(1);
});
