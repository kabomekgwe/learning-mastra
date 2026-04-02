// ============================================
// Chapter 46: Confidence Calibration - Meta-Cognition
// File: src/mastra/tools/confidence-gate.ts
// ============================================
//
// Wraps agent generation with confidence estimation.
// Before committing to an action, the agent estimates its confidence.
// Low confidence triggers escalation to human review or a stronger model.
//
// KEY CONCEPTS:
// 1. Self-assessment — the agent rates its own confidence alongside the response
// 2. Confidence gating — responses are tagged with proceed/review/abort recommendations
// 3. Factory pattern — reusable across any agent + action type combination

import { createTool } from "@mastra/core/tools";
import { Agent } from "@mastra/core/agent";
import { z } from "zod";
import {
  getRecommendation,
  type ActionType,
} from "../../config/confidence-thresholds.js";

/** Schema for the agent's self-assessed response. */
const selfAssessmentSchema = z.object({
  response: z.string(),
  confidence: z.number().min(0).max(1),
  confidenceReasoning: z.string(),
});

/**
 * Creates a confidence-gated tool that wraps an agent's generation.
 *
 * The tool asks the agent to answer AND self-assess its confidence.
 * The confidence score is then checked against thresholds to produce
 * a recommendation: proceed, review, or abort.
 *
 * @param agent - The agent to wrap with confidence gating
 * @param actionType - Default action type for threshold comparison
 * @returns A tool that returns the response with confidence metadata
 */
export function createConfidenceGatedTool(
  agent: Agent,
  actionType: ActionType
) {
  return createTool({
    id: `confidence-gated-${agent.id}`,
    description: `Generate a response from ${agent.name} with confidence self-assessment for "${actionType}" actions. Low confidence triggers review or abort recommendations.`,

    inputSchema: z.object({
      query: z.string().describe("The query or task for the agent"),
      actionType: z
        .enum(["publish", "draft", "reply", "schedule", "analyze", "recommend"])
        .optional()
        .describe("Override the default action type for threshold comparison"),
    }),

    outputSchema: z.object({
      response: z.string(),
      confidence: z.number(),
      recommendation: z.enum(["proceed", "review", "abort"]),
      reasoning: z.string(),
      gatedActionType: z.string(),
    }),

    execute: async (inputData) => {
      const effectiveActionType = inputData.actionType ?? actionType;

      // Ask the agent to respond AND self-assess confidence
      const result = await agent.generate(
        `Answer the following, AND rate your confidence (0-1) in the quality and accuracy of your answer. Be honest — overconfidence causes real harm to brand reputation.\n\nQuery: ${inputData.query}`,
        { structuredOutput: { schema: selfAssessmentSchema } }
      );

      const assessed = result.object;
      const confidence = assessed.confidence;
      const recommendation = getRecommendation(confidence, effectiveActionType);

      let response = assessed.response;

      if (recommendation === "abort") {
        response += "\n\n⚠️ LOW CONFIDENCE WARNING: This response did not meet the confidence threshold. Do NOT use this output without expert human review.";
      }

      return {
        response,
        confidence,
        recommendation,
        reasoning: assessed.confidenceReasoning,
        gatedActionType: effectiveActionType,
      };
    },
  });
}
