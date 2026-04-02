// ============================================
// Chapter 44: Intent Router - Automatic Agent Selection
// File: src/mastra/tools/route-to-agent.ts
// ============================================
//
// Tool that classifies user intent and routes to the best specialist agent.
// Uses the intent router (fast model) for classification, then delegates
// the actual work to the appropriate specialist agent.

import { createTool } from "@mastra/core/tools";
import { z } from "zod";
import { intentRouter } from "../agents/intent-router.js";
import { mastra } from "../index.js";

/** Maps classified intents to registered agent IDs. */
const INTENT_AGENT_MAP: Record<string, string> = {
  content_creation: "content-supervisor",
  research: "research-agent",
  analytics: "engagement-analyzer",
  community: "community-agent",
  influencer: "influencer-agent",
  general: "ask-agent",
};

/** Schema for the classification step. */
const classificationSchema = z.object({
  intent: z.enum([
    "content_creation",
    "research",
    "analytics",
    "community",
    "influencer",
    "general",
  ]),
  confidence: z.number().min(0).max(1),
  reasoning: z.string(),
});

export type IntentClassification = z.infer<typeof classificationSchema>;

export { INTENT_AGENT_MAP, classificationSchema };

export const routeToAgentTool = createTool({
  id: "route-to-agent",
  description:
    "Classify user intent and route to the best specialist agent automatically. Uses a fast model for classification, then delegates to the appropriate agent.",

  inputSchema: z.object({
    message: z.string().describe("The user's message to classify and route"),
  }),

  outputSchema: z.object({
    intent: z.string(),
    confidence: z.number(),
    agentId: z.string(),
    agentName: z.string(),
    response: z.string(),
    reasoning: z.string(),
  }),

  execute: async ({ message }) => {
    // Step 1: Classify intent using the fast model
    const classification = await intentRouter.generate(message, {
      structuredOutput: { schema: classificationSchema },
    });

    let { intent, confidence, reasoning } = classification.object;

    // Step 2: Fallback to general if confidence is low
    if (confidence < 0.6) {
      intent = "general";
      reasoning += " (Low confidence — falling back to general agent)";
    }

    // Step 3: Route to the specialist agent
    const agentId = INTENT_AGENT_MAP[intent] ?? "ask-agent";
    const targetAgent = mastra.getAgent(agentId as any);
    const response = await targetAgent.generate(message);

    return {
      intent,
      confidence,
      agentId,
      agentName: targetAgent.name,
      response: response.text,
      reasoning,
    };
  },
});
