// ============================================
// Chapter 81: Custom Eval Scorers
// File: src/mastra/evals/custom-scorers.ts
// ============================================
//
// Domain-specific evaluation scorers for social media content.
// Beyond prebuilt scorers — measure what matters for our SaaS.
//
// KEY CONCEPTS:
// 1. Custom scorer factory — define scoring criteria via LLM-as-judge
// 2. Composite scorer — combine multiple scorers into one
// 3. Threshold-based pass/fail — production quality gates
// 4. Scoring history — track quality trends over time

import { z } from "zod";
import { Agent } from "@mastra/core/agent";

// ── Types ──────────────────────────────────────────────────

export interface ScorerCriteria {
  name: string;
  description: string;
  scale: string;
  weight: number;
}

export interface ScoreResult {
  scorerName: string;
  score: number;
  reasoning: string;
  passed: boolean;
  threshold: number;
}

export interface CompositeScore {
  overall: number;
  individual: ScoreResult[];
  passed: boolean;
}

// ── Structured output schema for LLM scoring ──────────────

const scoreOutputSchema = z.object({
  score: z.number(),
  reasoning: z.string(),
});

// ── Custom Scorer Factory ──────────────────────────────────

/**
 * Create a custom scorer that uses an LLM agent as a judge.
 * The scorer evaluates content against the given criteria.
 */
export function createCustomScorer(
  name: string,
  criteria: string,
  threshold: number
) {
  return {
    name,
    threshold,

    async score(
      content: string,
      context: string,
      agent: Agent
    ): Promise<ScoreResult> {
      const prompt = [
        `You are an expert content evaluator. Score the following content on a scale of 0 to 1.`,
        ``,
        `Evaluation criteria: ${criteria}`,
        ``,
        `Context: ${context}`,
        ``,
        `Content to evaluate:`,
        `${content}`,
        ``,
        `Return a score between 0 and 1 and explain your reasoning.`,
      ].join("\n");

      const response = await agent.generate(prompt, {
        structuredOutput: { schema: scoreOutputSchema },
      });

      const parsed = response.object as z.infer<typeof scoreOutputSchema>;
      const score = Math.max(0, Math.min(1, parsed.score));

      return {
        scorerName: name,
        score,
        reasoning: parsed.reasoning,
        passed: score >= threshold,
        threshold,
      };
    },
  };
}

// ── Composite Scorer ───────────────────────────────────────

/**
 * Combine multiple scorers into a single weighted composite score.
 */
export function createCompositeScorer(
  scorers: Array<{ scorer: ReturnType<typeof createCustomScorer>; weight: number }>
) {
  return {
    async score(
      content: string,
      context: string,
      agent: Agent
    ): Promise<CompositeScore> {
      const individual: ScoreResult[] = [];
      let weightedSum = 0;
      let totalWeight = 0;

      for (const { scorer, weight } of scorers) {
        const result = await scorer.score(content, context, agent);
        individual.push(result);
        weightedSum += result.score * weight;
        totalWeight += weight;
      }

      const overall = totalWeight > 0 ? weightedSum / totalWeight : 0;

      return {
        overall,
        individual,
        passed: individual.every((r) => r.passed),
      };
    },
  };
}

// ── Pre-defined Social Media Scorers ───────────────────────

export const engagementPredictionScorer = createCustomScorer(
  "engagement-prediction",
  "Rate 0-1 how likely this content is to generate high engagement (likes, comments, shares). Consider emotional triggers, question hooks, relatability, and shareability.",
  0.6
);

export const brandAlignmentScorer = createCustomScorer(
  "brand-alignment",
  "Rate 0-1 how well this content aligns with brand voice and values. Consider consistency, authenticity, messaging clarity, and whether it reinforces or dilutes the brand.",
  0.7
);

export const platformFitScorer = createCustomScorer(
  "platform-fit",
  "Rate 0-1 how well this content fits the target platform's format and audience expectations. Consider length, tone, formatting conventions, and platform-specific best practices.",
  0.6
);

export const hookStrengthScorer = createCustomScorer(
  "hook-strength",
  "Rate 0-1 how strong the opening hook is — would it stop someone from scrolling? Consider curiosity gap, emotional punch, specificity, and pattern interruption.",
  0.5
);

/** Composite scorer combining all 4 social media scorers. */
export const socialMediaCompositeScorer = createCompositeScorer([
  { scorer: engagementPredictionScorer, weight: 0.3 },
  { scorer: brandAlignmentScorer, weight: 0.25 },
  { scorer: platformFitScorer, weight: 0.25 },
  { scorer: hookStrengthScorer, weight: 0.2 },
]);
