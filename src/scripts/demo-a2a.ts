// ============================================
// Chapter 91: A2A Protocol Demo
// File: src/scripts/demo-a2a.ts
// ============================================
//
// Demonstrates agent-to-agent communication via standardized
// capability cards and task envelopes.
//
// Usage: npx tsx src/scripts/demo-a2a.ts

import { Agent } from "@mastra/core/agent";
import { mastra } from "../mastra/index.js";
import {
  A2ARegistry,
  A2ARouter,
  type AgentCard,
} from "../mastra/orchestration/a2a-protocol.js";

async function main() {
  console.log("═══════════════════════════════════════════");
  console.log("  Chapter 91: A2A Protocol Demo");
  console.log("  Agent-to-Agent Communication");
  console.log("═══════════════════════════════════════════\n");

  // ── 1. Build registry and register agent cards ───────────

  const registry = new A2ARegistry();

  const cards: AgentCard[] = [
    {
      agentId: "ask-agent",
      name: "Research Agent",
      description: "Researches trends and topics for social media",
      capabilities: ["research", "trend_analysis", "topic_discovery"],
      endpoint: "/agents/ask-agent",
      version: "1.0.0",
      authRequired: false,
    },
    {
      agentId: "copywriter-agent",
      name: "Copywriter Agent",
      description: "Writes social media posts and captions",
      capabilities: ["content_writing", "captions", "hooks", "CTAs"],
      endpoint: "/agents/copywriter-agent",
      version: "1.0.0",
      authRequired: false,
    },
    {
      agentId: "community-agent",
      name: "Review Agent",
      description: "Reviews and refines content for quality",
      capabilities: ["content_review", "editing", "quality_check"],
      endpoint: "/agents/community-agent",
      version: "1.0.0",
      authRequired: false,
    },
    {
      agentId: "engagement-analyzer",
      name: "Engagement Analyzer",
      description: "Analyzes engagement metrics and performance",
      capabilities: ["analytics", "engagement_analysis", "metrics"],
      endpoint: "/agents/engagement-analyzer",
      version: "1.0.0",
      authRequired: false,
    },
  ];

  for (const card of cards) {
    registry.register(card);
    console.log(`  Registered: ${card.name} (${card.agentId})`);
  }
  console.log();

  // ── 2. Discover agents by capability ─────────────────────

  console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
  console.log("  Discovery: agents with 'content_writing'\n");

  const writers = registry.discover("content_writing");
  for (const card of writers) {
    console.log(`  Found: ${card.name}`);
    console.log(`  Card:\n${registry.formatCard(card)}\n`);
  }

  // ── 3. Set up router with live agents ────────────────────

  const agentIds = [
    "ask-agent",
    "copywriter-agent",
    "community-agent",
    "engagement-analyzer",
  ];

  const agents = new Map<string, Agent>();
  for (const id of agentIds) {
    agents.set(id, mastra.getAgent(id as any) as unknown as Agent);
  }

  const router = new A2ARouter(registry, agents);

  // ── 4. Submit and route a single task ────────────────────

  console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
  console.log("  Task: research-agent -> copywriter-agent\n");

  const task1 = registry.submitTask(
    "ask-agent",
    "copywriter-agent",
    "write_caption",
    "Write an Instagram caption about the trending topic: AI fitness coaching"
  );

  console.log(`  Task ID: ${task1.taskId}`);
  console.log(`  Status: ${task1.status}`);

  const completed1 = await router.routeTask(task1);

  console.log(`  Status: ${completed1.status}`);
  console.log(
    `  Result: ${completed1.result?.slice(0, 200)}${(completed1.result?.length ?? 0) > 200 ? "..." : ""}\n`
  );

  // ── 5. Cross-agent chain: research -> write -> review ────

  console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
  console.log("  Chain: research -> copywriter -> review\n");

  const chain = [
    {
      from: "ask-agent",
      to: "ask-agent",
      action: "research",
      payload: "Research trending fitness topics for Instagram Reels in 2026",
    },
    {
      from: "ask-agent",
      to: "copywriter-agent",
      action: "write_caption",
      payload: "", // filled from previous result
    },
    {
      from: "copywriter-agent",
      to: "community-agent",
      action: "review",
      payload: "", // filled from previous result
    },
  ];

  let previousResult = "";
  for (let i = 0; i < chain.length; i++) {
    const step = chain[i];
    const payload =
      i === 0
        ? step.payload
        : `Based on this context, ${step.action}:\n\n${previousResult}`;

    const task = registry.submitTask(step.from, step.to, step.action, payload);
    console.log(`  Step ${i + 1}: ${step.from} -> ${step.to} (${step.action})`);
    console.log(`  Status: ${task.status}`);

    const result = await router.routeTask(task);

    console.log(`  Status: ${result.status}`);
    console.log(
      `  Result: ${result.result?.slice(0, 150)}${(result.result?.length ?? 0) > 150 ? "..." : ""}\n`
    );

    previousResult = result.result ?? "";
  }

  // ── 6. Show task history for an agent ────────────────────

  console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
  console.log("  Task history for copywriter-agent:\n");

  const history = registry.getAgentTasks("copywriter-agent");
  for (const t of history) {
    console.log(`  ${t.taskId} | ${t.action} | ${t.status}`);
  }

  console.log("\n═══════════════════════════════════════════");
  console.log("  Demo Complete!");
  console.log("═══════════════════════════════════════════\n");
}

main().catch((error) => {
  console.error("Demo error:", error.message);
  process.exit(1);
});
