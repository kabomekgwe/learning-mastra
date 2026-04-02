// ============================================
// Chapter 51: Swarm Handoffs - Peer-to-Peer Routing
// File: src/mastra/tools/handoff-tool.ts
// ============================================
//
// Factory that creates a handoff tool agents can use to transfer
// control to another specialist in the swarm.

import { createTool } from "@mastra/core/tools";
import { z } from "zod";
import type { AgentCapability } from "../orchestration/swarm.js";

/**
 * Creates a handoff tool that lets an agent route work to a peer.
 *
 * The tool validates the target agent exists in the capability registry
 * before accepting the handoff.
 */
export function createHandoffTool(capabilities: AgentCapability[]) {
  const validIds = capabilities.map((c) => c.agentId);

  return createTool({
    id: "handoff",
    description:
      "Hand off the current task to another specialist agent. Review the available agents and their capabilities to choose the best one.",

    inputSchema: z.object({
      targetAgentId: z
        .string()
        .describe("The agentId of the specialist to hand off to"),
      reason: z.string().describe("Why this agent is better suited"),
      context: z
        .string()
        .describe("Summary of the task and any progress so far"),
    }),

    outputSchema: z.object({
      accepted: z.boolean(),
      targetAgentId: z.string(),
    }),

    execute: async ({ targetAgentId }) => {
      const accepted = validIds.includes(targetAgentId);
      return { accepted, targetAgentId };
    },
  });
}
