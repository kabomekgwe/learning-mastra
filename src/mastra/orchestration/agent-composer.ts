// ============================================
// Chapter 92: Agent Composition - Building Complex from Simple
// File: src/mastra/orchestration/agent-composer.ts
// ============================================
//
// Combine small, focused agents into larger composite agents
// declaratively — like React components for AI.
//
// KEY CONCEPTS:
// 1. Pipe — sequential: output of A becomes input of B
// 2. Parallel — run A and B simultaneously, merge results
// 3. Conditional — route to A or B based on input
// 4. Fallback — try A, if fails try B

import { Agent } from "@mastra/core/agent";

// ── Types ──────────────────────────────────────────────────

export type CompositionType = "pipe" | "parallel" | "conditional" | "fallback";

export interface CompositionStep {
  agentId: string;
  type: CompositionType;
  output: string;
  durationMs: number;
}

export interface ComposedResult {
  finalOutput: string;
  steps: CompositionStep[];
  totalDurationMs: number;
}

export interface CompositionNode {
  type: CompositionType;
  agents: Agent[];
  condition?: (input: string) => string;
  mergeStrategy?: (results: string[]) => string;
}

// ── Helpers ────────────────────────────────────────────────

function getAgentId(agent: Agent): string {
  return (agent as any).id ?? (agent as any).name ?? "unknown";
}

async function runAgent(
  agent: Agent,
  input: string,
  type: CompositionType
): Promise<CompositionStep> {
  const start = Date.now();
  const result = await agent.generate(input);
  return {
    agentId: getAgentId(agent),
    type,
    output: result.text,
    durationMs: Date.now() - start,
  };
}

// ── Pipe ───────────────────────────────────────────────────

/**
 * Chain agents sequentially — output of A becomes input of B.
 */
export function pipe(
  ...agents: Agent[]
): (input: string) => Promise<ComposedResult> {
  return async (input: string) => {
    const steps: CompositionStep[] = [];
    let current = input;

    for (const agent of agents) {
      const step = await runAgent(agent, current, "pipe");
      steps.push(step);
      current = step.output;
    }

    return {
      finalOutput: current,
      steps,
      totalDurationMs: steps.reduce((sum, s) => sum + s.durationMs, 0),
    };
  };
}

// ── Parallel ───────────────────────────────────────────────

/**
 * Run agents simultaneously, merge their outputs.
 */
export function parallel(
  agents: Agent[],
  merge?: (results: string[]) => string
): (input: string) => Promise<ComposedResult> {
  const mergeFn = merge ?? ((results) => results.join("\n\n---\n\n"));

  return async (input: string) => {
    const start = Date.now();
    const promises = agents.map((agent) => runAgent(agent, input, "parallel"));
    const steps = await Promise.all(promises);
    const merged = mergeFn(steps.map((s) => s.output));

    return {
      finalOutput: merged,
      steps,
      totalDurationMs: Date.now() - start,
    };
  };
}

// ── Conditional ────────────────────────────────────────────

/**
 * Route to a specific agent based on input analysis.
 */
export function conditional(
  router: (input: string) => string,
  agentMap: Map<string, Agent>
): (input: string) => Promise<ComposedResult> {
  return async (input: string) => {
    const targetId = router(input);
    const agent = agentMap.get(targetId);
    if (!agent) {
      throw new Error(`Conditional router selected unknown agent: "${targetId}"`);
    }

    const step = await runAgent(agent, input, "conditional");

    return {
      finalOutput: step.output,
      steps: [step],
      totalDurationMs: step.durationMs,
    };
  };
}

// ── Fallback ───────────────────────────────────────────────

/**
 * Try agents in order — use the first that succeeds.
 */
export function fallback(
  ...agents: Agent[]
): (input: string) => Promise<ComposedResult> {
  return async (input: string) => {
    const steps: CompositionStep[] = [];

    for (const agent of agents) {
      try {
        const step = await runAgent(agent, input, "fallback");
        steps.push(step);
        return {
          finalOutput: step.output,
          steps,
          totalDurationMs: steps.reduce((sum, s) => sum + s.durationMs, 0),
        };
      } catch {
        steps.push({
          agentId: getAgentId(agent),
          type: "fallback",
          output: "[FAILED]",
          durationMs: 0,
        });
      }
    }

    return {
      finalOutput: "[ALL AGENTS FAILED]",
      steps,
      totalDurationMs: steps.reduce((sum, s) => sum + s.durationMs, 0),
    };
  };
}

// ── Compose ────────────────────────────────────────────────

/**
 * Compose arbitrary nodes into a pipeline.
 * Each node executes in order; its output feeds the next.
 */
export function compose(
  nodes: CompositionNode[]
): (input: string) => Promise<ComposedResult> {
  return async (input: string) => {
    const allSteps: CompositionStep[] = [];
    let current = input;

    for (const node of nodes) {
      let result: ComposedResult;

      switch (node.type) {
        case "pipe":
          result = await pipe(...node.agents)(current);
          break;
        case "parallel":
          result = await parallel(node.agents, node.mergeStrategy)(current);
          break;
        case "conditional":
          if (!node.condition) {
            throw new Error("Conditional node requires a condition function");
          }
          {
            const agentMap = new Map<string, Agent>();
            for (const agent of node.agents) {
              agentMap.set(getAgentId(agent), agent);
            }
            result = await conditional(node.condition, agentMap)(current);
          }
          break;
        case "fallback":
          result = await fallback(...node.agents)(current);
          break;
      }

      allSteps.push(...result.steps);
      current = result.finalOutput;
    }

    return {
      finalOutput: current,
      steps: allSteps,
      totalDurationMs: allSteps.reduce((sum, s) => sum + s.durationMs, 0),
    };
  };
}
