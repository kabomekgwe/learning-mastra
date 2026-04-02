// ============================================
// Chapter 45: Cost-Aware Model Routing
// File: src/config/cost-router.ts
// ============================================
//
// Routes queries to the most cost-effective model tier based on
// complexity analysis. Tracks token budgets to prevent overspend.
//
// KEY CONCEPTS:
// 1. Complexity scoring — heuristic analysis of query difficulty
// 2. Tier mapping — route simple queries to cheap models, complex to powerful
// 3. Token budgets — cap total spend across multiple calls
// 4. Cost-aware generation — automatic model selection + budget tracking

import { Agent } from "@mastra/core/agent";
import { getModel, type ModelTier } from "./models.js";
import { estimateCost } from "./model-factory.js";

// ─── Complexity keywords ───

const MULTI_STEP_INDICATORS = [
  "and then",
  "compare",
  "analyze",
  "comprehensive",
  "strategy",
  "multi",
  "versus",
  "evaluate",
];

const LONG_OUTPUT_INDICATORS = [
  "detailed",
  "step by step",
  "complete",
  "thorough",
];

/**
 * Analyze query complexity and recommend a model tier.
 *
 * Scoring heuristic:
 * - Base score from query length
 * - Bonus for multi-step indicators
 * - Bonus for expected long output
 * - Clamped to 1-10
 */
export function analyzeComplexity(query: string): {
  complexityScore: number;
  tier: ModelTier;
  reasoning: string;
} {
  const lower = query.toLowerCase();
  const reasons: string[] = [];

  // Base score from length
  let score: number;
  if (query.length < 20) {
    score = 2;
    reasons.push("short query");
  } else if (query.length < 80) {
    score = 5;
    reasons.push("medium-length query");
  } else if (query.length < 200) {
    score = 7;
    reasons.push("long query");
  } else {
    score = 9;
    reasons.push("very long query");
  }

  // Multi-step bonus
  for (const indicator of MULTI_STEP_INDICATORS) {
    if (lower.includes(indicator)) {
      score += 1;
      reasons.push(`multi-step: "${indicator}"`);
    }
  }

  // Long output bonus
  for (const indicator of LONG_OUTPUT_INDICATORS) {
    if (lower.includes(indicator)) {
      score += 1;
      reasons.push(`long output: "${indicator}"`);
    }
  }

  // Clamp to 1-10
  score = Math.max(1, Math.min(10, score));

  // Map score to tier
  let tier: ModelTier;
  if (score <= 3) {
    tier = "fast";
  } else if (score <= 6) {
    tier = "structured";
  } else if (score <= 8) {
    tier = "quality";
  } else {
    tier = "reasoning";
  }

  return {
    complexityScore: score,
    tier,
    reasoning: reasons.join(", "),
  };
}

/**
 * Select the best model for a query based on complexity analysis.
 */
export function selectModelForQuery(query: string): string {
  const { tier } = analyzeComplexity(query);
  return getModel(tier);
}

// ─── Token Budget ───

/**
 * Tracks cumulative token spend against a USD budget.
 */
export class TokenBudget {
  private spent = 0;
  private totalInput = 0;
  private totalOutput = 0;
  private calls = 0;

  constructor(private maxCostUsd: number) {}

  /** Record a generation's token usage and cost. */
  track(inputTokens: number, outputTokens: number, model: string): void {
    const { totalCost } = estimateCost(inputTokens, outputTokens, model);
    this.spent += totalCost;
    this.totalInput += inputTokens;
    this.totalOutput += outputTokens;
    this.calls += 1;
  }

  /** Remaining budget in USD. */
  get remaining(): number {
    return Math.max(0, this.maxCostUsd - this.spent);
  }

  /** Whether the budget is fully spent. */
  get exhausted(): boolean {
    return this.spent >= this.maxCostUsd;
  }

  /** Cumulative usage summary. */
  get summary(): {
    totalCost: number;
    totalInputTokens: number;
    totalOutputTokens: number;
    callCount: number;
  } {
    return {
      totalCost: this.spent,
      totalInputTokens: this.totalInput,
      totalOutputTokens: this.totalOutput,
      callCount: this.calls,
    };
  }
}

// ─── Cost-Aware Generation ───

/**
 * Generate a response with automatic model selection and budget tracking.
 *
 * If the budget is exhausted, forces the "fast" (cheapest) tier.
 * Otherwise, selects the tier based on query complexity.
 */
export async function costAwareGenerate(
  agent: Agent,
  message: string,
  budget: TokenBudget
): Promise<{
  text: string;
  model: string;
  tier: ModelTier;
  complexityScore: number;
  estimatedCost: number;
}> {
  let tier: ModelTier;
  let complexityScore: number;

  if (budget.exhausted) {
    tier = "fast";
    complexityScore = analyzeComplexity(message).complexityScore;
  } else {
    const analysis = analyzeComplexity(message);
    tier = analysis.tier;
    complexityScore = analysis.complexityScore;
  }

  const selectedModel = getModel(tier);
  const response = await agent.generate(message, { model: selectedModel });

  // Estimate tokens (~4 chars per token)
  const inputTokens = Math.ceil(message.length / 4);
  const outputTokens = Math.ceil(response.text.length / 4);

  budget.track(inputTokens, outputTokens, selectedModel);

  const { totalCost } = estimateCost(inputTokens, outputTokens, selectedModel);

  return {
    text: response.text,
    model: selectedModel,
    tier,
    complexityScore,
    estimatedCost: totalCost,
  };
}
