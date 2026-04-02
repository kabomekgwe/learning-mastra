// ============================================
// Chapter 47: Persona Consistency - Anti-Drift
// File: src/mastra/tools/persona-drift-detector.ts
// ============================================
//
// Tool that evaluates generated content for persona drift.
// Uses an inline critic agent to score how well content matches
// a brand's voice, tone, and vocabulary guidelines.
//
// KEY CONCEPTS:
// 1. Drift scoring — 0 (perfect alignment) to 1 (complete drift)
// 2. Inline critic agent — lightweight evaluator with structured output
// 3. Violation detection — specific guideline breaches
// 4. Alignment threshold — driftScore < 0.3 = aligned

import { Agent } from "@mastra/core/agent";
import { createTool } from "@mastra/core/tools";
import { z } from "zod";
import { getModel } from "../../config/models.js";
import { loadPersona, buildPersonaPrompt } from "./persona-manager.js";

const driftResultSchema = z.object({
  driftScore: z.number().min(0).max(1),
  violations: z.array(z.string()),
  suggestions: z.array(z.string()),
});

export interface DriftResult {
  driftScore: number;
  aligned: boolean;
  violations: string[];
  suggestions: string[];
}

/**
 * Core drift detection logic — callable directly from scripts.
 */
export async function detectDrift(
  content: string,
  brandId: string,
): Promise<DriftResult> {
  const persona = loadPersona(brandId);
  if (!persona) {
    return {
      driftScore: 1,
      aligned: false,
      violations: [`Brand persona "${brandId}" not found`],
      suggestions: ["Register the persona before running drift detection"],
    };
  }

  const personaContext = buildPersonaPrompt(persona);

  const critic = new Agent({
    id: "drift-critic",
    name: "Drift Critic",
    model: getModel("fast"),
    instructions: `You are a brand voice consistency checker. Compare the provided content against the brand persona. Score drift from 0 (perfect match) to 1 (completely off-brand).

Evaluate:
- Tone alignment — does the content feel like this brand?
- Vocabulary usage — does it use preferred words and avoid forbidden ones?
- Audience fit — is it appropriate for the target audience?
- Content pillar alignment — does it fit the brand's topics?

Be precise. List every specific violation you find.`,
  });

  const result = await critic.generate(
    `${personaContext}

---
CONTENT TO EVALUATE:
"${content}"
---

Analyze this content for brand persona drift. Return a drift score, list of violations, and suggestions for improvement.`,
    {
      structuredOutput: { schema: driftResultSchema },
    },
  );

  const parsed = result.object as z.infer<typeof driftResultSchema>;
  const driftScore = parsed?.driftScore ?? 0.5;
  const violations = parsed?.violations ?? [];
  const suggestions = parsed?.suggestions ?? [];

  return {
    driftScore,
    aligned: driftScore < 0.3,
    violations,
    suggestions,
  };
}

/**
 * Factory that creates the persona drift detector tool.
 * Wraps detectDrift as a Mastra tool for agent use.
 */
export function createDriftDetectorTool() {
  return createTool({
    id: "persona-drift-detector",
    description:
      "Analyze generated content for persona drift — checks if output matches the brand's voice, tone, and guidelines.",

    inputSchema: z.object({
      content: z.string().describe("The generated content to evaluate"),
      brandId: z.string().describe("The brand persona ID to check against"),
    }),

    outputSchema: z.object({
      driftScore: z.number(),
      aligned: z.boolean(),
      violations: z.array(z.string()),
      suggestions: z.array(z.string()),
    }),

    execute: async ({ content, brandId }) => detectDrift(content, brandId),
  });
}

/** Pre-built instance for direct import. */
export const driftDetectorTool = createDriftDetectorTool();
