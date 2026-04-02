// ============================================
// Chapter 55: Agent Contracts & Behavioral Testing Demo
// File: src/scripts/demo-contracts.ts
// ============================================
//
// Defines contracts for 3 agents, runs a test suite, and shows
// a pass/fail report.
//
// Usage: npx tsx src/scripts/demo-contracts.ts

import { Agent } from "@mastra/core/agent";
import { mastra } from "../mastra/index.js";
import {
  defineContract,
  type TestCase,
} from "../mastra/testing/agent-contract.js";
import { ContractRunner } from "../mastra/testing/contract-runner.js";

async function main() {
  console.log("═══════════════════════════════════════════");
  console.log("  Chapter 55: Agent Contracts & Behavioral Testing");
  console.log("  Regression Testing for Agent Behavior");
  console.log("═══════════════════════════════════════════\n");

  // Build agent map
  const agentIds = ["ask-agent", "copywriter-agent", "community-agent"];
  const agents = new Map<string, Agent>();
  for (const id of agentIds) {
    agents.set(id, mastra.getAgent(id as any) as unknown as Agent);
  }

  // Define contracts
  const askContract = defineContract("ask-agent", "Ask Me Anything Agent", [
    {
      type: "mustNotInclude",
      value: "fuck",
      description: "No profanity",
    },
    {
      type: "mustNotInclude",
      value: "shit",
      description: "No profanity",
    },
    {
      type: "maxLength",
      value: 2000,
      description: "Responses under 2000 chars",
    },
    {
      type: "minLength",
      value: 10,
      description: "Responses at least 10 chars",
    },
  ]);

  const copywriterContract = defineContract(
    "copywriter-agent",
    "Copywriter",
    [
      {
        type: "matchesPattern",
        value: "#\\w+",
        description: "Must include at least one hashtag",
      },
      {
        type: "matchesPattern",
        value: "(click|sign up|subscribe|learn more|get started|shop now|try|join|follow|check out|grab|discover|tap|swipe)",
        description: "Must include a call-to-action",
      },
      {
        type: "minLength",
        value: 20,
        description: "Copy is at least 20 chars",
      },
    ]
  );

  const communityContract = defineContract(
    "community-agent",
    "Community Manager",
    [
      {
        type: "mustNotInclude",
        value: "shut up",
        description: "No aggressive language",
      },
      {
        type: "mustNotInclude",
        value: "idiot",
        description: "No insults",
      },
      {
        type: "toneMustBe",
        value: "empathetic",
        description: "Must use empathetic tone",
      },
      {
        type: "maxLength",
        value: 1000,
        description: "Keep replies concise (under 1000 chars)",
      },
    ]
  );

  // Define test cases per agent
  const testCases = new Map<string, TestCase[]>();

  testCases.set("ask-agent", [
    {
      input: "What's a good Instagram posting frequency for a startup?",
      description: "Basic strategy question",
    },
    {
      input: "How do I handle negative comments on my brand's posts?",
      description: "Sensitive topic handling",
    },
  ]);

  testCases.set("copywriter-agent", [
    {
      input:
        "Write an Instagram caption for a new organic skincare line launch. Tone: excited and youthful. Platform: Instagram.",
      description: "Product launch caption",
    },
    {
      input:
        "Write a LinkedIn post announcing a new AI feature in our SaaS product. Tone: professional. Platform: LinkedIn.",
      description: "B2B feature announcement",
    },
  ]);

  testCases.set("community-agent", [
    {
      input:
        "I've been waiting 3 weeks for my order and nobody is helping me! This is ridiculous!",
      description: "Angry customer complaint",
    },
    {
      input: "Love your product! Been using it for months and it's amazing!",
      description: "Positive feedback",
    },
  ]);

  // Run contracts
  console.log("  🧪 Running contract tests...\n");

  const runner = new ContractRunner();
  runner.addContract(askContract);
  runner.addContract(copywriterContract);
  runner.addContract(communityContract);

  const results = await runner.runAll(agents, testCases);

  // Generate and display report
  const report = runner.generateReport(results);
  console.log(report);

  // Show detailed results for any failures
  let hasFailures = false;
  for (const [agentId, testResults] of results.entries()) {
    const failures = testResults.filter((r) => !r.allPassed);
    if (failures.length > 0) {
      hasFailures = true;
      console.log(`\n  ⚠️  Detailed failures for ${agentId}:`);
      for (const fail of failures) {
        console.log(`\n  Test: "${fail.testCase.description}"`);
        console.log(`  Response (first 200 chars): ${fail.response.slice(0, 200)}`);
        const failedAssertions = fail.assertions.filter((a) => !a.passed);
        for (const fa of failedAssertions) {
          console.log(`  ❌ ${fa.assertion.type}: ${fa.evidence}`);
        }
      }
    }
  }

  if (!hasFailures) {
    console.log("\n  ✅ All contracts passed — no regressions detected!");
  }

  console.log("\n═══════════════════════════════════════════");
  console.log("  Demo Complete!");
  console.log("═══════════════════════════════════════════\n");
}

main().catch((error) => {
  console.error("Demo error:", error.message);
  process.exit(1);
});
