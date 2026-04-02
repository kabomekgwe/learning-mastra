// ============================================
// Chapter 100: Advanced Agent Composition Patterns
// File: src/mastra/orchestration/advanced-composition.ts
// ============================================
//
// Higher-order patterns for composing agents into complex systems.
// Map-reduce, fan-out/fan-in, circuit, and decorator patterns.
//
// KEY CONCEPTS:
// 1. Map-Reduce — split input across agents, aggregate results
// 2. Fan-out/Fan-in — broadcast to many, collect responses
// 3. Decorator — wrap agent with cross-cutting concerns
// 4. Circuit — chain with conditional branching

import { Agent } from "@mastra/core/agent";

// ── Types ──────────────────────────────────────────────────

export interface MapReduceResult {
  mappedOutputs: Array<{ agentId: string; output: string }>;
  reducedOutput: string;
  totalAgents: number;
}

export interface DecoratorConfig {
  before?: (input: string) => Promise<string>;
  after?: (output: string) => Promise<string>;
  onError?: (error: Error) => Promise<string>;
}

// ── Helpers ────────────────────────────────────────────────

function getAgentId(agent: Agent): string {
  return (agent as any).id ?? (agent as any).name ?? "unknown";
}

// ── Map-Reduce ─────────────────────────────────────────────

/**
 * Map phase: run all mapAgents in parallel on the same input.
 * Reduce phase: pass all outputs to reduceAgent to synthesize.
 */
export async function mapReduce(
  input: string,
  mapAgents: Agent[],
  reduceAgent: Agent,
): Promise<MapReduceResult> {
  // Map: all agents process the same input in parallel
  const mapResults = await Promise.all(
    mapAgents.map(async (agent) => {
      const result = await agent.generate(input);
      return { agentId: getAgentId(agent), output: result.text };
    }),
  );

  // Reduce: synthesize all outputs
  const reducePrompt = [
    "Synthesize the following perspectives into a single coherent summary:",
    "",
    ...mapResults.map(
      (r, i) => `--- Perspective ${i + 1} (${r.agentId}) ---\n${r.output}`,
    ),
    "",
    "Provide a unified analysis that combines the best insights from all perspectives.",
  ].join("\n");

  const reduceResult = await reduceAgent.generate(reducePrompt);

  return {
    mappedOutputs: mapResults,
    reducedOutput: reduceResult.text,
    totalAgents: mapAgents.length,
  };
}

// ── Fan-out / Fan-in ───────────────────────────────────────

/**
 * Broadcast input to all agents, collect responses, aggregate.
 */
export async function fanOutFanIn(
  input: string,
  agents: Agent[],
  aggregator: (outputs: string[]) => string,
): Promise<{ outputs: string[]; aggregated: string }> {
  const results = await Promise.all(
    agents.map((agent) => agent.generate(input)),
  );

  const outputs = results.map((r) => r.text);
  const aggregated = aggregator(outputs);

  return { outputs, aggregated };
}

// ── Decorator ──────────────────────────────────────────────

/**
 * Wrap an agent with before/after transforms and error handling.
 */
export function decorateAgent(
  agent: Agent,
  config: DecoratorConfig,
): (input: string) => Promise<string> {
  return async (input: string) => {
    try {
      // Before: transform input
      const transformedInput = config.before
        ? await config.before(input)
        : input;

      // Core: run agent
      const result = await agent.generate(transformedInput);

      // After: transform output
      return config.after ? await config.after(result.text) : result.text;
    } catch (err) {
      if (config.onError) {
        return config.onError(err instanceof Error ? err : new Error(String(err)));
      }
      throw err;
    }
  };
}

// ── Circuit ────────────────────────────────────────────────

/**
 * Sequential steps with conditional branching.
 * After each step, check condition — if false, route to branchAgent.
 */
export function circuit(
  steps: Array<{
    agent: Agent;
    condition?: (output: string) => boolean;
    branchAgent?: Agent;
  }>,
): (input: string) => Promise<{ output: string; path: string[] }> {
  return async (input: string) => {
    let current = input;
    const path: string[] = [];

    for (const step of steps) {
      const result = await step.agent.generate(current);
      current = result.text;
      path.push(getAgentId(step.agent));

      // Check condition if provided
      if (step.condition && !step.condition(current)) {
        if (step.branchAgent) {
          const branchResult = await step.branchAgent.generate(current);
          current = branchResult.text;
          path.push(`branch:${getAgentId(step.branchAgent)}`);
        }
        break; // Exit the circuit after branching
      }
    }

    return { output: current, path };
  };
}
