// ============================================
// Chapter 30: Capstone - Complete SaaS
// File: src/mastra/mcp/saas-server.ts
// ============================================
//
// MCP server exposing the COMPLETE Social Media AI Agency SaaS.
// Any MCP client can now use all agency tools, agents, and workflows.

import { MCPServer } from "@mastra/mcp";
import { trendingTopicsTool } from "../tools/trending-topics.js";
import { hashtagAnalyzerTool } from "../tools/hashtag-analyzer.js";
import { postingTimeTool } from "../tools/posting-time.js";
import { contentWriterAgent } from "../agents/content-writer.js";
import { copywriterAgent } from "../agents/copywriter-agent.js";
import { contentSupervisor } from "../agents/content-supervisor.js";
import { communityAgent } from "../agents/community-agent.js";
import { engagementAnalyzer } from "../agents/engagement-analyzer.js";
import { influencerAgent } from "../agents/influencer-agent.js";
import { insightsAgent } from "../agents/insights-agent.js";

/**
 * Complete SaaS MCP Server
 *
 * Exposes the ENTIRE Social Media AI Agency as MCP tools.
 * Any MCP client (Claude Desktop, Cursor, etc.) can:
 * - Generate content for any platform
 * - Analyze trends and hashtags
 * - Manage community responses
 * - Discover influencers
 * - Get AI-powered analytics insights
 */
export const saasMCPServer = new MCPServer({
  name: "social-media-agency-saas",
  version: "1.0.0",

  tools: {
    "get-trending-topics": trendingTopicsTool,
    "analyze-hashtag": hashtagAnalyzerTool,
    "get-best-posting-time": postingTimeTool,
  },

  agents: {
    "content-writer": contentWriterAgent,
    copywriter: copywriterAgent,
    "content-supervisor": contentSupervisor,
    "community-manager": communityAgent,
    "engagement-analyzer": engagementAnalyzer,
    "influencer-discovery": influencerAgent,
    "insights-narrator": insightsAgent,
  },
});
