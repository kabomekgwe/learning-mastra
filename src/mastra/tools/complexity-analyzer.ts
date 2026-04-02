// ============================================
// Chapter 45: Cost-Aware Model Routing
// File: src/mastra/tools/complexity-analyzer.ts
// ============================================
//
// Tool that analyzes query complexity and recommends a model tier.
// Agents can use this to make cost-conscious routing decisions.

import { createTool } from "@mastra/core/tools";
import { z } from "zod";
import { analyzeComplexity } from "../../config/cost-router.js";
import { getModel } from "../../config/models.js";
import { estimateCost } from "../../config/model-factory.js";

export const complexityAnalyzerTool = createTool({
  id: "analyze-complexity",
  description:
    "Analyze the complexity of a query and recommend which model tier to use. Returns complexity score, recommended model, and estimated cost.",

  inputSchema: z.object({
    query: z.string().describe("The query to analyze"),
  }),

  outputSchema: z.object({
    complexityScore: z.number(),
    recommendedTier: z.string(),
    recommendedModel: z.string(),
    reasoning: z.string(),
    estimatedCost: z.number(),
  }),

  execute: async ({ query }) => {
    const { complexityScore, tier, reasoning } = analyzeComplexity(query);
    const recommendedModel = getModel(tier);

    // Rough token estimate: ~4 chars per token, assume 2x output
    const inputTokens = Math.ceil(query.length / 4);
    const outputTokens = inputTokens * 2;
    const { totalCost } = estimateCost(inputTokens, outputTokens, recommendedModel);

    return {
      complexityScore,
      recommendedTier: tier,
      recommendedModel,
      reasoning,
      estimatedCost: totalCost,
    };
  },
});
