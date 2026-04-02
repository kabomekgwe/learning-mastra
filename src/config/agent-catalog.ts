// ============================================
// Chapter 80: Agent-as-a-Service Catalog
// File: src/config/agent-catalog.ts
// ============================================
//
// Structure agents as subscribable digital employees with defined
// capabilities, SLAs, and pricing — enabling premium "Agent-as-a-
// Service" monetization.
//
// KEY CONCEPTS:
// 1. Agent catalog — browsable list of available agents with capabilities
// 2. SLA definitions — response time, quality guarantees
// 3. Subscription tiers — basic, pro, enterprise per agent
// 4. Usage metering — track agent utilization per subscriber

export interface AgentCatalogEntry {
  agentId: string;
  displayName: string;
  description: string;
  capabilities: string[];
  sla: {
    maxResponseTimeMs: number;
    qualityScoreGuarantee: number;
    availabilityPercent: number;
  };
  pricing: {
    tier: "basic" | "pro" | "enterprise";
    monthlyPrice: number;
    includedCalls: number;
    overagePerCall: number;
  };
  status: "active" | "beta" | "deprecated";
}

export interface Subscription {
  tenantId: string;
  agentId: string;
  tier: string;
  startDate: number;
  callsUsed: number;
  callsIncluded: number;
}

export interface CatalogSummary {
  totalAgents: number;
  activeAgents: number;
  betaAgents: number;
  subscriptions: number;
}

export const DEFAULT_CATALOG_ENTRIES: AgentCatalogEntry[] = [
  {
    agentId: "content-supervisor",
    displayName: "Content Supervisor",
    description: "Reviews, edits, and approves social media content with brand voice enforcement.",
    capabilities: ["content review", "brand voice check", "approval routing", "A/B variant generation"],
    sla: { maxResponseTimeMs: 5000, qualityScoreGuarantee: 8.5, availabilityPercent: 99.9 },
    pricing: { tier: "pro", monthlyPrice: 299, includedCalls: 500, overagePerCall: 0.75 },
    status: "active",
  },
  {
    agentId: "research-agent",
    displayName: "Research Agent",
    description: "Conducts topic research, trend analysis, and competitive intelligence.",
    capabilities: ["trend research", "competitor analysis", "hashtag discovery", "audience insights"],
    sla: { maxResponseTimeMs: 15000, qualityScoreGuarantee: 7.5, availabilityPercent: 99.5 },
    pricing: { tier: "basic", monthlyPrice: 99, includedCalls: 200, overagePerCall: 0.60 },
    status: "active",
  },
  {
    agentId: "engagement-analyzer",
    displayName: "Engagement Analyzer",
    description: "Analyzes post performance metrics and provides optimization recommendations.",
    capabilities: ["metric analysis", "engagement scoring", "timing optimization", "audience segmentation"],
    sla: { maxResponseTimeMs: 8000, qualityScoreGuarantee: 8.0, availabilityPercent: 99.9 },
    pricing: { tier: "pro", monthlyPrice: 149, includedCalls: 300, overagePerCall: 0.65 },
    status: "active",
  },
  {
    agentId: "community-agent",
    displayName: "Community Manager",
    description: "Monitors and responds to community interactions, manages comment threads.",
    capabilities: ["comment moderation", "auto-reply", "sentiment tracking", "escalation routing"],
    sla: { maxResponseTimeMs: 3000, qualityScoreGuarantee: 8.0, availabilityPercent: 99.95 },
    pricing: { tier: "pro", monthlyPrice: 199, includedCalls: 1000, overagePerCall: 0.30 },
    status: "active",
  },
  {
    agentId: "influencer-agent",
    displayName: "Influencer Scout",
    description: "Identifies and evaluates potential influencer partnerships.",
    capabilities: ["influencer discovery", "audience overlap analysis", "ROI estimation", "outreach drafting"],
    sla: { maxResponseTimeMs: 20000, qualityScoreGuarantee: 7.0, availabilityPercent: 99.0 },
    pricing: { tier: "enterprise", monthlyPrice: 249, includedCalls: 100, overagePerCall: 2.50 },
    status: "beta",
  },
];

export class AgentCatalog {
  private entries = new Map<string, AgentCatalogEntry>();
  private subscriptions: Subscription[] = [];

  addEntry(entry: AgentCatalogEntry): void {
    this.entries.set(entry.agentId, entry);
  }

  getEntry(agentId: string): AgentCatalogEntry | null {
    return this.entries.get(agentId) ?? null;
  }

  listAvailable(filter?: { tier?: string; capability?: string }): AgentCatalogEntry[] {
    let results = Array.from(this.entries.values());

    if (filter?.tier) {
      results = results.filter((e) => e.pricing.tier === filter.tier);
    }
    if (filter?.capability) {
      const cap = filter.capability.toLowerCase();
      results = results.filter((e) =>
        e.capabilities.some((c) => c.toLowerCase().includes(cap))
      );
    }

    return results;
  }

  subscribe(tenantId: string, agentId: string, tier: string): Subscription {
    const entry = this.entries.get(agentId);
    if (!entry) {
      throw new Error(`Agent not found: ${agentId}`);
    }

    const subscription: Subscription = {
      tenantId,
      agentId,
      tier,
      startDate: Date.now(),
      callsUsed: 0,
      callsIncluded: entry.pricing.includedCalls,
    };

    this.subscriptions.push(subscription);
    return subscription;
  }

  recordUsage(
    tenantId: string,
    agentId: string
  ): { allowed: boolean; remaining: number; overage: boolean } {
    const sub = this.subscriptions.find(
      (s) => s.tenantId === tenantId && s.agentId === agentId
    );

    if (!sub) {
      return { allowed: false, remaining: 0, overage: false };
    }

    sub.callsUsed++;
    const remaining = Math.max(0, sub.callsIncluded - sub.callsUsed);
    const overage = sub.callsUsed > sub.callsIncluded;

    return { allowed: true, remaining, overage };
  }

  getSummary(): CatalogSummary {
    const all = Array.from(this.entries.values());
    return {
      totalAgents: all.length,
      activeAgents: all.filter((e) => e.status === "active").length,
      betaAgents: all.filter((e) => e.status === "beta").length,
      subscriptions: this.subscriptions.length,
    };
  }

  formatCatalogForDisplay(): string {
    const lines: string[] = ["=== Agent-as-a-Service Catalog ===", ""];

    for (const entry of this.entries.values()) {
      const status = entry.status === "beta" ? " [BETA]" : "";
      lines.push(`${entry.displayName}${status} (${entry.agentId})`);
      lines.push(`  ${entry.description}`);
      lines.push(`  Capabilities: ${entry.capabilities.join(", ")}`);
      lines.push(
        `  SLA: ${entry.sla.maxResponseTimeMs}ms response, ` +
          `${entry.sla.qualityScoreGuarantee}/10 quality, ` +
          `${entry.sla.availabilityPercent}% uptime`
      );
      lines.push(
        `  Pricing: $${entry.pricing.monthlyPrice}/mo (${entry.pricing.tier}) — ` +
          `${entry.pricing.includedCalls} calls included, ` +
          `$${entry.pricing.overagePerCall}/call overage`
      );
      lines.push("");
    }

    return lines.join("\n");
  }
}
