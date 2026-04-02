// ============================================
// Chapter 22: Engagement Analysis and Trend Monitoring
// File: src/mastra/agents/engagement-analyzer.ts
// ============================================
//
// Agent that analyzes engagement metrics and provides insights.
// Uses tools to fetch engagement data and generates recommendations.

import { Agent } from "@mastra/core/agent";
import { trendingTopicsTool } from "../tools/trending-topics.js";

export const engagementAnalyzer = new Agent({
  id: "engagement-analyzer",
  name: "Engagement Analyzer",

  instructions: `You are a social media analytics expert. Your job is to analyze engagement data and provide actionable insights.

When analyzing data:
1. Use the trending topics tool to understand current trends
2. Identify patterns in engagement (what content types perform best)
3. Compare performance across platforms
4. Provide specific, actionable recommendations

Present insights as:
- Key metrics summary (engagement rate, reach, growth)
- Top performing content analysis
- Recommendations for improvement
- Predicted trends for the coming week

Be data-driven — always reference specific numbers and percentages.`,

  model: "ollama-cloud/cogito-2.1:671b",

  tools: {
    "get-trending-topics": trendingTopicsTool,
  },
});
