// ============================================
// Chapter 14: Provider Switching
// File: src/config/models.ts
// ============================================
//
// Model configuration with environment-based provider selection.
// This abstraction layer lets you switch between Ollama Cloud models
// (or other providers) via environment variables.
//
// KEY CONCEPTS:
// 1. Model routing — "provider/model-name" format
// 2. Environment-based selection — switch providers without code changes
// 3. Model tiers — different models for different tasks (fast vs quality)
// 4. Mastra's model router handles provider resolution automatically

/**
 * Model configuration — maps task types to model identifiers.
 *
 * Mastra's model routing format: "provider/model-name"
 *
 * Available Ollama Cloud models:
 * - cogito-2.1:671b — Strong general purpose
 * - deepseek-v3 — Excellent reasoning
 * - mistral-large — Good structured output
 * - gemma3 — Fast, efficient
 * - qwen3 — Multilingual
 */

// Default provider prefix
const PROVIDER = process.env.MODEL_PROVIDER ?? "ollama-cloud";

// Model tiers for different use cases
const MODEL_CONFIGS = {
  // High quality — for content generation, reviews, complex tasks
  quality: process.env.MODEL_QUALITY ?? "cogito-2.1:671b",

  // Fast — for simple tasks, classification, short responses
  fast: process.env.MODEL_FAST ?? "gemma3",

  // Reasoning — for analysis, planning, multi-step thinking
  reasoning: process.env.MODEL_REASONING ?? "deepseek-v3",

  // Structured — for JSON output, data extraction
  structured: process.env.MODEL_STRUCTURED ?? "mistral-large",
} as const;

export type ModelTier = keyof typeof MODEL_CONFIGS;

/**
 * Get the model string for a given tier.
 *
 * @param tier — "quality" | "fast" | "reasoning" | "structured"
 * @returns Model string in "provider/model-name" format
 *
 * Usage:
 * ```typescript
 * const agent = new Agent({
 *   model: getModel("quality"),  // → "ollama-cloud/cogito-2.1:671b"
 * });
 * ```
 */
export function getModel(tier: ModelTier = "quality"): string {
  return `${PROVIDER}/${MODEL_CONFIGS[tier]}`;
}

/**
 * Get the embedding model string.
 * Embeddings always use OpenAI (Ollama Cloud doesn't offer embedding models).
 */
export function getEmbeddingModel(): string {
  return process.env.EMBEDDING_MODEL ?? "text-embedding-3-small";
}

/**
 * Display current model configuration.
 */
export function logModelConfig(): void {
  console.log("📋 Model Configuration:");
  console.log(`   Provider:   ${PROVIDER}`);
  console.log(`   Quality:    ${getModel("quality")}`);
  console.log(`   Fast:       ${getModel("fast")}`);
  console.log(`   Reasoning:  ${getModel("reasoning")}`);
  console.log(`   Structured: ${getModel("structured")}`);
  console.log(`   Embedding:  ${getEmbeddingModel()}`);
}
