// ============================================
// Chapter 49: Blackboard - Shared Agent Workspace
// File: src/mastra/tools/blackboard-tools.ts
// ============================================
//
// Tools that let agents read from and write to the shared blackboard.
// Any agent equipped with these tools can participate in the blackboard
// coordination pattern.

import { createTool } from "@mastra/core/tools";
import { z } from "zod";
import { blackboard } from "../orchestration/blackboard.js";

const categoryEnum = z.enum([
  "trend",
  "content",
  "review",
  "schedule",
  "insight",
  "alert",
]);

/**
 * Tool: Read entries from the shared blackboard.
 * Agents use this to see what other agents have posted.
 */
export const readBlackboardTool = createTool({
  id: "read-blackboard",
  description:
    "Read entries from the shared blackboard workspace. " +
    "Use to see what other agents have posted — trends, content drafts, reviews, schedules, insights, or alerts.",
  inputSchema: z.object({
    category: categoryEnum
      .optional()
      .describe("Filter by entry category. Omit to read all categories."),
    limit: z
      .number()
      .default(10)
      .describe("Maximum number of entries to return"),
  }),
  outputSchema: z.object({
    entries: z.array(
      z.object({
        id: z.string(),
        agentId: z.string(),
        category: z.string(),
        data: z.string(),
        timestamp: z.number(),
      })
    ),
    count: z.number(),
  }),
  execute: async (inputData) => {
    const results = blackboard
      .read({ category: inputData.category ?? undefined })
      .slice(0, inputData.limit ?? 10);

    return {
      entries: results.map((e) => ({
        id: e.id,
        agentId: e.agentId,
        category: e.category,
        data: e.data,
        timestamp: e.timestamp,
      })),
      count: results.length,
    };
  },
});

/**
 * Tool: Write an entry to the shared blackboard.
 * Other agents can see and react to it.
 */
export const writeBlackboardTool = createTool({
  id: "write-blackboard",
  description:
    "Write an entry to the shared blackboard. " +
    "Other agents can see and react to it. Use to post trends, content drafts, reviews, schedules, insights, or alerts.",
  inputSchema: z.object({
    category: categoryEnum.describe("The category of this entry"),
    data: z.string().describe("The content of the entry"),
    metadata: z
      .record(z.string())
      .optional()
      .describe("Optional key-value metadata"),
  }),
  outputSchema: z.object({
    id: z.string(),
    written: z.boolean(),
  }),
  execute: async (inputData) => {
    const entry = blackboard.write({
      agentId: "agent", // overridden by controller when used programmatically
      category: inputData.category,
      data: inputData.data,
      metadata: inputData.metadata,
    });

    return { id: entry.id, written: true };
  },
});
