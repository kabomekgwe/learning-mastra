// ============================================
// Chapter 09: Multi-Agent Systems
// File: src/mastra/tools/delegate-to-agent.ts
// ============================================
//
// Factory function that wraps an agent's generate() as a tool.
// This is the key pattern for multi-agent systems:
// The supervisor has "delegate-to-X" tools that call specialist agents.
//
// HOW MULTI-AGENT WORKS:
// 1. Supervisor agent receives a user request
// 2. Supervisor decides which specialist(s) to delegate to
// 3. Supervisor calls delegate-to-copywriter (which is a tool)
// 4. The tool calls copywriterAgent.generate() with the task
// 5. Tool returns the specialist's response to the supervisor
// 6. Supervisor synthesizes all responses into a final answer

import { createTool } from "@mastra/core/tools";
import { Agent } from "@mastra/core/agent";
import { z } from "zod";

/**
 * Creates a delegation tool for a specialist agent.
 *
 * @param agent - The specialist agent to delegate to
 * @param toolId - Unique ID for this delegation tool
 * @param description - When the supervisor should use this tool
 * @returns A Tool that the supervisor can call
 *
 * Usage:
 * ```typescript
 * const delegateToCopywriter = createDelegationTool(
 *   copywriterAgent,
 *   "delegate-to-copywriter",
 *   "Delegate writing tasks to the copywriter specialist"
 * );
 * ```
 */
export function createDelegationTool(
  agent: Agent,
  toolId: string,
  description: string
) {
  return createTool({
    id: toolId,
    description,

    // The supervisor passes a task description to the specialist
    inputSchema: z.object({
      task: z
        .string()
        .describe("The task to delegate, including all necessary context"),
    }),

    // The specialist's response
    outputSchema: z.object({
      agentId: z.string(),
      agentName: z.string(),
      response: z.string(),
    }),

    execute: async (inputData) => {
      // Call the specialist agent's generate() method.
      // The specialist runs independently with its own instructions and tools.
      const response = await agent.generate(inputData.task);

      return {
        agentId: agent.id,
        agentName: agent.name,
        response: response.text,
      };
    },
  });
}
