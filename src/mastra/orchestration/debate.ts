// ============================================
// Chapter 48: Multi-Agent Debate
// File: src/mastra/orchestration/debate.ts
// ============================================
//
// Multiple agents independently answer the same prompt, then critique
// each other's positions over N rounds. A judge agent synthesizes
// the final consensus. Research shows this cuts factual errors ~30%.
//
// KEY CONCEPTS:
// 1. Independent generation — each agent answers without seeing others
// 2. Cross-critique rounds — agents see all positions and revise
// 3. Consensus synthesis — judge picks the strongest arguments
// 4. Configurable rounds and participants

import { Agent } from "@mastra/core/agent";
import { z } from "zod";

// --- Types ---

export interface DebatePosition {
  agentId: string;
  agentName: string;
  position: string;
  round: number;
}

export interface DebateResult {
  rounds: DebatePosition[][];
  consensus: string;
  judgeReasoning: string;
  totalRounds: number;
  participants: string[];
}

export interface DebateConfig {
  rounds?: number; // default 2
  verbose?: boolean; // log each round
}

// --- Structured output schema for the judge ---

const judgeSchema = z.object({
  consensus: z.string().describe("The synthesized consensus answer"),
  reasoning: z.string().describe("Explanation of how you evaluated and merged the positions"),
});

// --- Core debate function ---

/**
 * Run a multi-agent debate on a given prompt.
 *
 * 1. Round 0: each agent answers independently (parallel).
 * 2. Rounds 1-N: agents see all positions, critique, and revise (parallel).
 * 3. Judge synthesizes a final consensus from the last round's positions.
 */
export async function runDebate(
  prompt: string,
  agents: Agent[],
  judgeAgent: Agent,
  config?: DebateConfig,
): Promise<DebateResult> {
  const totalRounds = config?.rounds ?? 2;
  const verbose = config?.verbose ?? false;
  const participants = agents.map((a) => a.name);
  const rounds: DebatePosition[][] = [];

  // --- Round 0: Independent generation ---
  const initialPositions = await Promise.all(
    agents.map(async (agent) => {
      const response = await agent.generate(prompt);
      return {
        agentId: agent.id ?? "unknown",
        agentName: agent.name,
        position: response.text,
        round: 0,
      } satisfies DebatePosition;
    }),
  );

  rounds.push(initialPositions);

  if (verbose) {
    logRound(0, initialPositions);
  }

  // --- Rounds 1-N: Cross-critique ---
  let currentPositions = initialPositions;

  for (let round = 1; round <= totalRounds; round++) {
    const positionsContext = formatPositions(currentPositions);

    const revisedPositions = await Promise.all(
      agents.map(async (agent, idx) => {
        const myPrevious = currentPositions[idx].position;

        const critiquePrompt = [
          `Topic: ${prompt}\n`,
          `Here are all current positions on this topic:\n${positionsContext}\n`,
          `Your previous position was:\n${myPrevious}\n`,
          "Review the other positions, consider their arguments, and provide your revised position.",
          "If you still disagree with others, explain why with stronger reasoning.",
        ].join("\n");

        const response = await agent.generate(critiquePrompt);
        return {
          agentId: agent.id ?? "unknown",
          agentName: agent.name,
          position: response.text,
          round,
        } satisfies DebatePosition;
      }),
    );

    rounds.push(revisedPositions);
    currentPositions = revisedPositions;

    if (verbose) {
      logRound(round, revisedPositions);
    }
  }

  // --- Judge: synthesize consensus ---
  const finalContext = formatPositions(currentPositions);
  const judgePrompt = [
    `You are a debate judge. Evaluate these final positions on the following topic:\n`,
    `Topic: ${prompt}\n`,
    `Final positions:\n${finalContext}\n`,
    "Identify the strongest arguments from each participant,",
    "resolve any contradictions, and synthesize a final consensus answer.",
  ].join("\n");

  const judgeResponse = await judgeAgent.generate(judgePrompt, {
    structuredOutput: { schema: judgeSchema },
  });

  const judgeResult = judgeResponse.object as z.infer<typeof judgeSchema>;

  return {
    rounds,
    consensus: judgeResult.consensus,
    judgeReasoning: judgeResult.reasoning,
    totalRounds,
    participants,
  };
}

// --- Helpers ---

function formatPositions(positions: DebatePosition[]): string {
  return positions
    .map((p) => `[${p.agentName}]: ${p.position}`)
    .join("\n\n");
}

function logRound(round: number, positions: DebatePosition[]): void {
  console.log(`\n  🔄 Round ${round}:`);
  for (const p of positions) {
    const preview = p.position.slice(0, 150);
    console.log(`    💬 ${p.agentName}: ${preview}...`);
  }
}
