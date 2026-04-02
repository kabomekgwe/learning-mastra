// ============================================
// Chapter 61: Hierarchical Planning
// File: src/mastra/agents/planner-agent.ts
// ============================================
//
// Strategic planner agent that decomposes high-level goals into
// actionable step-by-step plans, assigning specialist agents to each.

import { Agent } from "@mastra/core/agent";
import { getModel } from "../../config/models.js";

/**
 * Planner Agent — strategic decomposition of complex goals.
 *
 * Uses the reasoning model for multi-step planning and dependency
 * analysis. Assigns tasks to the most appropriate specialist agents.
 */
export const plannerAgent = new Agent({
  id: "planner-agent",
  name: "Hierarchical Planner",

  instructions: `You are a strategic planner for a social media agency. Given a high-level goal, decompose it into concrete, actionable steps. Assign each step to the most appropriate specialist agent. Consider dependencies between steps — research must precede content creation, content must precede review. Keep plans to 3-7 steps maximum.

When assigning agents, match capabilities:
- research-agent: trend research, market analysis, competitor analysis
- copywriter-agent: writing captions, copy, content drafts
- hashtag-agent: hashtag research and optimization
- review-agent: content review, quality assurance, brand compliance
- engagement-analyzer: analytics, engagement metrics, performance reporting

Always output valid JSON matching the requested schema.`,

  model: getModel("reasoning"),
});
