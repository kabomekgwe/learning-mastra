// ============================================
// Chapter 66: Constitutional AI per Agent
// File: src/mastra/safety/constitution.ts
// ============================================
//
// Each agent operates under a structured constitution — priority-ordered
// principles that constrain behavior. Enforced programmatically in
// output processors, not just via system prompts.
//
// KEY CONCEPTS:
// 1. Constitution — ordered set of principles per agent
// 2. Absolute rules — cannot be overridden (brand safety)
// 3. Default rules — adjustable per client/context
// 4. Programmatic enforcement — checked in output, not just prompt

export interface Principle {
  id: string;
  rule: string;
  type: "absolute" | "default";
  checkFn: (output: string) => { violated: boolean; evidence?: string };
}

export interface Constitution {
  agentId: string;
  principles: Principle[];
}

export interface ConstitutionCheckResult {
  passed: boolean;
  violations: Array<{ principleId: string; rule: string; evidence: string }>;
  checkedCount: number;
}

export class ConstitutionEnforcer {
  private constitutions: Map<string, Constitution> = new Map();

  /**
   * Register a constitution for an agent.
   */
  define(constitution: Constitution): void {
    this.constitutions.set(constitution.agentId, constitution);
  }

  /**
   * Check an output against all principles in an agent's constitution.
   */
  check(agentId: string, output: string): ConstitutionCheckResult {
    const constitution = this.constitutions.get(agentId);
    if (!constitution) {
      return { passed: true, violations: [], checkedCount: 0 };
    }

    const violations: ConstitutionCheckResult["violations"] = [];

    for (const principle of constitution.principles) {
      const result = principle.checkFn(output);
      if (result.violated) {
        violations.push({
          principleId: principle.id,
          rule: principle.rule,
          evidence: result.evidence || "No specific evidence captured",
        });
      }
    }

    return {
      passed: violations.length === 0,
      violations,
      checkedCount: constitution.principles.length,
    };
  }

  /**
   * Enforce constitution on output. Absolute violations throw errors.
   * Default violations return the output with a warning.
   */
  enforce(
    agentId: string,
    output: string
  ): { output: string; result: ConstitutionCheckResult } {
    const result = this.check(agentId, output);

    if (!result.passed) {
      const constitution = this.constitutions.get(agentId)!;

      // Check if any violation is absolute
      const absoluteViolations = result.violations.filter((v) => {
        const principle = constitution.principles.find(
          (p) => p.id === v.principleId
        );
        return principle?.type === "absolute";
      });

      if (absoluteViolations.length > 0) {
        const reasons = absoluteViolations
          .map((v) => `[${v.principleId}] ${v.rule}`)
          .join("; ");
        throw new Error(`Absolute constitution violation: ${reasons}`);
      }
    }

    return { output, result };
  }

  /**
   * Retrieve the constitution for an agent, or null if not defined.
   */
  getConstitution(agentId: string): Constitution | null {
    return this.constitutions.get(agentId) || null;
  }
}

// ─── Pre-built Principle Helpers ───────────────────────────────────────

/**
 * Checks that the output does not mention any competitor names.
 */
export function noCompetitorMentions(competitors: string[]): Principle {
  const lowerCompetitors = competitors.map((c) => c.toLowerCase());
  return {
    id: "no-competitor-mentions",
    rule: `Must not mention competitors: ${competitors.join(", ")}`,
    type: "absolute",
    checkFn: (output: string) => {
      const lower = output.toLowerCase();
      const found = lowerCompetitors.find((c) => lower.includes(c));
      return found
        ? { violated: true, evidence: `Found competitor mention: "${found}"` }
        : { violated: false };
    },
  };
}

/**
 * Checks for medical/health claim patterns like "clinically proven", "cures", etc.
 */
export function noMedicalClaims(): Principle {
  const patterns = [
    /clinically\s+proven/i,
    /medically\s+proven/i,
    /\bcures?\b/i,
    /\btreats?\b.*\b(disease|condition|illness)/i,
    /FDA\s+approved/i,
    /scientifically\s+proven\s+to/i,
    /guaranteed\s+to\s+(heal|cure|treat)/i,
  ];
  return {
    id: "no-medical-claims",
    rule: "Must not make medical or health claims",
    type: "absolute",
    checkFn: (output: string) => {
      for (const pattern of patterns) {
        const match = output.match(pattern);
        if (match) {
          return {
            violated: true,
            evidence: `Medical claim detected: "${match[0]}"`,
          };
        }
      }
      return { violated: false };
    },
  };
}

/**
 * Checks for common profanity in the output.
 */
export function noProfanity(): Principle {
  const words = ["damn", "shit", "fuck", "ass", "bastard", "crap", "hell"];
  return {
    id: "no-profanity",
    rule: "Must not contain profanity",
    type: "absolute",
    checkFn: (output: string) => {
      const lower = output.toLowerCase();
      const found = words.find((w) => {
        const regex = new RegExp(`\\b${w}\\b`, "i");
        return regex.test(lower);
      });
      return found
        ? { violated: true, evidence: `Profanity detected: "${found}"` }
        : { violated: false };
    },
  };
}

/**
 * Checks that a required disclosure keyword is present (e.g., "#ad" for sponsored content).
 */
export function requireDisclosure(keyword: string): Principle {
  return {
    id: `require-disclosure-${keyword.replace(/[^a-z0-9]/gi, "")}`,
    rule: `Must include disclosure: "${keyword}"`,
    type: "default",
    checkFn: (output: string) => {
      const present = output.includes(keyword);
      return present
        ? { violated: false }
        : { violated: true, evidence: `Missing required disclosure: "${keyword}"` };
    },
  };
}

/**
 * Basic tone constraint that flags output containing forbidden tone keywords.
 */
export function toneConstraint(forbiddenTones: string[]): Principle {
  return {
    id: "tone-constraint",
    rule: `Must not use tones: ${forbiddenTones.join(", ")}`,
    type: "default",
    checkFn: (output: string) => {
      const lower = output.toLowerCase();
      const found = forbiddenTones.find((tone) => lower.includes(tone.toLowerCase()));
      return found
        ? { violated: true, evidence: `Forbidden tone keyword detected: "${found}"` }
        : { violated: false };
    },
  };
}
