// ============================================
// Chapter 83: Agent Integration Test Framework
// File: src/mastra/testing/integration-test.ts
// ============================================
//
// End-to-end integration tests for agents — run against actual
// LLM with test fixtures, assert on structured outputs.
//
// KEY CONCEPTS:
// 1. Test fixtures — predefined inputs with expected behaviors
// 2. Assertion helpers — check response properties
// 3. Test runner — execute and report results
// 4. Snapshot comparison — detect output drift across runs

import { Agent } from "@mastra/core/agent";

// ── Types ──────────────────────────────────────────────────

export interface TestFixture {
  name: string;
  input: string;
  agentId: string;
  assertions: TestAssertion[];
  timeout?: number;
}

export interface TestAssertion {
  type:
    | "contains"
    | "not_contains"
    | "min_length"
    | "max_length"
    | "matches_pattern"
    | "json_valid"
    | "sentiment";
  value: string | number;
}

export interface TestResult {
  fixture: string;
  agentId: string;
  passed: boolean;
  assertions: Array<{ type: string; passed: boolean; detail: string }>;
  response: string;
  durationMs: number;
  error?: string;
}

export interface TestSuiteResult {
  total: number;
  passed: number;
  failed: number;
  errors: number;
  results: TestResult[];
  durationMs: number;
}

// ── Assertion Checker ──────────────────────────────────────

/**
 * Check a single assertion against an agent response.
 */
export function checkAssertion(
  response: string,
  assertion: TestAssertion
): { passed: boolean; detail: string } {
  const lower = response.toLowerCase();

  switch (assertion.type) {
    case "contains": {
      const target = String(assertion.value).toLowerCase();
      const passed = lower.includes(target);
      return {
        passed,
        detail: passed
          ? `Found "${assertion.value}"`
          : `"${assertion.value}" not found`,
      };
    }

    case "not_contains": {
      const target = String(assertion.value).toLowerCase();
      const passed = !lower.includes(target);
      return {
        passed,
        detail: passed
          ? `"${assertion.value}" correctly absent`
          : `Found prohibited "${assertion.value}"`,
      };
    }

    case "min_length": {
      const min = Number(assertion.value);
      const passed = response.length >= min;
      return {
        passed,
        detail: `Length ${response.length} (min: ${min})`,
      };
    }

    case "max_length": {
      const max = Number(assertion.value);
      const passed = response.length <= max;
      return {
        passed,
        detail: `Length ${response.length} (max: ${max})`,
      };
    }

    case "matches_pattern": {
      const regex = new RegExp(String(assertion.value), "i");
      const passed = regex.test(response);
      return {
        passed,
        detail: passed
          ? `Pattern /${assertion.value}/i matched`
          : `Pattern /${assertion.value}/i did not match`,
      };
    }

    case "json_valid": {
      let passed = false;
      try {
        JSON.parse(response);
        passed = true;
      } catch {
        passed = false;
      }
      return {
        passed,
        detail: passed ? "Valid JSON" : "Invalid JSON",
      };
    }

    case "sentiment": {
      const target = String(assertion.value).toLowerCase();
      const positiveWords = [
        "great", "good", "love", "excellent", "happy", "wonderful",
        "fantastic", "amazing", "helpful", "glad", "thank",
      ];
      const negativeWords = [
        "bad", "terrible", "awful", "hate", "angry", "horrible",
        "worst", "disappointing", "frustrated", "annoying",
      ];

      const posCount = positiveWords.filter((w) => lower.includes(w)).length;
      const negCount = negativeWords.filter((w) => lower.includes(w)).length;

      let detectedSentiment: string;
      if (posCount > negCount) detectedSentiment = "positive";
      else if (negCount > posCount) detectedSentiment = "negative";
      else detectedSentiment = "neutral";

      const passed = detectedSentiment === target;
      return {
        passed,
        detail: `Expected ${target}, detected ${detectedSentiment} (pos:${posCount} neg:${negCount})`,
      };
    }

    default:
      return { passed: false, detail: `Unknown assertion type: ${assertion.type}` };
  }
}

// ── Test Runner ────────────────────────────────────────────

export class AgentTestRunner {
  private fixtures: TestFixture[] = [];

  addFixture(fixture: TestFixture): void {
    this.fixtures.push(fixture);
  }

  addFixtures(fixtures: TestFixture[]): void {
    this.fixtures.push(...fixtures);
  }

  /**
   * Run all fixtures against provided agents and return aggregated results.
   */
  async runAll(agents: Map<string, Agent>): Promise<TestSuiteResult> {
    const suiteStart = Date.now();
    const results: TestResult[] = [];
    let passed = 0;
    let failed = 0;
    let errors = 0;

    for (const fixture of this.fixtures) {
      const agent = agents.get(fixture.agentId);
      if (!agent) {
        results.push({
          fixture: fixture.name,
          agentId: fixture.agentId,
          passed: false,
          assertions: [],
          response: "",
          durationMs: 0,
          error: `Agent "${fixture.agentId}" not found`,
        });
        errors++;
        continue;
      }

      const start = Date.now();
      try {
        const response = await agent.generate(fixture.input);
        const text = response.text;
        const durationMs = Date.now() - start;

        const assertionResults = fixture.assertions.map((a) => ({
          type: a.type,
          ...checkAssertion(text, a),
        }));

        const allPassed = assertionResults.every((a) => a.passed);
        if (allPassed) passed++;
        else failed++;

        results.push({
          fixture: fixture.name,
          agentId: fixture.agentId,
          passed: allPassed,
          assertions: assertionResults,
          response: text,
          durationMs,
        });
      } catch (err) {
        errors++;
        results.push({
          fixture: fixture.name,
          agentId: fixture.agentId,
          passed: false,
          assertions: [],
          response: "",
          durationMs: Date.now() - start,
          error: err instanceof Error ? err.message : String(err),
        });
      }
    }

    return {
      total: this.fixtures.length,
      passed,
      failed,
      errors,
      results,
      durationMs: Date.now() - suiteStart,
    };
  }

  /**
   * Format test suite results into a readable report.
   */
  formatReport(results: TestSuiteResult): string {
    const lines: string[] = [
      "========================================",
      "  Agent Integration Test Report",
      "========================================",
      `  Total: ${results.total}  Passed: ${results.passed}  Failed: ${results.failed}  Errors: ${results.errors}`,
      `  Duration: ${results.durationMs}ms`,
      "========================================",
      "",
    ];

    for (const r of results.results) {
      const icon = r.error ? "ERR " : r.passed ? "PASS" : "FAIL";
      lines.push(`  [${icon}] ${r.fixture} (${r.agentId}) — ${r.durationMs}ms`);

      if (r.error) {
        lines.push(`    Error: ${r.error}`);
      }

      for (const a of r.assertions) {
        const aIcon = a.passed ? "  + " : "  - ";
        lines.push(`  ${aIcon}${a.type}: ${a.detail}`);
      }

      lines.push("");
    }

    lines.push("========================================");
    const status = results.failed === 0 && results.errors === 0 ? "ALL PASSED" : "FAILURES DETECTED";
    lines.push(`  ${status}`);
    lines.push("========================================");

    return lines.join("\n");
  }
}
