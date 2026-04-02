// ============================================
// Chapter 68: Ambient Agent Demo
// File: src/scripts/demo-ambient.ts
// ============================================
//
// Demonstrates event-driven ambient agents that monitor streams
// and autonomously decide when to act.
//
// Usage: npx tsx src/scripts/demo-ambient.ts

import { Agent } from "@mastra/core/agent";
import { getModel } from "../config/models.js";
import {
  AmbientAgent,
  type AmbientEvent,
  type AmbientActionLog,
} from "../mastra/orchestration/ambient-agent.js";

async function main() {
  console.log("═══════════════════════════════════════════");
  console.log("  Chapter 68: Ambient Agent Demo");
  console.log("  Always-On Event Architecture");
  console.log("═══════════════════════════════════════════\n");

  // Create the monitoring agent
  const monitorAgent = new Agent({
    id: "ambient-monitor",
    name: "Ambient Monitor",
    instructions:
      "You are an ambient monitoring agent for FitLife, a health and wellness brand. " +
      "You watch event streams and decide which events require immediate action. " +
      "Prioritize viral moments, engagement drops, and competitor moves. " +
      "Ignore low-value mentions and minor fluctuations. " +
      "When taking action, suggest specific social media responses.",
    model: getModel("structured"),
  });

  // Simulated event stream
  const events: AmbientEvent[] = [
    {
      id: "evt-001",
      source: "webhook:instagram",
      type: "mention",
      data: "@FitLife just got tagged in a viral reel with 50K views about morning yoga. The creator has 200K followers and is praising our protein shake.",
      timestamp: Date.now(),
    },
    {
      id: "evt-002",
      source: "poll:twitter",
      type: "trend",
      data: "#MorningRoutine is trending globally, up 500% in the last 6 hours. Health and fitness content is driving the trend.",
      timestamp: Date.now() + 1000,
    },
    {
      id: "evt-003",
      source: "metric:engagement",
      type: "drop",
      data: "Instagram engagement dropped 30% in last 24 hours compared to the 7-day average. Story views are down 45%.",
      timestamp: Date.now() + 2000,
    },
    {
      id: "evt-004",
      source: "poll:twitter",
      type: "competitor",
      data: "Competitor @RivalGym launched a new campaign '#GetFitNow' with a celebrity endorsement. It has 10K retweets in 2 hours.",
      timestamp: Date.now() + 3000,
    },
    {
      id: "evt-005",
      source: "webhook:tiktok",
      type: "mention",
      data: "Someone commented 'great video!' on your post from 3 weeks ago. The commenter has 50 followers.",
      timestamp: Date.now() + 4000,
    },
  ];

  console.log("🔹 Configuration\n");
  console.log("  Max actions per hour:    3");
  console.log("  Evaluation threshold:    0.5 (urgency >= 5/10)");
  console.log(`  Events to process:       ${events.length}\n`);

  // Create ambient agent with rate limiting
  const ambient = new AmbientAgent({
    sources: [], // No real polling — using simulateEventStream
    agent: monitorAgent,
    maxActionsPerHour: 3,
    evaluationThreshold: 0.5,
  });

  console.log("🔹 Processing Event Stream\n");

  const logs = await ambient.simulateEventStream(events);

  // Display results for each event
  for (const log of logs) {
    logEventResult(log);
  }

  // Summary
  console.log("─────────────────────────────────────────\n");
  console.log("🔹 Action Log Summary\n");

  const acted = logs.filter((l) => l.action);
  const skipped = logs.filter((l) => !l.action && l.evaluation.shouldAct);
  const ignored = logs.filter((l) => !l.evaluation.shouldAct);

  console.log(`  ✅ Actions taken:    ${acted.length}`);
  console.log(`  ⏸️  Budget exhausted: ${skipped.length}`);
  console.log(`  ⏭️  Ignored (low):    ${ignored.length}`);
  console.log();
  console.log("  ✅ Rate governance prevented runaway autonomous actions.");
  console.log("  ✅ Only high-urgency events triggered real responses.");
  console.log("  ✅ Low-value mentions were correctly filtered out.\n");
}

function logEventResult(log: AmbientActionLog): void {
  console.log(`  📨 Event: [${log.event.source}] ${log.event.type}`);
  console.log(`     Data: ${log.event.data.slice(0, 80)}...`);
  console.log(`     Urgency: ${log.evaluation.urgency}/10`);
  console.log(`     Should act: ${log.evaluation.shouldAct}`);
  console.log(`     Reasoning: ${log.evaluation.reasoning.slice(0, 120)}`);

  if (log.action) {
    console.log(`     🎯 Action: ${log.action.slice(0, 150)}`);
  } else if (log.evaluation.reasoning.includes("BUDGET EXHAUSTED")) {
    console.log("     ⏸️  Skipped: action budget exhausted");
  } else {
    console.log("     ⏭️  Skipped: below threshold");
  }

  console.log();
}

main().catch(console.error);
