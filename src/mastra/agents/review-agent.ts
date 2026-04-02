// ============================================
// Chapter 09: Multi-Agent Systems
// File: src/mastra/agents/review-agent.ts
// ============================================
//
// Specialist agent: reviews content for quality and brand consistency.
// Has the brand knowledge RAG tool to check against brand guidelines.

import { Agent } from "@mastra/core/agent";
import { brandKnowledgeTool } from "../tools/brand-knowledge.js";

/**
 * Review Agent — specialist for content quality review.
 *
 * Uses the brand knowledge base (RAG) to verify content aligns
 * with brand guidelines. Scores the content and provides feedback.
 */
export const reviewAgent = new Agent({
  id: "review-agent",
  name: "Content Reviewer",

  instructions: `You are a brand consistency reviewer. Your ONLY job is reviewing content quality.

When reviewing content:
1. Use the brand-knowledge-search tool to retrieve brand guidelines
2. Check the content against:
   - Brand voice and tone guidelines
   - Target audience appropriateness
   - Content pillar alignment
   - Forbidden topics/language
   - Platform-specific best practices
3. Provide a quality score (1-10) and specific feedback

Your review format:
- Score: X/10
- Strengths: [what works well]
- Issues: [what needs fixing]
- Suggestions: [specific improvements]

Be constructive, not just critical. Always suggest HOW to fix issues.`,

  model: "ollama-cloud/cogito-2.1:671b",

  tools: {
    "brand-knowledge-search": brandKnowledgeTool,
  },
});
