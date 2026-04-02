// ============================================
// Chapter 90: Agent Versioning Demo
// File: src/scripts/demo-versioning.ts
// ============================================
//
// Demonstrates running multiple agent versions side by side
// with traffic splitting, metrics tracking, and rollback.
//
// Usage: npx tsx src/scripts/demo-versioning.ts

import { Agent } from "@mastra/core/agent";
import { getModel } from "../config/models.js";
import {
  AgentVersionManager,
  type VersionComparisonReport,
} from "../mastra/orchestration/agent-versioning.js";

function printReport(report: VersionComparisonReport): void {
  console.log(`\n  Agent: ${report.agentId}`);
  for (const v of report.versions) {
    console.log(
      `    ${v.version} | calls: ${v.calls} | avgScore: ${v.avgScore} | errorRate: ${v.errorRate} | status: ${v.status}`
    );
  }
  console.log(`  Recommendation: ${report.recommendation}`);
}

async function main() {
  console.log("===========================================");
  console.log("  Chapter 90: Agent Versioning Demo");
  console.log("  Side-by-Side Agent Version Management");
  console.log("===========================================\n");

  const versionManager = new AgentVersionManager();

  // --- Create two versions of a content agent ---
  console.log("--- Registering agent versions ---\n");

  const v1Agent = new Agent({
    id: "content-agent-v1",
    name: "Content Agent v1",
    instructions:
      "You are a social media content creator. Write engaging, professional content. Keep responses concise (2-3 sentences max).",
    model: getModel("quality"),
  });

  const v2Agent = new Agent({
    id: "content-agent-v2",
    name: "Content Agent v2",
    instructions:
      "You are a social media content creator. Write punchy, viral-style content with hooks and CTAs. Use emojis sparingly. Keep responses concise (2-3 sentences max).",
    model: getModel("fast"),
  });

  versionManager.registerVersion("content-agent", "v1", v1Agent, 90, "active");
  versionManager.registerVersion("content-agent", "v2", v2Agent, 10, "canary");

  console.log("  v1 (quality model): 90% traffic — active");
  console.log("  v2 (fast model): 10% traffic — canary\n");

  // --- Run 10 calls with traffic splitting ---
  console.log("--- Running 10 calls with traffic splitting ---\n");

  const prompts = [
    "Write a fitness motivation post",
    "Create a product launch teaser",
    "Draft a community engagement question",
    "Write a tip about healthy eating",
    "Create a weekend workout challenge post",
    "Write a success story highlight",
    "Draft a Monday motivation post",
    "Create a behind-the-scenes post",
    "Write a user testimonial highlight",
    "Draft a seasonal fitness tip",
  ];

  for (let i = 0; i < prompts.length; i++) {
    const result = await versionManager.call("content-agent", prompts[i]);
    console.log(`  Call ${i + 1} [${result.version}] (${result.durationMs}ms)`);
    console.log(`    Prompt: ${prompts[i]}`);
    console.log(`    Response: ${result.response.slice(0, 100)}...`);

    // Simulate quality scores
    const score = result.version === "v1" ? 7 + Math.random() * 3 : 5 + Math.random() * 3;
    versionManager.recordScore("content-agent", result.version, score);
    console.log(`    Score: ${score.toFixed(1)}\n`);
  }

  // --- Comparison report ---
  console.log("--- Version comparison report ---");
  printReport(versionManager.compareVersions("content-agent"));

  // --- Promote v1 ---
  console.log("\n--- Promoting v1 to 100% ---");
  versionManager.promote("content-agent", "v1");
  printReport(versionManager.compareVersions("content-agent"));

  // --- Rollback scenario ---
  console.log("\n--- Simulating rollback to v2 ---");
  versionManager.rollback("content-agent", "v2");
  printReport(versionManager.compareVersions("content-agent"));

  console.log("\n=== Demo complete ===");
}

main().catch(console.error);
