// ============================================
// Chapter 55: Agent Contracts & Behavioral Testing
// File: src/mastra/testing/contract-runner.ts
// ============================================
//
// Orchestrates running multiple agent contracts and generates
// a formatted test report.

import { Agent } from "@mastra/core/agent";
import {
  type AgentContract,
  type ContractTestResult,
  type TestCase,
  runContract,
} from "./agent-contract.js";

/**
 * Runs behavioral contracts across multiple agents and generates reports.
 */
export class ContractRunner {
  private contracts: AgentContract[] = [];

  addContract(contract: AgentContract): void {
    this.contracts.push(contract);
  }

  /**
   * Run all registered contracts against their respective agents.
   *
   * @param agents - Map of agentId to Agent instance
   * @param testCases - Map of agentId to test cases for that agent
   */
  async runAll(
    agents: Map<string, Agent>,
    testCases: Map<string, TestCase[]>
  ): Promise<Map<string, ContractTestResult[]>> {
    const allResults = new Map<string, ContractTestResult[]>();

    for (const contract of this.contracts) {
      const agent = agents.get(contract.agentId);
      if (!agent) {
        console.warn(`   Agent "${contract.agentId}" not found — skipping`);
        continue;
      }

      const cases = testCases.get(contract.agentId) ?? [];
      if (cases.length === 0) {
        console.warn(
          `   No test cases for "${contract.agentId}" — skipping`
        );
        continue;
      }

      const results = await runContract(agent, contract, cases);
      allResults.set(contract.agentId, results);
    }

    return allResults;
  }

  /**
   * Generate a formatted text report from contract test results.
   */
  generateReport(results: Map<string, ContractTestResult[]>): string {
    const lines: string[] = [
      "========================================",
      "  Agent Contract Test Report",
      "========================================",
      "",
    ];

    let totalTests = 0;
    let totalPassed = 0;

    for (const [agentId, testResults] of results.entries()) {
      const contract = this.contracts.find((c) => c.agentId === agentId);
      const agentName = contract?.agentName ?? agentId;

      const passed = testResults.filter((r) => r.allPassed).length;
      const total = testResults.length;
      totalTests += total;
      totalPassed += passed;

      const icon = passed === total ? "PASS" : "FAIL";
      lines.push(`[${icon}] ${agentName} (${agentId}): ${passed}/${total} tests passed`);
      lines.push("----------------------------------------");

      for (const result of testResults) {
        const caseIcon = result.allPassed ? "  PASS" : "  FAIL";
        lines.push(`${caseIcon} "${result.testCase.description}"`);

        for (const ar of result.assertions) {
          const aIcon = ar.passed ? "    + " : "    - ";
          const desc = ar.assertion.description ?? ar.assertion.type;
          lines.push(`${aIcon}${desc}: ${ar.evidence}`);
        }

        lines.push("");
      }
    }

    lines.push("========================================");
    lines.push(`  Summary: ${totalPassed}/${totalTests} tests passed`);
    lines.push("========================================");

    return lines.join("\n");
  }
}
