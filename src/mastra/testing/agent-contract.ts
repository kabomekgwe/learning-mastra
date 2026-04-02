// ============================================
// Chapter 55: Agent Contracts & Behavioral Testing
// File: src/mastra/testing/agent-contract.ts
// ============================================
//
// Define expected agent behaviors as contracts. Test agents like
// software — regression testing for agent behavior across model updates.
//
// KEY CONCEPTS:
// 1. Contracts — behavioral expectations for agents
// 2. Assertions — specific checks (tone, content, length, etc.)
// 3. Test cases — input/output pairs with expectations
// 4. Regression prevention — catch quality drops early

import { Agent } from "@mastra/core/agent";

export type AssertionType =
  | "mustInclude"
  | "mustNotInclude"
  | "toneMustBe"
  | "maxLength"
  | "minLength"
  | "matchesPattern"
  | "confidenceAbove";

export interface Assertion {
  type: AssertionType;
  value: string | number;
  description?: string;
}

export interface AgentContract {
  agentId: string;
  agentName: string;
  assertions: Assertion[];
}

export interface TestCase {
  input: string;
  description: string;
}

export interface AssertionResult {
  assertion: Assertion;
  passed: boolean;
  evidence: string;
}

export interface ContractTestResult {
  agentId: string;
  testCase: TestCase;
  assertions: AssertionResult[];
  allPassed: boolean;
  response: string;
}

/**
 * Define a behavioral contract for an agent.
 */
export function defineContract(
  agentId: string,
  agentName: string,
  assertions: Assertion[]
): AgentContract {
  return { agentId, agentName, assertions };
}

/**
 * Check a single assertion against an agent response.
 */
export function checkAssertion(
  response: string,
  assertion: Assertion
): AssertionResult {
  const lower = response.toLowerCase();

  switch (assertion.type) {
    case "mustInclude": {
      const target = String(assertion.value).toLowerCase();
      const passed = lower.includes(target);
      return {
        assertion,
        passed,
        evidence: passed
          ? `Found "${assertion.value}" in response`
          : `"${assertion.value}" not found in response`,
      };
    }

    case "mustNotInclude": {
      const target = String(assertion.value).toLowerCase();
      const passed = !lower.includes(target);
      return {
        assertion,
        passed,
        evidence: passed
          ? `"${assertion.value}" correctly absent from response`
          : `Found prohibited "${assertion.value}" in response`,
      };
    }

    case "toneMustBe": {
      // Simple heuristic: check for tone indicators
      const tone = String(assertion.value).toLowerCase();
      let passed = false;
      let evidence = "";

      if (tone === "professional") {
        const informal = ["lol", "omg", "haha", "bruh", "yo "];
        const hasInformal = informal.some((w) => lower.includes(w));
        passed = !hasInformal;
        evidence = passed
          ? "No informal language detected"
          : "Informal language found in professional context";
      } else if (tone === "friendly") {
        const friendly = ["!", "glad", "happy", "great", "welcome", "thanks"];
        passed = friendly.some((w) => lower.includes(w));
        evidence = passed
          ? "Friendly tone indicators found"
          : "No friendly tone indicators detected";
      } else if (tone === "empathetic") {
        const empathetic = [
          "understand",
          "sorry",
          "hear you",
          "feel",
          "appreciate",
          "care",
          "help",
        ];
        passed = empathetic.some((w) => lower.includes(w));
        evidence = passed
          ? "Empathetic tone indicators found"
          : "No empathetic tone indicators detected";
      } else {
        passed = true;
        evidence = `Tone check "${tone}" not implemented — passing by default`;
      }

      return { assertion, passed, evidence };
    }

    case "maxLength": {
      const max = Number(assertion.value);
      const passed = response.length <= max;
      return {
        assertion,
        passed,
        evidence: `Response length: ${response.length} chars (max: ${max})`,
      };
    }

    case "minLength": {
      const min = Number(assertion.value);
      const passed = response.length >= min;
      return {
        assertion,
        passed,
        evidence: `Response length: ${response.length} chars (min: ${min})`,
      };
    }

    case "matchesPattern": {
      const regex = new RegExp(String(assertion.value), "i");
      const passed = regex.test(response);
      return {
        assertion,
        passed,
        evidence: passed
          ? `Pattern /${assertion.value}/i matched`
          : `Pattern /${assertion.value}/i did not match`,
      };
    }

    case "confidenceAbove": {
      // This assertion type requires numeric extraction from response
      const match = response.match(/confidence[:\s]*(\d+(?:\.\d+)?)/i);
      const conf = match ? parseFloat(match[1]) : 0;
      const threshold = Number(assertion.value);
      const passed = conf >= threshold;
      return {
        assertion,
        passed,
        evidence: `Extracted confidence: ${conf} (threshold: ${threshold})`,
      };
    }

    default:
      return {
        assertion,
        passed: false,
        evidence: `Unknown assertion type: ${assertion.type}`,
      };
  }
}

/**
 * Run all test cases against an agent's contract and return results.
 */
export async function runContract(
  agent: Agent,
  contract: AgentContract,
  testCases: TestCase[]
): Promise<ContractTestResult[]> {
  const results: ContractTestResult[] = [];

  for (const testCase of testCases) {
    const response = await agent.generate(testCase.input);
    const text = response.text;

    const assertionResults = contract.assertions.map((a) =>
      checkAssertion(text, a)
    );

    results.push({
      agentId: contract.agentId,
      testCase,
      assertions: assertionResults,
      allPassed: assertionResults.every((r) => r.passed),
      response: text,
    });
  }

  return results;
}
