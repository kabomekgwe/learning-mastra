// ============================================
// Chapter 71: Agent FinOps - Token Economics
// File: src/config/finops.ts
// ============================================
//
// Track, attribute, and optimize per-agent, per-workflow, per-client
// token costs. Without this, optimization is guesswork.
//
// KEY CONCEPTS:
// 1. Cost attribution — track tokens per agent, workflow, tenant
// 2. Budget enforcement — per-tenant spending limits
// 3. Cost dashboards — visibility into what's expensive
// 4. Optimization signals — identify unprofitable workflows

import { estimateCost } from "./model-factory.js";

export interface TokenUsageRecord {
  id: string;
  agentId: string;
  workflowId?: string;
  tenantId: string;
  inputTokens: number;
  outputTokens: number;
  model: string;
  cost: number;
  timestamp: number;
}

export interface TenantBudget {
  tenantId: string;
  monthlyLimitUsd: number;
  currentSpendUsd: number;
  warningThreshold: number; // e.g. 0.8 = warn at 80%
}

export interface CostReport {
  tenantId: string;
  period: string;
  totalCost: number;
  byAgent: Record<string, number>;
  byWorkflow: Record<string, number>;
  topExpensiveOps: Array<{ description: string; cost: number }>;
  budgetUtilization: number;
}

/**
 * Tracks token usage, enforces budgets, and generates cost reports.
 */
export class FinOpsTracker {
  private records: TokenUsageRecord[] = [];
  private budgets: Map<string, TenantBudget> = new Map();

  /**
   * Record a token usage event and calculate its cost.
   */
  track(
    record: Omit<TokenUsageRecord, "id" | "timestamp" | "cost">
  ): TokenUsageRecord {
    const { totalCost } = estimateCost(
      record.inputTokens,
      record.outputTokens,
      record.model
    );

    const fullRecord: TokenUsageRecord = {
      ...record,
      id: `usage-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      cost: totalCost,
      timestamp: Date.now(),
    };

    this.records.push(fullRecord);

    // Update tenant budget spend
    const budget = this.budgets.get(record.tenantId);
    if (budget) {
      budget.currentSpendUsd += totalCost;
    }

    return fullRecord;
  }

  /**
   * Set a monthly budget for a tenant.
   */
  setBudget(
    tenantId: string,
    monthlyLimitUsd: number,
    warningThreshold = 0.8
  ): void {
    this.budgets.set(tenantId, {
      tenantId,
      monthlyLimitUsd,
      currentSpendUsd: 0,
      warningThreshold,
    });
  }

  /**
   * Check whether a tenant is within budget.
   */
  checkBudget(
    tenantId: string
  ): { allowed: boolean; remaining: number; warning: boolean } {
    const budget = this.budgets.get(tenantId);
    if (!budget) {
      return { allowed: true, remaining: Infinity, warning: false };
    }

    const now = Date.now();
    const monthStart = new Date(
      new Date(now).getFullYear(),
      new Date(now).getMonth(),
      1
    ).getTime();

    const monthlySpend = this.records
      .filter((r) => r.tenantId === tenantId && r.timestamp >= monthStart)
      .reduce((sum, r) => sum + r.cost, 0);

    const remaining = budget.monthlyLimitUsd - monthlySpend;
    const utilization = monthlySpend / budget.monthlyLimitUsd;

    return {
      allowed: remaining > 0,
      remaining: Math.max(0, remaining),
      warning: utilization >= budget.warningThreshold,
    };
  }

  /**
   * Generate a cost report for a tenant over a given period.
   */
  generateReport(tenantId: string, periodDays = 30): CostReport {
    const cutoff = Date.now() - periodDays * 24 * 60 * 60 * 1000;

    const tenantRecords = this.records.filter(
      (r) => r.tenantId === tenantId && r.timestamp >= cutoff
    );

    const totalCost = tenantRecords.reduce((sum, r) => sum + r.cost, 0);

    const byAgent: Record<string, number> = {};
    const byWorkflow: Record<string, number> = {};

    for (const record of tenantRecords) {
      byAgent[record.agentId] = (byAgent[record.agentId] ?? 0) + record.cost;
      if (record.workflowId) {
        byWorkflow[record.workflowId] =
          (byWorkflow[record.workflowId] ?? 0) + record.cost;
      }
    }

    // Top 3 most expensive operations
    const topExpensiveOps = tenantRecords
      .map((r) => ({
        description: `${r.agentId} (${r.model}) — ${r.inputTokens + r.outputTokens} tokens`,
        cost: r.cost,
      }))
      .sort((a, b) => b.cost - a.cost)
      .slice(0, 3);

    const budget = this.budgets.get(tenantId);
    const budgetUtilization = budget
      ? totalCost / budget.monthlyLimitUsd
      : 0;

    return {
      tenantId,
      period: `${periodDays} days`,
      totalCost,
      byAgent,
      byWorkflow,
      topExpensiveOps,
      budgetUtilization,
    };
  }

  /**
   * Retrieve raw usage records with optional filtering.
   */
  getRecords(filter?: {
    tenantId?: string;
    agentId?: string;
  }): TokenUsageRecord[] {
    if (!filter) return [...this.records];

    return this.records.filter((r) => {
      if (filter.tenantId && r.tenantId !== filter.tenantId) return false;
      if (filter.agentId && r.agentId !== filter.agentId) return false;
      return true;
    });
  }
}
