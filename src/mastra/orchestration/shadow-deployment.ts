// ============================================
// Chapter 99: Shadow Deployment
// File: src/mastra/orchestration/shadow-deployment.ts
// ============================================
//
// Run a new agent version alongside production — processing
// the same requests but not serving responses to users.
// Compare quality before promoting.
//
// KEY CONCEPTS:
// 1. Request forking — same input goes to production + shadow
// 2. Async evaluation — shadow results scored without blocking
// 3. Comparison metrics — production vs shadow quality
// 4. Promotion gate — shadow must beat production to promote

import { Agent } from "@mastra/core/agent";

// ── Types ──────────────────────────────────────────────────

export interface ShadowResult {
  input: string;
  productionOutput: string;
  shadowOutput: string;
  productionDurationMs: number;
  shadowDurationMs: number;
  productionScore?: number;
  shadowScore?: number;
}

export interface ShadowReport {
  totalRequests: number;
  avgProductionScore: number;
  avgShadowScore: number;
  shadowWinRate: number; // % where shadow scored higher
  latencyDelta: number; // avg shadow - production latency (ms)
  recommendation: "promote" | "hold" | "rollback";
}

// ── ShadowDeployment ───────────────────────────────────────

export class ShadowDeployment {
  private results: ShadowResult[] = [];
  private productionAgent: Agent;
  private shadowAgent: Agent;

  constructor(productionAgent: Agent, shadowAgent: Agent) {
    this.productionAgent = productionAgent;
    this.shadowAgent = shadowAgent;
  }

  /** Fork a request to both agents in parallel. */
  async fork(input: string): Promise<ShadowResult> {
    const prodStart = Date.now();
    const shadowStart = Date.now();

    const [prodResult, shadowResult] = await Promise.all([
      this.productionAgent.generate(input),
      this.shadowAgent.generate(input),
    ]);

    const result: ShadowResult = {
      input,
      productionOutput: prodResult.text,
      shadowOutput: shadowResult.text,
      productionDurationMs: Date.now() - prodStart,
      shadowDurationMs: Date.now() - shadowStart,
    };

    this.results.push(result);
    return result;
  }

  /** Record scores for a previously forked result. */
  recordScore(
    index: number,
    productionScore: number,
    shadowScore: number,
  ): void {
    const result = this.results[index];
    if (!result) return;
    result.productionScore = productionScore;
    result.shadowScore = shadowScore;
  }

  /** Fork a request and score both outputs with a scorer function. */
  async forkAndScore(
    input: string,
    scorerFn: (response: string) => Promise<number>,
  ): Promise<ShadowResult> {
    const result = await this.fork(input);

    const [prodScore, shadowScore] = await Promise.all([
      scorerFn(result.productionOutput),
      scorerFn(result.shadowOutput),
    ]);

    const idx = this.results.length - 1;
    this.recordScore(idx, prodScore, shadowScore);

    return result;
  }

  /** Generate a comparison report with a promotion recommendation. */
  generateReport(): ShadowReport {
    const scored = this.results.filter(
      (r) => r.productionScore !== undefined && r.shadowScore !== undefined,
    );

    if (scored.length === 0) {
      return {
        totalRequests: this.results.length,
        avgProductionScore: 0,
        avgShadowScore: 0,
        shadowWinRate: 0,
        latencyDelta: 0,
        recommendation: "hold",
      };
    }

    const avgProd =
      scored.reduce((sum, r) => sum + (r.productionScore ?? 0), 0) /
      scored.length;
    const avgShadow =
      scored.reduce((sum, r) => sum + (r.shadowScore ?? 0), 0) /
      scored.length;

    const shadowWins = scored.filter(
      (r) => (r.shadowScore ?? 0) > (r.productionScore ?? 0),
    ).length;
    const shadowWinRate = (shadowWins / scored.length) * 100;

    const avgProdLatency =
      this.results.reduce((s, r) => s + r.productionDurationMs, 0) /
      this.results.length;
    const avgShadowLatency =
      this.results.reduce((s, r) => s + r.shadowDurationMs, 0) /
      this.results.length;
    const latencyDelta = avgShadowLatency - avgProdLatency;

    let recommendation: ShadowReport["recommendation"];
    if (avgShadow > avgProd && shadowWinRate > 60) {
      recommendation = "promote";
    } else if (avgShadow < avgProd * 0.9) {
      recommendation = "rollback";
    } else {
      recommendation = "hold";
    }

    return {
      totalRequests: this.results.length,
      avgProductionScore: Math.round(avgProd * 100) / 100,
      avgShadowScore: Math.round(avgShadow * 100) / 100,
      shadowWinRate: Math.round(shadowWinRate * 10) / 10,
      latencyDelta: Math.round(latencyDelta),
      recommendation,
    };
  }

  /** Get all fork results. */
  getResults(): ShadowResult[] {
    return [...this.results];
  }
}
