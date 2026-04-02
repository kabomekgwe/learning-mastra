// ============================================
// Chapter 11: MCP Servers - Exposing Your AI as a Service
// File: src/mastra/mcp/server.ts
// ============================================
//
// This file creates an MCP (Model Context Protocol) server that exposes
// our social media tools, agents, and workflows to external MCP clients.
//
// MCP is a standard protocol that lets AI tools be shared across clients:
// - Claude Desktop can use your tools
// - Cursor/Windsurf IDE can access your agents
// - Other Mastra projects can connect as clients
//
// KEY CONCEPTS:
// 1. MCPServer — Exposes tools/agents/workflows over the MCP protocol
// 2. Tools are exposed directly — clients can call them
// 3. Agents are exposed as "ask_<name>" tools — clients can chat with them
// 4. Workflows are exposed as "run_<name>" tools — clients can execute pipelines
// 5. Transport — stdio (CLI) or SSE (HTTP) for communication

import { MCPServer } from "@mastra/mcp";
import { trendingTopicsTool } from "../tools/trending-topics.js";
import { hashtagAnalyzerTool } from "../tools/hashtag-analyzer.js";
import { postingTimeTool } from "../tools/posting-time.js";
import { contentWriterAgent } from "../agents/content-writer.js";
import { copywriterAgent } from "../agents/copywriter-agent.js";

/**
 * Social Media MCP Server
 *
 * Exposes our social media tools and agents via MCP protocol.
 * Any MCP-compatible client can connect and use these capabilities.
 *
 * Exposed tools:
 * - get-trending-topics: Fetch platform trends
 * - analyze-hashtag: Analyze hashtag performance
 * - get-best-posting-time: Optimal posting schedules
 *
 * Exposed agents (as tools):
 * - ask_content-writer: Chat with the brand-aware writer
 * - ask_copywriter: Chat with the copywriter specialist
 */
export const socialMediaMCPServer = new MCPServer({
  name: "social-media-agency",
  version: "1.0.0",

  // Tools exposed directly — clients call them like any MCP tool
  tools: {
    "get-trending-topics": trendingTopicsTool,
    "analyze-hashtag": hashtagAnalyzerTool,
    "get-best-posting-time": postingTimeTool,
  },

  // Agents exposed as "ask_<key>" tools.
  // Clients can chat with these agents through the MCP protocol.
  agents: {
    "content-writer": contentWriterAgent,
    copywriter: copywriterAgent,
  },
});
