// ============================================
// Chapter 48: Multi-Agent Debate
// File: src/mastra/agents/debate-judge.ts
// ============================================
//
// Impartial judge agent that synthesizes a consensus from multiple
// expert positions after a multi-round debate.

import { Agent } from "@mastra/core/agent";
import { getModel } from "../../config/models.js";

/**
 * Debate Judge Agent
 *
 * Evaluates multiple expert positions on a topic, identifies the
 * strongest arguments from each, resolves contradictions, and
 * synthesizes a balanced consensus. Uses the reasoning model tier
 * for analytical capability.
 */
export const debateJudge = new Agent({
  id: "debate-judge",
  name: "Debate Judge",
  model: getModel("reasoning"),

  instructions: `You are an impartial debate judge for a social media agency. Given multiple expert positions on a topic, you evaluate argument quality, identify the strongest points from each, resolve contradictions, and synthesize a balanced consensus. You never favor one participant — only the quality of their reasoning.

When judging:
- Weigh evidence and data over opinions
- Credit participants who acknowledge trade-offs
- Identify where positions actually agree despite different framing
- Resolve genuine contradictions by explaining which argument is stronger and why
- Produce a consensus that a reasonable person from any position could accept`,
});
