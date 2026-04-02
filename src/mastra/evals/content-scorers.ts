// ============================================
// Chapter 10: Evals - Measuring Agent Quality
// File: src/mastra/evals/content-scorers.ts
// ============================================
//
// Evaluation scorers measure agent output quality quantitatively.
// Mastra's eval system provides prebuilt scorers that use LLM-as-a-judge.
//
// KEY CONCEPTS:
// 1. Scorers evaluate agent output and return a score
// 2. LLM-graded scorers use another LLM to judge quality
// 3. Scorers are designed to be attached to agents for automatic evaluation
// 4. They can also be run standalone via scorer.run()
//
// AVAILABLE PREBUILT SCORERS:
// - createToxicityScorer — Checks for harmful content
// - createToneScorer — Checks if tone matches target
// - createAnswerRelevancyScorer — Checks if answer is on-topic
// - createCompletenessScorer — Checks if all points are covered
// - createKeywordCoverageScorer — Checks for required keywords
// - createBiasScorer — Checks for bias in content
// - createHallucinationScorer — Checks for factual errors
//
// NOTE: These scorers expect structured input/output matching Mastra's
// internal message format (ScorerRunInputForAgent/ScorerRunOutputForAgent).
// For standalone use with simple strings, we use type assertions.

import {
  createToxicityScorer,
  createToneScorer,
  createAnswerRelevancyScorer,
  createCompletenessScorer,
} from "@mastra/evals/scorers/prebuilt";

/**
 * Toxicity Scorer — checks for harmful content.
 * Score 0 = no toxicity (good), 1 = highly toxic (bad).
 */
export const toxicityScorer = createToxicityScorer({
  model: "ollama-cloud/cogito-2.1:671b",
});

/**
 * Tone Scorer — checks if tone matches the target.
 * Score 0-1 where 1 = perfect tone match.
 */
export const toneScorer = createToneScorer({});

/**
 * Answer Relevancy Scorer — checks if content addresses the prompt.
 * Score 0-1 where 1 = perfectly relevant.
 */
export const relevancyScorer = createAnswerRelevancyScorer({
  model: "ollama-cloud/cogito-2.1:671b",
});

/**
 * Completeness Scorer — checks if all aspects are covered.
 * Score 0-1 where 1 = fully complete.
 */
export const completenessScorer = createCompletenessScorer();
