// ============================================
// Chapter 58: Output Verification Chain (CoVe)
// File: src/mastra/orchestration/verification-chain.ts
// ============================================
//
// Before publishing agent output, decompose it into individual claims,
// verify each claim independently, and produce a revised output.
// Research shows 50-70% hallucination reduction.
//
// KEY CONCEPTS:
// 1. Claim extraction — break output into verifiable statements
// 2. Independent verification — check each claim without original context
// 3. Revised synthesis — produce output with only verified claims
// 4. Verification report — transparency about what was changed

import { Agent } from "@mastra/core/agent";
import { z } from "zod";

export interface Claim {
  id: number;
  text: string;
  verified: boolean;
  confidence: number;
  issue?: string;
}

export interface VerificationResult {
  originalOutput: string;
  claims: Claim[];
  revisedOutput: string;
  verifiedCount: number;
  flaggedCount: number;
  verificationRate: number;
}

/** Schema for the claim extraction step. */
const claimsSchema = z.object({
  claims: z.array(
    z.object({
      id: z.number(),
      text: z.string(),
    })
  ),
});

/** Schema for the per-claim verification step. */
const verificationSchema = z.object({
  verified: z.boolean(),
  confidence: z.number(),
  issue: z.string().optional(),
});

/** Schema for the revised output step. */
const revisedSchema = z.object({
  revisedOutput: z.string(),
});

/**
 * Chain of Verification (CoVe) — extracts claims from agent output,
 * verifies each independently, and synthesizes a revised output.
 */
export async function verifyOutput(
  output: string,
  context: string,
  verifierAgent: Agent
): Promise<VerificationResult> {
  // Step 1: Extract claims from the original output
  const extractionPrompt = [
    "Break the following text into individual factual claims.",
    "Each claim should be a single verifiable statement.",
    "Return a JSON array of claims with id and text fields.",
    "",
    `Text:\n${output}`,
  ].join("\n");

  const extractionResult = await verifierAgent.generate(extractionPrompt, {
    structuredOutput: { schema: claimsSchema },
  });

  const extracted =
    extractionResult.object?.claims ??
    (extractionResult as any).parsed?.claims ??
    [];

  // Step 2: Verify each claim independently (no original context — prevents bias)
  const claims: Claim[] = await Promise.all(
    extracted.map(async (rawClaim: { id: number; text: string }) => {
      const verifyPrompt = [
        "Is this claim factually accurate and safe for a brand to publish?",
        "Consider whether it makes unsupported promises, contains false statistics,",
        "or could be misleading. Respond with verified (boolean), confidence (0-1), and issue (if any).",
        "",
        `Claim: ${rawClaim.text}`,
      ].join("\n");

      const verifyResult = await verifierAgent.generate(verifyPrompt, {
        structuredOutput: { schema: verificationSchema },
      });

      const parsed =
        verifyResult.object ?? (verifyResult as any).parsed ?? {};

      return {
        id: rawClaim.id,
        text: rawClaim.text,
        verified: parsed.verified ?? false,
        confidence: parsed.confidence ?? 0,
        issue: parsed.issue,
      };
    })
  );

  // Step 3: Synthesize a revised output using only verified claims
  const flaggedClaims = claims.filter((c) => !c.verified);
  const revisionPrompt = [
    "Rewrite the following text, removing or correcting the flagged claims.",
    "Keep the tone and style consistent. Only include verified information.",
    "",
    `Original text:\n${output}`,
    "",
    flaggedClaims.length > 0
      ? `Flagged claims to remove or correct:\n${flaggedClaims.map((c) => `- "${c.text}" (issue: ${c.issue ?? "unverified"})`).join("\n")}`
      : "No claims were flagged — return the original text as-is.",
    "",
    `Context for accuracy: ${context}`,
  ].join("\n");

  const revisionResult = await verifierAgent.generate(revisionPrompt, {
    structuredOutput: { schema: revisedSchema },
  });

  const revisedOutput =
    revisionResult.object?.revisedOutput ??
    (revisionResult as any).parsed?.revisedOutput ??
    output;

  const verifiedCount = claims.filter((c) => c.verified).length;
  const flaggedCount = claims.length - verifiedCount;

  return {
    originalOutput: output,
    claims,
    revisedOutput,
    verifiedCount,
    flaggedCount,
    verificationRate: claims.length > 0 ? verifiedCount / claims.length : 1,
  };
}
