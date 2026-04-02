# Chapter 32: Input/Output Processors — Mastra's Built-in Pipeline

Mastra-native processors that run automatically in the agent pipeline. Unlike manual guardrails (Ch13), these plug directly into the execution lifecycle: processInput → processInputStep → LLM → processOutputStream → processOutputStep → processOutputResult.

Built-in: UnicodeNormalizer, PromptInjectionDetector, PIIDetector, ModerationProcessor, SystemPromptScrubber, LanguageDetector, TokenLimiter. Order matters: normalize first, security next, content modification last.
