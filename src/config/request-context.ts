// ============================================
// Chapter 33: RequestContext & Dynamic Agents
// File: src/config/request-context.ts
// ============================================
//
// RequestContext passes runtime data to agents, tools, and workflows.
// This enables DYNAMIC behavior — the same agent can adapt per-request.
//
// KEY CONCEPTS:
// 1. RequestContext — Carries request-specific data through the pipeline
// 2. Dynamic Instructions — Agent instructions change based on context
// 3. Dynamic Model — Switch models per-request (A/B testing, user preference)
// 4. Dynamic Tools — Enable/disable tools based on user role or context
//
// PATTERNS ENABLED:
// - Per-user personalization (language, preferences)
// - A/B testing with different prompts
// - Multi-tenant model selection
// - Role-based tool access
// - External prompt management (swap prompts without redeploying)
//
// USAGE:
// ```typescript
// const agent = new Agent({
//   id: "dynamic-agent",
//   // Instructions as a function of context
//   instructions: ({ requestContext }) => {
//     const locale = requestContext.get("locale") ?? "en";
//     return `Respond in ${locale}. You are a social media consultant.`;
//   },
//   // Model as a function of context
//   model: ({ requestContext }) => {
//     return requestContext.get("tier") === "premium"
//       ? "ollama-cloud/cogito-2.1:671b"
//       : "ollama-cloud/gemma3";
//   },
// });
//
// // Pass context when calling
// const response = await agent.generate("Hello", {
//   requestContext: new RequestContext({
//     locale: "es",
//     tier: "premium",
//     userId: "user-123",
//     orgId: "org-abc",
//   }),
// });
// ```

import { z } from "zod";

/**
 * Request context schema for validation.
 * Use with agent's `requestContextSchema` for type-safe context.
 */
export const requestContextSchema = z.object({
  locale: z.string().optional().default("en"),
  tier: z.enum(["free", "pro", "enterprise"]).optional().default("free"),
  userId: z.string().optional(),
  orgId: z.string().optional(),
  brandId: z.string().optional(),
  userRole: z.enum(["viewer", "editor", "admin", "owner"]).optional(),
});

export type AppRequestContext = z.infer<typeof requestContextSchema>;

/**
 * Get model based on tier from request context.
 * Premium users get better models.
 */
export function getModelForTier(tier: string): string {
  const models: Record<string, string> = {
    free: "ollama-cloud/gemma3",
    pro: "ollama-cloud/cogito-2.1:671b",
    enterprise: "ollama-cloud/deepseek-v3",
  };
  return models[tier] ?? models.free!;
}

/**
 * Get instructions based on locale from request context.
 * Agents respond in the user's language.
 */
export function getInstructionsForLocale(
  baseInstructions: string,
  locale: string
): string {
  if (locale === "en") return baseInstructions;
  return `${baseInstructions}\n\nIMPORTANT: Respond in ${locale} language.`;
}
