// ============================================
// Chapter 53: Episodic Memory Consolidation
// File: src/mastra/memory/consolidation.ts
// ============================================
//
// Agents learn from past interactions by converting episodic traces
// into generalized rules. Goes beyond Mastra's store-but-don't-
// consolidate memory model.
//
// KEY CONCEPTS:
// 1. Episodes — structured records of task, approach, outcome, feedback
// 2. Consolidation — LLM extracts patterns from multiple episodes
// 3. Rules — generalized insights written to working memory (L3)
// 4. Continuous improvement — agents get better over time without fine-tuning

import { Agent } from "@mastra/core/agent";
import { z } from "zod";
import { randomUUID } from "crypto";

export interface Episode {
  id: string;
  task: string;
  approach: string;
  outcome: string;
  feedback: string;
  score: number; // 1-10
  timestamp: number;
}

export interface ConsolidatedRule {
  rule: string;
  confidence: number;
  evidenceCount: number;
  source: string; // e.g. "consolidated from 4 episodes"
}

/** Schema used when asking the LLM to extract rules from episodes. */
const consolidationSchema = z.object({
  rules: z.array(
    z.object({
      rule: z.string().describe("A generalized insight or guideline"),
      confidence: z
        .number()
        .min(0)
        .max(1)
        .describe("How confident you are in this rule (0-1)"),
      evidenceCount: z
        .number()
        .describe("How many episodes support this rule"),
    })
  ),
});

/**
 * In-memory episodic memory store with LLM-powered consolidation.
 *
 * Record episodes over time, then consolidate them into generalized
 * rules an agent can inject into its working memory.
 */
export class EpisodicMemory {
  private episodes: Episode[] = [];

  record(episode: Omit<Episode, "id" | "timestamp">): Episode {
    const full: Episode = {
      ...episode,
      id: randomUUID(),
      timestamp: Date.now(),
    };
    this.episodes.push(full);
    return full;
  }

  getEpisodes(filter?: { minScore?: number; since?: number }): Episode[] {
    return this.episodes.filter((ep) => {
      if (filter?.minScore && ep.score < filter.minScore) return false;
      if (filter?.since && ep.timestamp < filter.since) return false;
      return true;
    });
  }

  /**
   * Uses an LLM agent to extract generalized rules from recorded episodes.
   * The agent reviews all episodes and identifies patterns.
   */
  async consolidate(agent: Agent): Promise<ConsolidatedRule[]> {
    if (this.episodes.length === 0) return [];

    const episodeSummaries = this.episodes
      .map(
        (ep, i) =>
          `Episode ${i + 1} (score: ${ep.score}/10):\n  Task: ${ep.task}\n  Approach: ${ep.approach}\n  Outcome: ${ep.outcome}\n  Feedback: ${ep.feedback}`
      )
      .join("\n\n");

    const prompt = `You are analyzing past agent interactions to extract generalizable rules and patterns.

Review these ${this.episodes.length} episodes and extract rules that would improve future performance.
Focus on:
- What approaches led to high scores vs low scores
- Common patterns in successful outcomes
- Mistakes to avoid
- General guidelines that apply across multiple episodes

EPISODES:
${episodeSummaries}

Extract clear, actionable rules with confidence levels.`;

    const result = await agent.generate(prompt, {
      structuredOutput: { schema: consolidationSchema },
    });

    return result.object.rules.map((r) => ({
      ...r,
      source: `consolidated from ${this.episodes.length} episodes`,
    }));
  }

  /**
   * Formats consolidated rules into a prompt section that can be
   * injected into an agent's working memory.
   */
  formatRulesForInjection(rules: ConsolidatedRule[]): string {
    if (rules.length === 0) return "";

    const ruleLines = rules
      .map(
        (r, i) =>
          `${i + 1}. ${r.rule} (confidence: ${(r.confidence * 100).toFixed(0)}%, based on ${r.evidenceCount} episodes)`
      )
      .join("\n");

    return `\n\nLEARNED RULES FROM PAST EXPERIENCE:\n${ruleLines}\n\nApply these rules to improve your responses.`;
  }
}
