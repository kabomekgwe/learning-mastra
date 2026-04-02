// ============================================
// Chapter 14: Provider Switching
// File: src/config/model-factory.ts
// ============================================
//
// Factory functions for creating agents with model configuration.
// Includes failover pattern — retry with a backup model on failure.
//
// KEY CONCEPTS:
// 1. Failover — if primary model fails, try a backup
// 2. Cost tracking — estimate token costs for cloud models
// 3. Dynamic model selection — choose model based on task complexity

import { Agent } from "@mastra/core/agent";
import { getModel } from "./models.js";

/**
 * Generate with failover — tries primary model, falls back to backup.
 *
 * @param agent — The agent to use
 * @param message — The user message
 * @param backupModel — Fallback model if primary fails
 * @returns The agent's response
 */
export async function generateWithFailover(
  agent: Agent,
  message: string,
  backupModel?: string
) {
  try {
    // Try the agent's configured model first
    return await agent.generate(message);
  } catch (error) {
    if (!backupModel) throw error;

    console.warn(
      `⚠️ Primary model failed, falling back to ${backupModel}`
    );

    // Retry with backup model via the model override option
    return await agent.generate(message, {
      model: backupModel,
    });
  }
}

/**
 * Estimate token cost for Ollama Cloud.
 *
 * Ollama Cloud pricing varies by model. These are approximate rates.
 * In production, use actual billing API data.
 */
export function estimateCost(
  inputTokens: number,
  outputTokens: number,
  model: string
): { inputCost: number; outputCost: number; totalCost: number } {
  // Approximate rates per 1M tokens (varies by model)
  const rates: Record<string, { input: number; output: number }> = {
    "cogito-2.1:671b": { input: 0.30, output: 0.60 },
    "deepseek-v3": { input: 0.20, output: 0.40 },
    "gemma3": { input: 0.05, output: 0.10 },
    "mistral-large": { input: 0.25, output: 0.50 },
  };

  const modelName = model.split("/").pop() ?? "";
  const rate = rates[modelName] ?? { input: 0.10, output: 0.20 };

  const inputCost = (inputTokens / 1_000_000) * rate.input;
  const outputCost = (outputTokens / 1_000_000) * rate.output;

  return {
    inputCost,
    outputCost,
    totalCost: inputCost + outputCost,
  };
}
