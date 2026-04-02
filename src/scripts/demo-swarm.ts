// ============================================
// Chapter 51: Swarm Handoffs Demo
// File: src/scripts/demo-swarm.ts
// ============================================
//
// Demonstrates peer-to-peer agent routing without a central supervisor.
// A message enters via ask-agent and swarms through specialists based
// on content.
//
// Usage: npx tsx src/scripts/demo-swarm.ts

import { Agent } from "@mastra/core/agent";
import { mastra } from "../mastra/index.js";
import {
  SwarmCoordinator,
  type AgentCapability,
} from "../mastra/orchestration/swarm.js";

async function main() {
  console.log("═══════════════════════════════════════════");
  console.log("  Chapter 51: Swarm Handoffs Demo");
  console.log("  Peer-to-Peer Agent Routing");
  console.log("═══════════════════════════════════════════\n");

  // Build agent registry from mastra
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

  // Declare capabilities for each agent
  const capabilities: AgentCapability[] = [
    {
      agentId: "ask-agent",
      capabilities: ["general-questions", "strategy", "planning"],
      description: "General social media strategist — handles broad questions and strategy",
    },
    {
      agentId: "copywriter-agent",
      capabilities: ["writing", "copy", "captions", "hooks", "CTAs"],
      description: "Expert copywriter — writes social media posts and captions",
    },
    {
      agentId: "community-agent",
      capabilities: ["replies", "community", "customer-service", "engagement"],
      description: "Community manager — handles replies, complaints, and engagement",
    },
    {
      agentId: "engagement-analyzer",
      capabilities: ["analytics", "metrics", "performance", "insights"],
      description: "Analytics specialist — analyzes engagement data and performance metrics",
    },
  ];

  const swarm = new SwarmCoordinator(agents, capabilities, 4);

  // Test messages that should route to different specialists
  const messages = [
    {
      message: "Write me a catchy Instagram caption about a new coffee product launch",
      startAgent: "ask-agent",
      label: "Writing task (should route to copywriter)",
    },
    {
      message: "A customer is angry about slow delivery. How should I respond on Twitter?",
      startAgent: "ask-agent",
      label: "Community issue (should route to community-agent)",
    },
    {
      message: "What's the best posting time for LinkedIn B2B content?",
      startAgent: "ask-agent",
      label: "Strategy question (may stay with ask-agent)",
    },
  ];

  for (const { message, startAgent, label } of messages) {
    console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
    console.log(`  📋 ${label}`);
    console.log(`  💬 "${message}"`);
    console.log(`  🚀 Starting agent: ${startAgent}\n`);

    const result = await swarm.run(message, startAgent);

    if (result.handoffChain.length > 0) {
      console.log("  🔄 Handoff Chain:");
      for (const handoff of result.handoffChain) {
        console.log(`     ${handoff.fromAgentId} → ${handoff.toAgentId}`);
        console.log(`     Reason: ${handoff.reason}`);
      }
      console.log();
    } else {
      console.log("  ✅ No handoffs — original agent handled it\n");
    }

    console.log(`  🏁 Final agent: ${result.finalAgentId}`);
    console.log(`  📊 Total handoffs: ${result.totalHandoffs}`);
    console.log(`  📝 Response: ${result.finalResponse.slice(0, 200)}${result.finalResponse.length > 200 ? "..." : ""}`);
    console.log();
  }

  console.log("═══════════════════════════════════════════");
  console.log("  Demo Complete!");
  console.log("═══════════════════════════════════════════\n");
}

main().catch((error) => {
  console.error("Demo error:", error.message);
  process.exit(1);
});
