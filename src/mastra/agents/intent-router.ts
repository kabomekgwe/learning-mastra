// ============================================
// Chapter 44: Intent Router - Automatic Agent Selection
// File: src/mastra/agents/intent-router.ts
// ============================================
//
// An intent classifier agent that routes user messages to the best
// specialist agent. Uses the fast/cheap model since classification
// is a simple task — no need for the expensive quality model.
//
// KEY CONCEPTS:
// 1. Intent classification — categorize user input into predefined intents
// 2. Confidence scoring — measure how certain the classification is
// 3. Smart routing — map intents to specialist agents
// 4. Fallback handling — route ambiguous requests to the general agent

import { Agent } from "@mastra/core/agent";
import { getModel } from "../../config/models.js";

export const intentRouter = new Agent({
  id: "intent-router",
  name: "Intent Router",
  model: getModel("fast"),

  instructions: `You are an intent classifier for a social media AI agency. Given a user message, classify it into exactly one category. Be precise and consistent.

Available categories:
- content_creation: Creating posts, captions, copy, content briefs, writing tasks
- research: Trend research, market analysis, competitor analysis, hashtag research
- analytics: Performance metrics, engagement analysis, reports, KPIs
- community: Responding to comments, managing replies, handling complaints, escalation
- influencer: Finding influencers, partnership recommendations, outreach
- general: Questions, greetings, or anything that doesn't fit the above categories

Always respond with your classification, confidence (0-1), and brief reasoning.`,
});
