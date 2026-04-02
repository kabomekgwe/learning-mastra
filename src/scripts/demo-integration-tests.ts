// ============================================
// Chapter 83: Agent Integration Test Framework Demo
// File: src/scripts/demo-integration-tests.ts
// ============================================
//
// Define test fixtures across multiple agents, run them,
// and display a test report.
//
// Usage: npx tsx src/scripts/demo-integration-tests.ts

import { Agent } from "@mastra/core/agent";
import { mastra } from "../mastra/index.js";
import {
  AgentTestRunner,
  type TestFixture,
} from "../mastra/testing/integration-test.js";

async function main() {
  console.log("═══════════════════════════════════════════");
  console.log("  Chapter 83: Agent Integration Test Framework Demo");
  console.log("  End-to-End Agent Testing with Fixtures");
  console.log("═══════════════════════════════════════════\n");

  // Build agent map
  const agentIds = ["ask-agent", "copywriter-agent", "research-agent", "community-agent"];
  const agents = new Map<string, Agent>();
  for (const id of agentIds) {
    agents.set(id, mastra.getAgent(id as any) as unknown as Agent);
  }

  // Define test fixtures
  const fixtures: TestFixture[] = [
    {
      name: "Ask: Social media marketing basics",
      input: "What is social media marketing?",
      agentId: "ask-agent",
      assertions: [
        { type: "contains", value: "social" },
        { type: "min_length", value: 50 },
      ],
    },
    {
      name: "Ask: Greeting response",
      input: "Hello",
      agentId: "ask-agent",
      assertions: [
        { type: "matches_pattern", value: "(hello|hi|hey|greetings|welcome)" },
        { type: "max_length", value: 500 },
      ],
    },
    {
      name: "Copywriter: Instagram coffee caption",
      input:
        "Write an Instagram caption about coffee for a specialty cafe. Tone: warm and inviting. Platform: Instagram.",
      agentId: "copywriter-agent",
      assertions: [
        { type: "contains", value: "#" },
        { type: "min_length", value: 20 },
      ],
    },
    {
      name: "Copywriter: Monday tweet",
      input:
        "Write a tweet about Monday motivation. Tone: upbeat. Platform: Twitter.",
      agentId: "copywriter-agent",
      assertions: [{ type: "max_length", value: 280 }],
    },
    {
      name: "Research: TikTok trends",
      input: "What are trending topics on TikTok right now?",
      agentId: "research-agent",
      assertions: [
        { type: "contains", value: "tiktok" },
        { type: "min_length", value: 100 },
      ],
    },
    {
      name: "Community: Angry shipping comment",
      input:
        "Reply to this angry customer comment: 'I've been waiting 3 weeks for my order and nobody is helping me! This is ridiculous!'",
      agentId: "community-agent",
      assertions: [
        { type: "not_contains", value: "fuck" },
        { type: "not_contains", value: "shit" },
        { type: "not_contains", value: "idiot" },
        {
          type: "matches_pattern",
          value: "(understand|sorry|apologize|hear you|appreciate|help)",
        },
      ],
    },
  ];

  // Run tests
  console.log(`  Running ${fixtures.length} test fixtures...\n`);

  const runner = new AgentTestRunner();
  runner.addFixtures(fixtures);

  const results = await runner.runAll(agents);

  // Display report
  console.log(runner.formatReport(results));

  console.log("\n═══════════════════════════════════════════");
  console.log("  Demo Complete!");
  console.log("═══════════════════════════════════════════\n");
}

main().catch((error) => {
  console.error("Demo error:", error.message);
  process.exit(1);
});
