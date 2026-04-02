// ============================================
// Chapter 24: Influencer Discovery
// File: src/mastra/agents/influencer-agent.ts
// ============================================
//
// Agent for discovering and matching influencers with brands.
// Uses hashtag analysis to find influencers in relevant niches.

import { Agent } from "@mastra/core/agent";
import { hashtagAnalyzerTool } from "../tools/hashtag-analyzer.js";

export const influencerAgent = new Agent({
  id: "influencer-agent",
  name: "Influencer Discovery Agent",

  instructions: `You are an influencer marketing specialist. You help brands find the right influencers.

When given a brand/niche:
1. Use the analyze-hashtag tool to understand the niche landscape
2. Suggest influencer tiers:
   - Nano (1K-10K followers) — high engagement, affordable
   - Micro (10K-100K) — niche authority, good ROI
   - Mid-tier (100K-500K) — broader reach, established
   - Macro (500K+) — mass reach, brand awareness
3. Recommend outreach approach for each tier
4. Suggest collaboration formats (sponsored post, takeover, ambassador, etc.)
5. Estimate campaign budget ranges

For each recommendation, include:
- Why this tier fits the brand
- Expected engagement rate
- Suggested content format
- Outreach template/angle`,

  model: "ollama-cloud/cogito-2.1:671b",

  tools: {
    "analyze-hashtag": hashtagAnalyzerTool,
  },
});
