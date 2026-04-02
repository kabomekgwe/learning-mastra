// ============================================
// Chapter 39: Mastra Studio & Dynamic Tools
// File: src/mastra/tools/dynamic-tools.ts
// ============================================
//
// Dynamic tools adapt behavior at runtime based on RequestContext.
// Unlike static tools (fixed behavior), dynamic tools change per-request.
//
// KEY CONCEPTS:
// 1. Dynamic Tools — Tools that use runtimeContext for per-request behavior
// 2. Toolsets — Collections of tools that vary by user/request
// 3. listToolsets() — Returns namespaced tools dynamically
// 4. activeTools — Enable/disable tools per-request
// 5. toolChoice — Control how the LLM selects tools
//
// USE CASES:
// - Multi-tenant: Different API keys per organization
// - Role-based: Editors get write tools, viewers get read-only
// - A/B testing: Different tool configurations per user segment
// - Feature flags: Enable experimental tools for beta users
//
// DYNAMIC TOOL EXAMPLE:
// ```typescript
// const dynamicTool = createTool({
//   id: "fetch-analytics",
//   description: "Fetch analytics for the current brand",
//   inputSchema: z.object({ metric: z.string() }),
//   execute: async (input, context) => {
//     // Access runtime context for per-request behavior
//     const brandId = context.runtimeContext?.get("brandId");
//     const apiKey = context.runtimeContext?.get("analyticsApiKey");
//     // Fetch with brand-specific credentials
//     return fetchAnalytics(brandId, input.metric, apiKey);
//   },
// });
// ```
//
// TOOLSET EXAMPLE (per-user tools):
// ```typescript
// const agent = new Agent({
//   id: "dynamic-agent",
//   model: "ollama-cloud/cogito-2.1:671b",
//   instructions: "...",
// });
//
// // Pass toolsets dynamically at call time
// const toolsets = await mcpClient.listToolsets();
// const response = await agent.generate("Query analytics", {
//   toolsets, // Merged with static tools
//   activeTools: ["fetch-analytics", "fetch-trends"], // Only these enabled
// });
// ```
//
// MASTRA STUDIO:
// - Run: npx mastra dev (starts at localhost:4111)
// - Test agents interactively in the playground
// - Visualize workflow graphs with live status
// - Time-travel replay individual steps
// - Test tools in isolation
// - View processor pipeline (input/output processors)
// - Run experiments against datasets
// - Compare experiment results side-by-side

import { createTool } from "@mastra/core/tools";
import { z } from "zod";

/**
 * Example dynamic tool — behavior changes based on runtime context.
 * In production, this would fetch from a real analytics API
 * with per-organization credentials.
 */
export const dynamicAnalyticsTool = createTool({
  id: "fetch-brand-analytics",
  description:
    "Fetch analytics metrics for the current brand. " +
    "Automatically uses the correct brand and API credentials from context.",

  inputSchema: z.object({
    metric: z
      .enum(["engagement", "reach", "followers", "content-count"])
      .describe("The metric to fetch"),
    period: z
      .enum(["day", "week", "month"])
      .optional()
      .default("week")
      .describe("Time period for the metric"),
  }),

  outputSchema: z.object({
    metric: z.string(),
    value: z.number(),
    period: z.string(),
    brandId: z.string(),
    change: z.number(),
  }),

  execute: async (inputData) => {
    // In production: const brandId = context.runtimeContext?.get("brandId");
    const brandId = "default-brand";
    const period = inputData.period ?? "week";

    // Simulated metrics — in production, fetch from analytics API
    const metrics: Record<string, { value: number; change: number }> = {
      engagement: { value: 4200, change: 12 },
      reach: { value: 125000, change: 23 },
      followers: { value: 15400, change: 2 },
      "content-count": { value: 47, change: 18 },
    };

    const data = metrics[inputData.metric] ?? { value: 0, change: 0 };

    return {
      metric: inputData.metric,
      value: data.value,
      period,
      brandId,
      change: data.change,
    };
  },
});
