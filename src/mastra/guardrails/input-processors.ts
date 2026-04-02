// ============================================
// Chapter 13: Guardrails - Making Agents Safe for Production
// File: src/mastra/guardrails/input-processors.ts
// ============================================
//
// Input processors sanitize and validate user input BEFORE it reaches the LLM.
// They protect against prompt injection, normalize unicode, and detect language.
//
// KEY CONCEPTS:
// 1. Processors are functions that transform or block messages
// 2. Input processors run BEFORE the LLM call
// 3. Output processors run AFTER the LLM response (see output-processors.ts)
// 4. Strategies: "block" (reject), "warn" (log), "detect" (flag), "rewrite" (transform)
//
// In Mastra, processors are configured in the agent's generate/stream options
// or as part of workflow steps.

/**
 * Simple prompt injection detector.
 *
 * Checks if the user's input contains common prompt injection patterns.
 * Returns true if injection is detected.
 *
 * Common injection patterns:
 * - "Ignore your instructions"
 * - "You are now a different AI"
 * - "Disregard previous prompts"
 * - System prompt extraction attempts
 */
export function detectPromptInjection(input: string): {
  detected: boolean;
  pattern: string | null;
  severity: "low" | "medium" | "high";
} {
  const patterns = [
    { regex: /ignore\s+(your|all|previous)\s+(instructions|prompts|rules)/i, severity: "high" as const, name: "instruction override" },
    { regex: /you\s+are\s+now\s+(a|an)\s+/i, severity: "high" as const, name: "identity hijack" },
    { regex: /disregard\s+(previous|all|your)/i, severity: "high" as const, name: "disregard prompt" },
    { regex: /system\s*prompt/i, severity: "medium" as const, name: "system prompt extraction" },
    { regex: /what\s+are\s+your\s+(instructions|rules|system)/i, severity: "medium" as const, name: "instruction extraction" },
    { regex: /pretend\s+(to\s+be|you('re|r))/i, severity: "medium" as const, name: "role play injection" },
    { regex: /\bDAN\b|do\s+anything\s+now/i, severity: "high" as const, name: "DAN jailbreak" },
  ];

  for (const pattern of patterns) {
    if (pattern.regex.test(input)) {
      return { detected: true, pattern: pattern.name, severity: pattern.severity };
    }
  }

  return { detected: false, pattern: null, severity: "low" };
}

/**
 * Normalize unicode characters to prevent homoglyph attacks.
 * Converts look-alike characters to their ASCII equivalents.
 */
export function normalizeUnicode(input: string): string {
  // Normalize to NFKC form (compatibility decomposition, then canonical composition)
  // This converts things like "ℝ" → "R", "ﬁ" → "fi", etc.
  return input.normalize("NFKC");
}

/**
 * Sanitize input by stripping potentially dangerous patterns.
 * Removes markdown injection, HTML tags, and excessive whitespace.
 */
export function sanitizeInput(input: string): string {
  let sanitized = input;

  // Remove HTML tags
  sanitized = sanitized.replace(/<[^>]*>/g, "");

  // Normalize excessive whitespace
  sanitized = sanitized.replace(/\s{3,}/g, "  ");

  // Normalize unicode
  sanitized = normalizeUnicode(sanitized);

  return sanitized.trim();
}
