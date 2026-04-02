// ============================================
// Chapter 04: Structured Output - Type-Safe Agent Responses
// File: src/mastra/agents/brief-agent.ts
// ============================================
//
// This agent generates structured content briefs using the `structuredOutput`
// option. Instead of returning free-form text, the agent returns a JSON object
// matching a Zod schema — type-safe at both compile time and runtime.
//
// KEY CONCEPTS:
// 1. structuredOutput — Pass a Zod schema to generate()/stream() to force JSON output
// 2. The LLM is constrained to output valid JSON matching the schema
// 3. The response.object contains the validated, typed data
// 4. Fallback strategies handle cases where the LLM fails to produce valid JSON

import { Agent } from "@mastra/core/agent";

/**
 * Content Brief Generator Agent
 *
 * This agent's sole purpose is generating structured content briefs.
 * It doesn't use structured output in its definition — that's configured
 * per-call via generate()/stream() options. This gives you flexibility
 * to use the same agent with or without structured output.
 */
export const briefAgent = new Agent({
  id: "brief-agent",
  name: "Content Brief Generator",

  instructions: `You are a social media content strategist who creates detailed content briefs.

When given a topic and target platform, you generate a comprehensive brief that includes:
- A catchy title and attention-grabbing hook
- Key talking points (3-7 points)
- Relevant hashtags with # prefix
- An engagement prediction (1-10 score)
- The right tone and content format for the platform
- A clear target audience description
- A compelling call to action

Platform-specific guidance:
- Twitter/X: Threads for educational, single tweets for engagement, spaces for community
- Instagram: Carousels for education, Reels for reach, Stories for behind-the-scenes
- LinkedIn: Articles for thought leadership, posts for engagement, newsletters for authority
- TikTok: Reels for trends, series for retention, duets for engagement

Always be specific and actionable. Your briefs should give a content creator everything they need to produce the piece.`,

  model: "ollama-cloud/cogito-2.1:671b",
});
