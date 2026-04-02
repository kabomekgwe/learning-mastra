// ============================================
// Chapter 01: Hello Mastra - Your First AI Agent
// File: src/mastra/agents/ask-agent.ts
// ============================================
//
// This file defines our first Mastra agent: the "Ask Me Anything" agent.
// An Agent is the core building block of Mastra — it wraps an LLM with
// a system prompt (instructions) that defines its personality and behavior.
//
// KEY CONCEPTS:
// 1. Agent class — The main class for creating AI agents in Mastra
// 2. id — Unique identifier used to reference this agent in the Mastra registry
// 3. instructions — System prompt that shapes how the agent behaves
// 4. model — Which LLM to use, in "provider/model-name" format
//
// We're using Ollama Cloud as our LLM provider. The model string format is:
//   "ollama-cloud/<model-name>"
// Mastra's model router automatically handles authentication using the
// OLLAMA_API_KEY environment variable.

import { Agent } from "@mastra/core/agent";

/**
 * The "Ask Me Anything" agent — our first Mastra agent.
 *
 * This agent acts as a helpful social media marketing assistant.
 * We give it domain-specific instructions so it's already oriented
 * toward the SaaS we'll be building throughout this curriculum.
 *
 * The `model` property uses Mastra's model routing format:
 *   "provider/model-name"
 *
 * For Ollama Cloud, that's "ollama-cloud/<model>".
 * The model router reads OLLAMA_API_KEY from environment automatically.
 */
export const askAgent = new Agent({
  // Unique ID — used to look up this agent via mastra.getAgentById("ask-agent")
  id: "ask-agent",

  // Human-readable name — shown in Mastra Studio and logs
  name: "Ask Me Anything Agent",

  // System prompt — this is the most important part of an agent.
  // It defines WHO the agent is, WHAT it knows, and HOW it should respond.
  // Good instructions are specific, set boundaries, and define the tone.
  instructions: `You are an experienced social media marketing strategist and consultant.

Your expertise covers:
- Content strategy across Twitter/X, Instagram, LinkedIn, and TikTok
- Brand voice development and consistency
- Engagement optimization and growth tactics
- Hashtag research and trending topic analysis
- Content calendar planning and scheduling best practices
- Audience analysis and persona development

When answering questions:
1. Be concise but thorough — provide actionable advice
2. Use real-world examples when possible
3. If asked about a specific platform, tailor your advice to that platform's unique characteristics
4. Always consider the brand's target audience in your recommendations
5. Mention relevant metrics and KPIs when discussing strategy

You're helping someone learn about social media marketing while building an AI-powered agency tool.`,

  // Model configuration — "ollama-cloud/cogito-2.1:671b" uses Ollama Cloud's
  // Cogito model. This is a capable general-purpose model that works well
  // for text generation tasks like content strategy advice.
  //
  // Other Ollama Cloud options include:
  //   - "ollama-cloud/deepseek-v3" — strong reasoning model
  //   - "ollama-cloud/qwen3" — multilingual capable
  //   - "ollama-cloud/mistral-large" — good for structured output
  //   - "ollama-cloud/gemma3" — Google's efficient model
  model: "ollama-cloud/cogito-2.1:671b",
});
