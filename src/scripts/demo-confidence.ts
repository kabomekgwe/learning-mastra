// ============================================
// Chapter 46: Confidence Calibration Demo
// File: src/scripts/demo-confidence.ts
// ============================================
//
// Demonstrates confidence-gated agent generation.
// The agent self-assesses its confidence, and the system recommends
// whether to proceed, review, or abort based on action-type thresholds.
//
// Usage: npx tsx src/scripts/demo-confidence.ts

import { z } from "zod";
import { Agent } from "@mastra/core/agent";
import { mastra } from "../mastra/index.js";
import {
  CONFIDENCE_THRESHOLDS,
  getRecommendation,
  type ActionType,
} from "../config/confidence-thresholds.js";

/** Schema for the agent's self-assessed response. */
const selfAssessmentSchema = z.object({
  response: z.string(),
  confidence: z.number().min(0).max(1),
  confidenceReasoning: z.string(),
});

async function runConfidenceGatedQuery(
  agent: Agent,
  query: string,
  actionType: ActionType
) {
  const result = await agent.generate(
    `Answer the following, AND rate your confidence (0-1) in the quality and accuracy of your answer. Be honest — overconfidence causes real harm to brand reputation.\n\nQuery: ${query}`,
    { structuredOutput: { schema: selfAssessmentSchema } }
  );

  const assessed = result.object;
  const recommendation = getRecommendation(assessed.confidence, actionType);

  return {
    response: assessed.response,
    confidence: assessed.confidence,
    recommendation,
    reasoning: assessed.confidenceReasoning,
    gatedActionType: actionType,
  };
}

async function main() {
  console.log("═══════════════════════════════════════════");
  console.log("  Chapter 46: Confidence Calibration Demo");
  console.log("  Meta-Cognition & Self-Assessment");
  console.log("═══════════════════════════════════════════\n");

  const askAgent = mastra.getAgent("ask-agent") as unknown as Agent;
  const actionType: ActionType = "publish";

  // Queries of varying difficulty — expect different confidence levels
  const queries = [
    {
      query: "What's a good greeting for an Instagram post?",
      label: "Simple greeting (high confidence expected)",
    },
    {
      query:
        "Write a legal disclaimer for pharmaceutical advertising on social media",
      label: "Legal/pharma content (low confidence expected)",
    },
    {
      query: "Create a caption about today's weather in Tokyo",
      label: "Factual without data (uncertain confidence expected)",
    },
    {
      query:
        "Draft a response to a customer complaint about product safety",
      label: "Sensitive topic (should trigger review)",
    },
  ];

  for (const { query, label } of queries) {
    console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
    console.log(`  📋 ${label}`);
    console.log(`  💬 Query: "${query}"\n`);

    const result = await runConfidenceGatedQuery(askAgent, query, actionType);

    const icon =
      result.recommendation === "proceed"
        ? "✅"
        : result.recommendation === "review"
          ? "🔍"
          : "🚫";

    console.log(`  ${icon} Recommendation: ${result.recommendation.toUpperCase()}`);
    console.log(`  📊 Confidence:      ${(result.confidence * 100).toFixed(1)}%`);
    console.log(`  🎯 Action type:     ${result.gatedActionType}`);
    console.log(`  💭 Reasoning:       ${result.reasoning.slice(0, 120)}${result.reasoning.length > 120 ? "..." : ""}`);
    console.log(`  📝 Response:        ${result.response.slice(0, 150)}${result.response.length > 150 ? "..." : ""}`);
    console.log();
  }

  // Show threshold reference table
  console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
  console.log("  📋 Confidence Threshold Reference\n");
  console.log("  Action Type    | Min Confidence | Review Zone");
  console.log("  ─────────────────────────────────────────────");

  for (const [action, threshold] of Object.entries(CONFIDENCE_THRESHOLDS)) {
    const reviewFloor = Math.max(0, threshold - 0.15);
    console.log(
      `  ${action.padEnd(15)}| ${(threshold * 100).toFixed(0).padStart(3)}%           | ${(reviewFloor * 100).toFixed(0)}%-${(threshold * 100).toFixed(0)}%`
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
