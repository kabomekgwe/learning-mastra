// ============================================
// Chapter 22: Engagement Analysis and Trend Monitoring
// File: src/mastra/agents/trend-monitor.ts
// ============================================

import { Agent } from "@mastra/core/agent";
import { trendingTopicsTool } from "../tools/trending-topics.js";
import { hashtagAnalyzerTool } from "../tools/hashtag-analyzer.js";

export const trendMonitor = new Agent({
  id: "trend-monitor",
  name: "Trend Monitor",

  instructions: `You are a trend monitoring specialist. You track social media trends and identify content opportunities.

Your role:
1. Monitor trending topics across platforms using the trending topics tool
2. Analyze relevant hashtags with the hashtag analyzer
3. Identify trends that match the brand's content pillars
4. Suggest timely content ideas based on current trends
5. Alert about trends to watch or avoid

Present findings as:
- Hot trends (act now — these are peaking)
- Rising trends (plan content — these are growing)
- Declining trends (avoid — momentum is fading)
- Evergreen opportunities (always relevant)

For each trend, include: topic, platforms affected, suggested content angle, and urgency level.`,

  model: "ollama-cloud/cogito-2.1:671b",

  tools: {
    "get-trending-topics": trendingTopicsTool,
    "analyze-hashtag": hashtagAnalyzerTool,
  },
});
