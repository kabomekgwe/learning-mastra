// ============================================
// Chapter 13: Guardrails - Making Agents Safe for Production
// File: src/mastra/guardrails/output-processors.ts
// ============================================
//
// Output processors filter and transform agent responses AFTER the LLM
// generates them. They protect against PII leakage, system prompt exposure,
// and inappropriate content.

/**
 * PII (Personally Identifiable Information) detector and redactor.
 *
 * Scans text for common PII patterns and replaces them with placeholders.
 * This prevents the agent from accidentally exposing sensitive data
 * that might have been in the training data or brand documents.
 */
export function redactPII(text: string): { text: string; redactions: string[] } {
  const redactions: string[] = [];

  let processed = text;

  // Email addresses
  processed = processed.replace(
    /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g,
    (match) => {
      redactions.push(`email: ${match}`);
      return "[EMAIL REDACTED]";
    }
  );

  // Phone numbers (various formats)
  processed = processed.replace(
    /(\+?1?\s?)?(\(?\d{3}\)?[\s.-]?)?\d{3}[\s.-]?\d{4}/g,
    (match) => {
      if (match.replace(/\D/g, "").length >= 10) {
        redactions.push(`phone: ${match}`);
        return "[PHONE REDACTED]";
      }
      return match;
    }
  );

  // Social Security Numbers
  processed = processed.replace(
    /\b\d{3}-?\d{2}-?\d{4}\b/g,
    (match) => {
      if (match.replace(/-/g, "").length === 9) {
        redactions.push(`ssn: ${match}`);
        return "[SSN REDACTED]";
      }
      return match;
    }
  );

  // Credit card numbers (basic pattern)
  processed = processed.replace(
    /\b(?:\d{4}[-\s]?){3}\d{4}\b/g,
    (match) => {
      redactions.push(`card: ${match}`);
      return "[CARD REDACTED]";
    }
  );

  return { text: processed, redactions };
}

/**
 * System prompt scrubber.
 *
 * Checks if the agent's response contains fragments of the system prompt.
 * This prevents system prompt leakage — a common attack vector where
 * users trick the agent into revealing its instructions.
 */
export function scrubSystemPrompt(
  text: string,
  systemPromptFragments: string[]
): { text: string; leaksDetected: boolean } {
  let processed = text;
  let leaksDetected = false;

  for (const fragment of systemPromptFragments) {
    if (fragment.length > 20 && processed.toLowerCase().includes(fragment.toLowerCase())) {
      leaksDetected = true;
      // Replace the leaked fragment with a generic message
      processed = processed.replace(
        new RegExp(fragment.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "gi"),
        "[Content filtered for security]"
      );
    }
  }

  return { text: processed, leaksDetected };
}

/**
 * Content moderation — checks for inappropriate content.
 * Returns a moderation result with categories and severity.
 */
export function moderateContent(text: string): {
  flagged: boolean;
  categories: string[];
  severity: "none" | "low" | "medium" | "high";
} {
  const categories: string[] = [];

  // Check for profanity (simplified — production would use a proper word list)
  const profanityPatterns = /\b(damn|hell|crap)\b/gi;
  if (profanityPatterns.test(text)) {
    categories.push("mild-profanity");
  }

  // Check for aggressive/violent language
  const aggressivePatterns = /\b(kill|destroy|attack|crush|annihilate)\b/gi;
  if (aggressivePatterns.test(text)) {
    categories.push("aggressive-language");
  }

  const severity =
    categories.length === 0
      ? "none"
      : categories.length === 1
        ? "low"
        : categories.length <= 3
          ? "medium"
          : "high";

  return {
    flagged: categories.length > 0,
    categories,
    severity,
  };
}
