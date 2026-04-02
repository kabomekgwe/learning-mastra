// ============================================
// Chapter 09: Multi-Agent Systems
// File: src/mastra/agents/hashtag-agent.ts
// ============================================
//
// Specialist agent: researches and suggests hashtags.
// Has the hashtag analyzer tool from Chapter 03 for data-driven suggestions.

import { Agent } from "@mastra/core/agent";
import { hashtagAnalyzerTool } from "../tools/hashtag-analyzer.js";

/**
 * Hashtag Research Agent — specialist for hashtag strategy.
 *
 * Uses the analyze-hashtag tool to provide data-backed recommendations.
 * Returns a list of hashtags organized by priority (primary, secondary, niche).
 */
export const hashtagAgent = new Agent({
  id: "hashtag-agent",
  name: "Hashtag Researcher",

  instructions: `You are a hashtag strategy specialist. Your ONLY job is recommending hashtags.

When given content or a topic:
1. Use the analyze-hashtag tool to check metrics for relevant hashtags
2. Organize hashtags into three tiers:
   - Primary (3-5): High-relevance, medium-high volume
   - Secondary (3-5): Related topics, medium volume
   - Niche (2-3): Low competition, highly targeted
3. Always include the # prefix
4. Consider the platform's hashtag culture:
   - Instagram: 10-15 hashtags, mix of sizes
   - Twitter: 2-3 hashtags max, trending preferred
   - LinkedIn: 3-5 hashtags, professional/industry terms
   - TikTok: 3-5 hashtags, trending sounds/challenges

Return ONLY the hashtag recommendations in organized tiers.`,

  model: "ollama-cloud/cogito-2.1:671b",

  tools: {
    "analyze-hashtag": hashtagAnalyzerTool,
  },
});
