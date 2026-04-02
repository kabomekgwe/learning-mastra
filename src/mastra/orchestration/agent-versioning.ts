// ============================================
// Chapter 90: Agent Versioning
// File: src/mastra/orchestration/agent-versioning.ts
// ============================================
//
// Run v1 and v2 of the same agent side by side.
// Gradually migrate traffic from old to new version.
//
// KEY CONCEPTS:
// 1. Version registry — multiple versions of same agent
// 2. Traffic splitting — percentage-based routing
// 3. Comparison metrics — track quality per version
// 4. Rollback — instant switch back to previous version

import { Agent } from "@mastra/core/agent";

export interface AgentVersion {
  agentId: string;
  version: string;
  agent: Agent;
  trafficPercent: number;
  status: "active" | "canary" | "deprecated";
  metrics: { calls: number; avgScore: number; errors: number };
}

export interface VersionedCallResult {
  version: string;
  response: string;
  durationMs: number;
}

export interface VersionComparisonReport {
  agentId: string;
  versions: Array<{
    version: string;
    calls: number;
    avgScore: number;
    errorRate: number;
    status: string;
  }>;
  recommendation: string;
}

export class AgentVersionManager {
  private versions = new Map<string, AgentVersion[]>();

  /** Register a versioned agent with traffic allocation. */
  registerVersion(
    agentId: string,
    version: string,
    agent: Agent,
    trafficPercent: number,
    status: "active" | "canary" | "deprecated" = "active"
  ): void {
    const existing = this.versions.get(agentId) ?? [];
    existing.push({
      agentId,
      version,
      agent,
      trafficPercent,
      status,
      metrics: { calls: 0, avgScore: 0, errors: 0 },
    });
    this.versions.set(agentId, existing);
  }

  /** Route a call to a version based on traffic weights. */
  async call(agentId: string, message: string): Promise<VersionedCallResult> {
    const versions = this.versions.get(agentId);
    if (!versions || versions.length === 0) {
      throw new Error(`No versions registered for agent "${agentId}"`);
    }

    const selected = this.selectByTraffic(versions);
    const start = Date.now();

    try {
      const response = await selected.agent.generate(message);
      const text =
        typeof response.text === "string"
          ? response.text
          : String(response.text);

      selected.metrics.calls++;
      return { version: selected.version, response: text, durationMs: Date.now() - start };
    } catch (err) {
      selected.metrics.calls++;
      selected.metrics.errors++;
      throw err;
    }
  }

  /** Set traffic percentage for a specific version. */
  setTraffic(agentId: string, version: string, percent: number): void {
    const v = this.findVersion(agentId, version);
    v.trafficPercent = percent;
  }

  /** Rollback: set one version to 100%, all others to 0%. */
  rollback(agentId: string, toVersion: string): void {
    const versions = this.versions.get(agentId);
    if (!versions) throw new Error(`Agent "${agentId}" not found`);

    for (const v of versions) {
      if (v.version === toVersion) {
        v.trafficPercent = 100;
        v.status = "active";
      } else {
        v.trafficPercent = 0;
        v.status = "deprecated";
      }
    }
  }

  /** Promote a version to 100% active traffic. */
  promote(agentId: string, version: string): void {
    this.rollback(agentId, version);
  }

  /** Record a quality score for a version. */
  recordScore(agentId: string, version: string, score: number): void {
    const v = this.findVersion(agentId, version);
    const total = v.metrics.avgScore * (v.metrics.calls - 1) + score;
    v.metrics.avgScore = v.metrics.calls > 0 ? total / v.metrics.calls : score;
  }

  /** Compare all versions of an agent. */
  compareVersions(agentId: string): VersionComparisonReport {
    const versions = this.versions.get(agentId);
    if (!versions) throw new Error(`Agent "${agentId}" not found`);

    const versionStats = versions.map((v) => ({
      version: v.version,
      calls: v.metrics.calls,
      avgScore: Math.round(v.metrics.avgScore * 100) / 100,
      errorRate:
        v.metrics.calls > 0
          ? Math.round((v.metrics.errors / v.metrics.calls) * 100) / 100
          : 0,
      status: v.status,
    }));

    // Recommendation: promote version with highest avg score and lowest error rate
    const scorable = versionStats.filter((v) => v.calls > 0);
    let recommendation = "Not enough data to recommend";
    if (scorable.length > 0) {
      const best = scorable.reduce((a, b) => {
        const scoreA = a.avgScore - a.errorRate * 10;
        const scoreB = b.avgScore - b.errorRate * 10;
        return scoreB > scoreA ? b : a;
      });
      recommendation = `Promote ${best.version} (score: ${best.avgScore}, error rate: ${best.errorRate})`;
    }

    return { agentId, versions: versionStats, recommendation };
  }

  // --- Private helpers ---

  private selectByTraffic(versions: AgentVersion[]): AgentVersion {
    const active = versions.filter((v) => v.trafficPercent > 0);
    if (active.length === 0) {
      throw new Error("No active versions with traffic allocation");
    }

    const totalPercent = active.reduce((s, v) => s + v.trafficPercent, 0);
    const roll = Math.random() * totalPercent;
    let cumulative = 0;

    for (const v of active) {
      cumulative += v.trafficPercent;
      if (roll <= cumulative) return v;
    }

    return active[active.length - 1];
  }

  private findVersion(agentId: string, version: string): AgentVersion {
    const versions = this.versions.get(agentId);
    if (!versions) throw new Error(`Agent "${agentId}" not found`);
    const v = versions.find((v) => v.version === version);
    if (!v) throw new Error(`Version "${version}" not found for "${agentId}"`);
    return v;
  }
}
