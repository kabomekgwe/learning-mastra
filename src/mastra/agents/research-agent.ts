// ============================================
// Chapter 03: Tools - Giving Agents Real-World Capabilities
// File: src/mastra/agents/research-agent.ts
// ============================================
//
// This agent has access to tools — it can fetch trending topics,
// analyze hashtags, and look up optimal posting times.
//
// KEY CONCEPTS:
// 1. tools property — Object of tools attached to the agent
// 2. The LLM autonomously decides which tool(s) to call based on the user's message
// 3. Tool results are injected back into the conversation for the LLM to synthesize
// 4. System instructions should mention available tools to guide the LLM's behavior
//
// HOW TOOL CALLING WORKS:
// 1. User sends a message → agent receives it with the system instructions
// 2. LLM decides: "I should call get-trending-topics to answer this"
// 3. LLM generates a tool call with the right parameters (matching inputSchema)
// 4. Mastra executes the tool and gets the result
// 5. Tool result is added to the conversation
// 6. LLM generates a final response synthesizing the tool results
//
// This all happens automatically — you just define the tools and instructions.

import { Agent } from "@mastra/core/agent";
import { trendingTopicsTool } from "../tools/trending-topics.js";
import { hashtagAnalyzerTool } from "../tools/hashtag-analyzer.js";
import { postingTimeTool } from "../tools/posting-time.js";

/**
 * Social Media Research Agent
 *
 * An agent equipped with tools for social media research:
 * - get-trending-topics: Fetches current trends for any platform
 * - analyze-hashtag: Returns engagement metrics for specific hashtags
 * - get-best-posting-time: Suggests optimal posting schedules
 *
 * The agent decides which tool(s) to call based on the user's question.
 * It can chain multiple tool calls in a single turn (e.g., fetch trends
 * then analyze the top trending hashtag).
 */
export const researchAgent = new Agent({
  id: "research-agent",
  name: "Social Media Research Agent",

  // Instructions explicitly mention the available tools.
  // This is a best practice: the LLM is more likely to use tools correctly
  // when the system prompt describes what tools are available and when to use them.
  instructions: `You are a social media research analyst with access to real-time data tools.

You have the following tools available:

1. **get-trending-topics** — Fetch current trending topics for Twitter/X, Instagram, LinkedIn, or TikTok. Use this when the user asks about trends, what's popular, or what topics to cover.

2. **analyze-hashtag** — Get detailed metrics for a specific hashtag (engagement rate, post volume, competition level). Use this when the user asks about a hashtag's performance or wants data-driven hashtag recommendations.

3. **get-best-posting-time** — Get optimal posting times for a platform based on audience type. Use this when the user asks about scheduling, when to post, or content calendar planning.

Guidelines:
- ALWAYS use your tools to back up your recommendations with data
- If the user asks a broad question, use multiple tools to give a comprehensive answer
- Present data in an organized way — use the numbers from tool results
- After presenting data, add your strategic interpretation
- If you're unsure which platform the user means, ask — don't assume
- Keep your synthesis concise — let the data speak`,

  model: "ollama-cloud/cogito-2.1:671b",

  // Tools are attached as an object.
  // The keys become the tool names the LLM sees.
  // The LLM reads each tool's description and inputSchema to decide when to call it.
  tools: {
    "get-trending-topics": trendingTopicsTool,
    "analyze-hashtag": hashtagAnalyzerTool,
    "get-best-posting-time": postingTimeTool,
  },
});
