// ============================================
// Chapter 41: Semantic Caching
// File: src/mastra/tools/cached-generate.ts
// ============================================
//
// Factory function that wraps an agent's generate() with semantic caching.
// Similar to delegate-to-agent.ts, but checks the cache before calling
// the LLM and stores new responses for future reuse.
//
// HOW IT WORKS:
// 1. Tool receives a query from the caller
// 2. Checks semantic cache for a similar past query
// 3. If cache hit: returns cached response instantly (fast + free)
// 4. If cache miss: calls agent.generate(), stores result, returns it

import { createTool } from "@mastra/core/tools";
import { Agent } from "@mastra/core/agent";
import { z } from "zod";
import { SemanticCache } from "../cache/semantic-cache.js";

/**
 * Creates a tool that wraps an agent with semantic caching.
 *
 * @param agent - The agent to generate responses with
 * @param cache - The semantic cache instance to use
 * @returns A tool that checks cache before calling the agent
 */
export function createCachedGenerateTool(agent: Agent, cache: SemanticCache) {
  return createTool({
    id: `cached-${agent.id}`,

    description:
      `Generate a response using ${agent.name} with semantic caching. ` +
      `Returns cached responses for similar queries to reduce cost and latency.`,

    inputSchema: z.object({
      query: z.string().describe("The query to send to the agent"),
    }),

    outputSchema: z.object({
      response: z.string(),
      cached: z.boolean(),
      latencyMs: z.number(),
      similarity: z.number().optional(),
    }),

    execute: async (inputData) => {
      const { query } = inputData;
      const start = Date.now();

      // Check cache first
      const hit = await cache.get(query);

      if (hit) {
        return {
          response: hit.response,
          cached: true,
          latencyMs: Date.now() - start,
          similarity: hit.similarity,
        };
      }

      // Cache miss -- call the agent
      const result = await agent.generate(query);
      const response = result.text;

      // Store in cache for future similar queries
      await cache.set(query, response);

      return {
        response,
        cached: false,
        latencyMs: Date.now() - start,
      };
    },
  });
}
