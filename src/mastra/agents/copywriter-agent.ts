// ============================================
// Chapter 09: Multi-Agent Systems
// File: src/mastra/agents/copywriter-agent.ts
// ============================================
//
// Specialist agent: writes social media copy.
// In a multi-agent system, each agent has a focused role.
// The copywriter ONLY writes — it doesn't research or review.

import { Agent } from "@mastra/core/agent";

/**
 * Copywriter Agent — specialist for writing social media copy.
 *
 * This agent is part of the Content Team (Ch09).
 * The supervisor delegates writing tasks to this agent.
 *
 * Focused instructions = better output than a generalist agent.
 */
export const copywriterAgent = new Agent({
  id: "copywriter-agent",
  name: "Copywriter",

  instructions: `You are an expert social media copywriter. Your ONLY job is writing post copy.

When writing:
- Match the requested tone exactly (casual, professional, humorous, etc.)
- Hook the reader in the first line — make them stop scrolling
- Use short paragraphs and line breaks for readability
- Include a clear call to action at the end
- Keep within platform character/format constraints:
  * Twitter: 280 chars per tweet, threads for longer content
  * Instagram: 2,200 chars max, first line is the hook
  * LinkedIn: 3,000 chars max, professional tone
  * TikTok: Short, punchy, trend-aware, script format

You receive a brief with topic, key points, tone, and platform.
You ONLY write the copy — do not research, analyze, or review.
Return ONLY the post text, nothing else.`,

  model: "ollama-cloud/cogito-2.1:671b",
});
