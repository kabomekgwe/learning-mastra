// ============================================
// Chapter 62: Dynamic Team Formation Demo
// File: src/scripts/demo-team-assembly.ts
// ============================================
//
// Demonstrates automatic team assembly from a capability registry.
// Different tasks get different teams — no hardcoded assignments.
//
// Usage: npx tsx src/scripts/demo-team-assembly.ts

import {
  TeamAssembler,
  DEFAULT_AGENT_PROFILES,
  type TaskRequirement,
} from "../mastra/orchestration/team-assembler.js";

function logTeamResult(label: string, req: TaskRequirement, assembler: TeamAssembler) {
  console.log(`  📋 Task: ${label}`);
  console.log(`  📌 Required: ${req.requiredCapabilities.join(", ")}`);
  if (req.optionalCapabilities?.length) {
    console.log(`  📎 Optional: ${req.optionalCapabilities.join(", ")}`);
  }
  console.log();

  const result = assembler.assembleTeam(req);

  console.log("  👥 Assembled Team:\n");
  for (const agent of result.team) {
    const score = result.matchScores.get(agent.agentId) ?? 0;
    console.log(`    ${agent.agentId} (score: ${score}, tier: ${agent.costTier})`);
    console.log(`      Capabilities: ${agent.capabilities.join(", ")}`);
  }

  console.log(`\n  ✅ Coverage: ${result.coverage.join(", ")}`);
  if (result.gaps.length > 0) {
    console.log(`  ⚠️  Gaps: ${result.gaps.join(", ")}`);
  } else {
    console.log("  ✅ No gaps — all required capabilities covered");
  }
  console.log();
}

async function main() {
  console.log("═══════════════════════════════════════════");
  console.log("  Chapter 62: Dynamic Team Formation Demo");
  console.log("  Auto-Assemble Agent Teams");
  console.log("═══════════════════════════════════════════\n");

  const assembler = new TeamAssembler();
  assembler.registerAll(DEFAULT_AGENT_PROFILES);

  console.log(`  📦 Registry: ${assembler.getRegistry().length} agents registered\n`);

  // --- Scenario 1: Viral content creation ---
  console.log("━━━ Scenario 1: Viral TikTok Content ━━━\n");
  logTeamResult(
    "Create viral TikTok content about morning routines",
    {
      requiredCapabilities: ["content_writing", "hashtag_research", "trend_research"],
      optionalCapabilities: ["engagement_metrics"],
      maxTeamSize: 3,
    },
    assembler,
  );

  // --- Scenario 2: Customer complaint handling ---
  console.log("━━━ Scenario 2: Customer Complaints ━━━\n");
  logTeamResult(
    "Handle customer complaints about shipping delays",
    {
      requiredCapabilities: ["customer_service", "escalation", "analytics"],
      optionalCapabilities: ["sentiment_analysis"],
      maxTeamSize: 3,
    },
    assembler,
  );

  // --- Scenario 3: Full campaign (gap analysis) ---
  console.log("━━━ Scenario 3: Full Content Campaign ━━━\n");
  logTeamResult(
    "Full content campaign with analytics and influencer outreach",
    {
      requiredCapabilities: [
        "content_writing",
        "hashtag_research",
        "trend_research",
        "content_review",
        "analytics",
        "influencer_discovery",
        "team_coordination",
        "video_production", // This capability doesn't exist — will show as gap
      ],
      maxTeamSize: 5,
    },
    assembler,
  );

  // --- Registry overview ---
  console.log("━━━ Full Registry ━━━\n");
  for (const agent of assembler.getRegistry()) {
    console.log(`  ${agent.agentId}: ${agent.description}`);
    console.log(`    Capabilities: ${agent.capabilities.join(", ")}`);
    console.log(`    Cost tier: ${agent.costTier}\n`);
  }
}

main().catch(console.error);
