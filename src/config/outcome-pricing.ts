// ============================================
// Chapter 76: Outcome-Based Pricing Architecture
// File: src/config/outcome-pricing.ts
// ============================================
//
// Technical infrastructure for pay-per-result monetization.
// Track outcomes (posts published, campaigns completed) and
// meter billing events for usage-based pricing.
//
// KEY CONCEPTS:
// 1. Outcome detection — identify when a billable result occurs
// 2. Event metering — record billing events with idempotency
// 3. Tiered pricing — different rates for different outcome types
// 4. Usage reporting — per-tenant billing summaries

export interface PricingTier {
  outcomeType: string;
  unitPrice: number;
  description: string;
}

export interface BillingEvent {
  id: string;
  tenantId: string;
  outcomeType: string;
  description: string;
  unitPrice: number;
  quantity: number;
  totalAmount: number;
  timestamp: number;
  idempotencyKey: string;
}

export interface UsageReport {
  tenantId: string;
  period: string;
  events: BillingEvent[];
  totalAmount: number;
  byOutcomeType: Record<string, { count: number; amount: number }>;
}

export class OutcomePricingEngine {
  private tiers = new Map<string, PricingTier>();
  private events: BillingEvent[] = [];
  private processedKeys = new Set<string>();

  defineTier(tier: PricingTier): void {
    this.tiers.set(tier.outcomeType, tier);
  }

  recordOutcome(
    tenantId: string,
    outcomeType: string,
    description: string,
    idempotencyKey: string,
    quantity = 1
  ): BillingEvent | null {
    if (this.processedKeys.has(idempotencyKey)) {
      return null;
    }

    const tier = this.tiers.get(outcomeType);
    if (!tier) {
      throw new Error(`Unknown outcome type: ${outcomeType}`);
    }

    const event: BillingEvent = {
      id: `bill-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      tenantId,
      outcomeType,
      description,
      unitPrice: tier.unitPrice,
      quantity,
      totalAmount: tier.unitPrice * quantity,
      timestamp: Date.now(),
      idempotencyKey,
    };

    this.processedKeys.add(idempotencyKey);
    this.events.push(event);
    return event;
  }

  generateReport(tenantId: string, periodDays = 30): UsageReport {
    const cutoff = Date.now() - periodDays * 24 * 60 * 60 * 1000;
    const tenantEvents = this.events.filter(
      (e) => e.tenantId === tenantId && e.timestamp >= cutoff
    );

    const byOutcomeType: Record<string, { count: number; amount: number }> = {};
    let totalAmount = 0;

    for (const event of tenantEvents) {
      if (!byOutcomeType[event.outcomeType]) {
        byOutcomeType[event.outcomeType] = { count: 0, amount: 0 };
      }
      byOutcomeType[event.outcomeType].count += event.quantity;
      byOutcomeType[event.outcomeType].amount += event.totalAmount;
      totalAmount += event.totalAmount;
    }

    return {
      tenantId,
      period: `Last ${periodDays} days`,
      events: tenantEvents,
      totalAmount: Math.round(totalAmount * 100) / 100,
      byOutcomeType,
    };
  }

  getTiers(): PricingTier[] {
    return Array.from(this.tiers.values());
  }
}
