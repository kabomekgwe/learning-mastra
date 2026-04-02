// ============================================
// Chapter 51: Swarm Handoffs - Peer-to-Peer Routing
// File: src/mastra/orchestration/swarm.ts
// ============================================
//
// Agents transfer control directly to peers without a central supervisor.
// Each agent decides its successor based on context. Contrasts with
// the fixed supervisor topology in Chapter 09.
//
// KEY CONCEPTS:
// 1. Agent registry — agents declare their capabilities
// 2. Handoff — direct peer transfer of context and control
// 3. Circuit breaker — prevents infinite handoff loops
// 4. Audit trail — full chain of handoffs recorded

import { Agent } from "@mastra/core/agent";
import { z } from "zod";

export interface AgentCapability {
  agentId: string;
  capabilities: string[];
  description: string;
}

export interface HandoffRecord {
  fromAgentId: string;
  toAgentId: string;
  reason: string;
  timestamp: number;
}

export interface SwarmResult {
  finalResponse: string;
  finalAgentId: string;
  handoffChain: HandoffRecord[];
  totalHandoffs: number;
}

/** Structured output schema for swarm agent responses. */
const swarmResponseSchema = z.object({
  response: z.string().describe("Your response to the user's message"),
  shouldHandoff: z
    .boolean()
    .describe("Whether another agent would handle this better"),
  handoffTo: z
    .string()
    .optional()
    .describe("The agentId to hand off to, if shouldHandoff is true"),
  handoffReason: z
    .string()
    .optional()
    .describe("Why this agent is better suited for the task"),
});

/**
 * Builds the capability listing injected into agent prompts so each
 * agent knows who else is available in the swarm.
 */
function buildCapabilityPrompt(capabilities: AgentCapability[]): string {
  const lines = capabilities.map(
    (c) =>
      `- ${c.agentId}: ${c.description} [capabilities: ${c.capabilities.join(", ")}]`
  );
  return [
    "\n\nAVAILABLE AGENTS IN THE SWARM:",
    ...lines,
    "\nIf another agent is better suited, set shouldHandoff=true and specify handoffTo with their agentId.",
    "Only hand off if another agent clearly has more relevant capabilities. Otherwise, respond yourself.",
  ].join("\n");
}

/**
 * SwarmCoordinator orchestrates peer-to-peer handoffs between agents.
 *
 * Unlike a supervisor (Chapter 09) that routes from a central point,
 * the swarm lets each agent decide its own successor.
 */
export class SwarmCoordinator {
  private agents: Map<string, Agent>;
  private capabilities: AgentCapability[];
  private maxDepth: number;

  constructor(
    agents: Map<string, Agent>,
    capabilities: AgentCapability[],
    maxDepth: number = 5
  ) {
    this.agents = agents;
    this.capabilities = capabilities;
    this.maxDepth = maxDepth;
  }

  async run(message: string, startAgentId: string): Promise<SwarmResult> {
    const handoffChain: HandoffRecord[] = [];
    let currentAgentId = startAgentId;
    let currentMessage = message;
    const capabilityPrompt = buildCapabilityPrompt(this.capabilities);

    for (let depth = 0; depth < this.maxDepth; depth++) {
      const agent = this.agents.get(currentAgentId);
      if (!agent) {
        throw new Error(`Agent "${currentAgentId}" not found in swarm`);
      }

      const prompt = `${currentMessage}${capabilityPrompt}`;
      const result = await agent.generate(prompt, {
        structuredOutput: { schema: swarmResponseSchema },
      });

      const parsed = result.object;

      if (!parsed.shouldHandoff || !parsed.handoffTo) {
        return {
          finalResponse: parsed.response,
          finalAgentId: currentAgentId,
          handoffChain,
          totalHandoffs: handoffChain.length,
        };
      }

      // Validate the target agent exists
      if (!this.agents.has(parsed.handoffTo)) {
        return {
          finalResponse: parsed.response,
          finalAgentId: currentAgentId,
          handoffChain,
          totalHandoffs: handoffChain.length,
        };
      }

      handoffChain.push({
        fromAgentId: currentAgentId,
        toAgentId: parsed.handoffTo,
        reason: parsed.handoffReason ?? "No reason provided",
        timestamp: Date.now(),
      });

      // Next agent gets the original message plus handoff context
      currentMessage = `[Handoff from ${currentAgentId}: ${parsed.handoffReason}]\n\nOriginal request: ${message}\n\nPrevious agent's partial response: ${parsed.response}`;
      currentAgentId = parsed.handoffTo;
    }

    // Circuit breaker: max depth reached
    const lastAgent = this.agents.get(currentAgentId)!;
    const fallback = await lastAgent.generate(currentMessage);

    return {
      finalResponse: fallback.text,
      finalAgentId: currentAgentId,
      handoffChain,
      totalHandoffs: handoffChain.length,
    };
  }
}
