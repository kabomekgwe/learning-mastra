// ============================================
// Chapter 84: Error Taxonomy & Recovery
// File: src/mastra/testing/error-taxonomy.ts
// ============================================
//
// Classify agent failures into actionable categories.
// Each category has a defined recovery strategy.
//
// KEY CONCEPTS:
// 1. Error categories — model, tool, context, validation, safety
// 2. Severity levels — critical, warning, info
// 3. Recovery strategies — retry, fallback, escalate, abort
// 4. Error tracking — aggregate patterns for systemic issues

// ── Types ──────────────────────────────────────────────────

export type ErrorCategory =
  | "model_failure"
  | "tool_failure"
  | "context_overflow"
  | "validation_error"
  | "safety_violation"
  | "timeout"
  | "rate_limit"
  | "output_malformed";

export type Severity = "critical" | "warning" | "info";

export type RecoveryStrategy =
  | "retry"
  | "fallback_model"
  | "fallback_response"
  | "escalate_human"
  | "abort"
  | "skip";

export interface ClassifiedError {
  id: string;
  category: ErrorCategory;
  severity: Severity;
  message: string;
  recoveryStrategy: RecoveryStrategy;
  originalError: string;
  agentId?: string;
  timestamp: number;
}

export interface RecoveryResult {
  error: ClassifiedError;
  recovered: boolean;
  strategy: RecoveryStrategy;
  result?: string;
}

// ── Classification Rules ───────────────────────────────────

interface ClassificationRule {
  patterns: RegExp[];
  category: ErrorCategory;
  severity: Severity;
  strategy: RecoveryStrategy;
}

const CLASSIFICATION_RULES: ClassificationRule[] = [
  {
    patterns: [/rate.?limit/i, /429/],
    category: "rate_limit",
    severity: "warning",
    strategy: "retry",
  },
  {
    patterns: [/timeout/i, /ETIMEDOUT/i],
    category: "timeout",
    severity: "warning",
    strategy: "retry",
  },
  {
    patterns: [/context.?length/i, /token.?limit/i],
    category: "context_overflow",
    severity: "warning",
    strategy: "fallback_model",
  },
  {
    patterns: [/safety/i, /content.?filter/i, /blocked/i],
    category: "safety_violation",
    severity: "critical",
    strategy: "escalate_human",
  },
  {
    patterns: [/JSON/i, /parse/i, /schema/i],
    category: "output_malformed",
    severity: "warning",
    strategy: "retry",
  },
  {
    patterns: [/ECONNREFUSED/i, /503/, /500/],
    category: "model_failure",
    severity: "critical",
    strategy: "fallback_model",
  },
  {
    patterns: [/tool/i, /function/i],
    category: "tool_failure",
    severity: "warning",
    strategy: "skip",
  },
];

// ── Error Taxonomist ───────────────────────────────────────

let errorIdCounter = 0;

export class ErrorTaxonomist {
  private errors: ClassifiedError[] = [];
  private recoveryHandlers = new Map<
    RecoveryStrategy,
    (error: ClassifiedError) => Promise<string | null>
  >();

  /**
   * Classify an error into a category with severity and recovery strategy.
   */
  classify(error: Error | string, agentId?: string): ClassifiedError {
    const message = error instanceof Error ? error.message : error;

    for (const rule of CLASSIFICATION_RULES) {
      if (rule.patterns.some((p) => p.test(message))) {
        const classified: ClassifiedError = {
          id: `err-${++errorIdCounter}`,
          category: rule.category,
          severity: rule.severity,
          message: `[${rule.category}] ${message}`,
          recoveryStrategy: rule.strategy,
          originalError: message,
          agentId,
          timestamp: Date.now(),
        };
        this.errors.push(classified);
        return classified;
      }
    }

    // Default classification
    const classified: ClassifiedError = {
      id: `err-${++errorIdCounter}`,
      category: "validation_error",
      severity: "info",
      message: `[validation_error] ${message}`,
      recoveryStrategy: "fallback_response",
      originalError: message,
      agentId,
      timestamp: Date.now(),
    };
    this.errors.push(classified);
    return classified;
  }

  /**
   * Register a recovery handler for a given strategy.
   */
  registerRecovery(
    strategy: RecoveryStrategy,
    handler: (error: ClassifiedError) => Promise<string | null>
  ): void {
    this.recoveryHandlers.set(strategy, handler);
  }

  /**
   * Attempt to recover from a classified error using registered handlers.
   */
  async recover(error: ClassifiedError): Promise<RecoveryResult> {
    const handler = this.recoveryHandlers.get(error.recoveryStrategy);

    if (!handler) {
      return {
        error,
        recovered: false,
        strategy: error.recoveryStrategy,
      };
    }

    const result = await handler(error);
    return {
      error,
      recovered: result !== null,
      strategy: error.recoveryStrategy,
      result: result ?? undefined,
    };
  }

  /**
   * Get all tracked errors, optionally filtered.
   */
  getErrors(filter?: {
    category?: ErrorCategory;
    severity?: Severity;
  }): ClassifiedError[] {
    if (!filter) return [...this.errors];

    return this.errors.filter((e) => {
      if (filter.category && e.category !== filter.category) return false;
      if (filter.severity && e.severity !== filter.severity) return false;
      return true;
    });
  }

  /**
   * Get a count of errors per category.
   */
  getSummary(): Record<ErrorCategory, number> {
    const summary: Record<string, number> = {};
    for (const e of this.errors) {
      summary[e.category] = (summary[e.category] ?? 0) + 1;
    }
    return summary as Record<ErrorCategory, number>;
  }
}
