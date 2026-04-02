// ============================================
// Chapter 57: Graceful Degradation
// File: src/mastra/orchestration/graceful-degradation.ts
// ============================================
//
// When a tool or model fails, return partial results with clear
// communication about what couldn't be completed — instead of total failure.
//
// KEY CONCEPTS:
// 1. Degradation policy — defines core vs optional capabilities per agent
// 2. Partial results — return what succeeded, flag what failed
// 3. Transparent communication — tell the user what's degraded
// 4. Self-healing — attempt alternate paths before degrading

import { Agent } from "@mastra/core/agent";

export interface Capability {
  name: string;
  fn: () => Promise<string>;
  required: boolean;
  fallback?: string;
}

export interface DegradedResult {
  response: string;
  degraded: boolean;
  availableCapabilities: string[];
  failedCapabilities: string[];
  degradationNotice?: string;
}

/**
 * Degradation policy — runs capabilities in parallel, returns partial
 * results when optional capabilities fail instead of failing entirely.
 */
export class DegradationPolicy {
  private agentName: string;
  private capabilities: Capability[] = [];

  constructor(agentName: string) {
    this.agentName = agentName;
  }

  addCapability(cap: Capability): void {
    this.capabilities.push(cap);
  }

  async execute(prompt: string): Promise<DegradedResult> {
    const results = await Promise.allSettled(
      this.capabilities.map((cap) => cap.fn())
    );

    const available: string[] = [];
    const failed: string[] = [];
    const parts: string[] = [];

    for (let i = 0; i < this.capabilities.length; i++) {
      const cap = this.capabilities[i];
      const result = results[i];

      if (result.status === "fulfilled") {
        available.push(cap.name);
        parts.push(result.value);
      } else if (cap.required) {
        throw new Error(
          `[${this.agentName}] Required capability "${cap.name}" failed: ${result.reason}`
        );
      } else {
        failed.push(cap.name);
        if (cap.fallback) {
          parts.push(cap.fallback);
        }
      }
    }

    const degraded = failed.length > 0;
    const degradationNotice = degraded
      ? `Note: The following capabilities were unavailable and used fallback data: ${failed.join(", ")}.`
      : undefined;

    return {
      response: parts.join("\n\n"),
      degraded,
      availableCapabilities: available,
      failedCapabilities: failed,
      degradationNotice,
    };
  }
}

/**
 * Create a degradable wrapper around an agent. The agent's generate call
 * is the required core capability; additional capabilities are optional.
 */
export function createDegradableAgent(
  agent: Agent,
  capabilities: Capability[]
): (message: string) => Promise<DegradedResult> {
  return async (message: string): Promise<DegradedResult> => {
    const policy = new DegradationPolicy(agent.name);

    // Core capability: the agent itself
    policy.addCapability({
      name: "content_generation",
      fn: async () => {
        const result = await agent.generate(message);
        return result.text;
      },
      required: true,
    });

    // Additional (typically optional) capabilities
    for (const cap of capabilities) {
      policy.addCapability(cap);
    }

    return policy.execute(message);
  };
}
