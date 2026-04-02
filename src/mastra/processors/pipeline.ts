// ============================================
// Chapter 32: Input/Output Processors — Mastra's Built-in Pipeline
// File: src/mastra/processors/pipeline.ts
// ============================================
//
// Mastra's processor system provides middleware for agent I/O.
// Unlike our manual guardrails (Ch13), these are Mastra-native
// processors that plug into the agent's execution pipeline.
//
// PROCESSOR LIFECYCLE:
// 1. processInput — Once at the start of each request
// 2. processInputStep — Before each LLM call (multi-step agents)
// 3. processOutputStream — On each stream chunk
// 4. processOutputStep — After each LLM step completes
// 5. processOutputResult — After streaming/generation finishes
//
// BUILT-IN PROCESSORS:
// - UnicodeNormalizer — Text normalization, control char removal
// - PromptInjectionDetector — LLM-based injection detection
// - PIIDetector — PII detection and redaction
// - ModerationProcessor — Content moderation across categories
// - SystemPromptScrubber — Prevents system prompt leakage
// - LanguageDetector — Language detection and translation
// - TokenLimiter — Context window management
// - BatchPartsProcessor — Stream optimization
//
// Processors are configured per-agent or per-request via options.
//
// Example with Mastra's built-in processors:
// ```typescript
// import { PromptInjectionDetector } from "@mastra/core/processors";
//
// const agent = new Agent({
//   id: "safe-agent",
//   model: "ollama-cloud/cogito-2.1:671b",
//   instructions: "...",
//   inputProcessors: [
//     new PromptInjectionDetector({
//       model: "ollama-cloud/gemma3",   // Fast model for classification
//       strategy: "block",              // Block detected injections
//     }),
//   ],
//   outputProcessors: [
//     new SystemPromptScrubber(),
//     new PIIDetector({ strategy: "redact" }),
//   ],
// });
// ```
//
// KEY DIFFERENCE from Ch13 guardrails:
// Ch13 = manual function calls wrapping generate()
// Ch32 = Mastra-native processors plugged into the agent pipeline
//
// Processors run AUTOMATICALLY — no manual wrapping needed.

/**
 * Processor configuration examples for different security levels.
 *
 * These demonstrate the pattern — actual imports require @mastra/core/processors
 * which provides the built-in processor classes.
 */

// Minimal security (development)
export const devProcessors = {
  input: [
    // Just unicode normalization in dev
    // new UnicodeNormalizer(),
  ],
  output: [],
};

// Standard security (staging)
export const stagingProcessors = {
  input: [
    // new UnicodeNormalizer(),
    // new PromptInjectionDetector({ model: "ollama-cloud/gemma3", strategy: "warn" }),
  ],
  output: [
    // new SystemPromptScrubber(),
  ],
};

// Maximum security (production)
export const productionProcessors = {
  input: [
    // new UnicodeNormalizer(),
    // new PromptInjectionDetector({ model: "ollama-cloud/gemma3", strategy: "block" }),
    // new PIIDetector({ strategy: "redact" }),
    // new ModerationProcessor({ model: "ollama-cloud/gemma3" }),
  ],
  output: [
    // new SystemPromptScrubber(),
    // new PIIDetector({ strategy: "redact" }),
    // new TokenLimiter({ maxTokens: 4000 }),
  ],
};

// Best practice ordering:
// Input: normalize → security → content modification
// Output: scrub → redact → limit tokens (TokenLimiter last)
