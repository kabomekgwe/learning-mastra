// ============================================
// Chapter 79: Real-Time Social Listening Pipeline
// File: src/mastra/orchestration/social-listener.ts
// ============================================
//
// Event pipeline that ingests social platform events, normalizes
// them into a unified schema, and triggers ambient agents.
// (Simulated — demonstrates architecture without real API keys)
//
// KEY CONCEPTS:
// 1. Event ingestion — webhooks, polling, streaming APIs
// 2. Normalization — unified event schema across platforms
// 3. Fan-out routing — route events to appropriate handlers
// 4. Reply loop prevention — don't respond to own posts

export interface SocialEvent {
  id: string;
  platform: string;
  eventType: "mention" | "comment" | "dm" | "follow" | "unfollow" | "trend" | "competitor_post";
  author: string;
  content: string;
  url?: string;
  timestamp: number;
  metadata?: Record<string, string>;
}

export type EventHandler = (event: SocialEvent) => Promise<void>;

export interface ListenerConfig {
  platforms: string[];
  eventTypes: string[];
  selfAccountIds: string[];
}

export class SocialListener {
  private handlers = new Map<string, EventHandler[]>();
  private processedIds = new Set<string>();
  private selfIds: Set<string>;
  private stats = { totalProcessed: 0, totalSkipped: 0 };

  constructor(config: ListenerConfig) {
    this.selfIds = new Set(config.selfAccountIds);
  }

  on(eventType: string, handler: EventHandler): void {
    const existing = this.handlers.get(eventType) ?? [];
    existing.push(handler);
    this.handlers.set(eventType, existing);
  }

  async ingest(event: SocialEvent): Promise<void> {
    if (this.processedIds.has(event.id)) {
      this.stats.totalSkipped++;
      return;
    }

    if (this.selfIds.has(event.author)) {
      this.stats.totalSkipped++;
      this.processedIds.add(event.id);
      return;
    }

    this.processedIds.add(event.id);

    const handlers = this.handlers.get(event.eventType);
    if (!handlers || handlers.length === 0) {
      this.stats.totalSkipped++;
      return;
    }

    await Promise.all(handlers.map((h) => h(event)));
    this.stats.totalProcessed++;
  }

  async ingestBatch(
    events: SocialEvent[]
  ): Promise<{ processed: number; skipped: number; errors: number }> {
    let processed = 0;
    let skipped = 0;
    let errors = 0;

    for (const event of events) {
      const before = this.stats.totalProcessed;
      try {
        await this.ingest(event);
        if (this.stats.totalProcessed > before) {
          processed++;
        } else {
          skipped++;
        }
      } catch {
        errors++;
      }
    }

    return { processed, skipped, errors };
  }

  getStats(): { totalProcessed: number; totalSkipped: number } {
    return { ...this.stats };
  }
}
