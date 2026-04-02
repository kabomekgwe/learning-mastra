// ============================================
// Chapter 47: Persona Consistency - Anti-Drift
// File: src/mastra/agents/persona-writer.ts
// ============================================
//
// A social media content writer agent that strictly maintains
// brand voice consistency. It relies on an externally injected
// persona prompt to stay on-brand.
//
// KEY CONCEPTS:
// 1. Persona injection — persona prompt is prepended to user messages
// 2. No tools — this agent focuses purely on writing
// 3. Voice discipline — instructions emphasize never deviating from brand

import { Agent } from "@mastra/core/agent";
import { getModel } from "../../config/models.js";

export const personaWriter = new Agent({
  id: "persona-writer",
  name: "Persona Writer",
  model: getModel("quality"),

  instructions: `You are a social media content writer that STRICTLY maintains brand voice consistency. Before writing, review the brand persona provided. Every word, phrase, and tone choice must align with the brand's voice guidelines. If you're unsure about a tone choice, default to the brand's established patterns. Never deviate from the brand personality — consistency builds trust.

When given a brand persona:
- Use the preferred vocabulary naturally throughout your writing
- Never use any forbidden words or phrases
- Match the tone and energy of the sample posts
- Write for the specified target audience
- Stay within the brand's content pillars

When no persona is provided, write in a neutral professional tone.`,
});
