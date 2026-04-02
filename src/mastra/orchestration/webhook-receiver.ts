// ============================================
// Chapter 98: Webhook Receiver
// File: src/mastra/orchestration/webhook-receiver.ts
// ============================================
//
// HTTP endpoint pattern for receiving social platform events.
// Validates signatures, normalizes payloads, routes to handlers.
// (Framework-agnostic — can plug into Express, Hono, or Next.js API routes)
//
// KEY CONCEPTS:
// 1. Signature validation — verify webhook authenticity
// 2. Payload normalization — unified format across platforms
// 3. Handler routing — map event types to processors
// 4. Idempotency — handle duplicate deliveries

import { createHmac } from "node:crypto";

// ── Types ──────────────────────────────────────────────────

export interface WebhookConfig {
  platform: string;
  secret: string;
  events: string[];
}

export interface NormalizedEvent {
  id: string;
  platform: string;
  eventType: string;
  author: string;
  content: string;
  rawPayload: unknown;
  timestamp: number;
}

export type WebhookHandler = (event: NormalizedEvent) => Promise<void>;

export interface WebhookProcessResult {
  accepted: boolean;
  eventId?: string;
  error?: string;
}

// ── WebhookReceiver ────────────────────────────────────────

export class WebhookReceiver {
  private configs = new Map<string, WebhookConfig>();
  private handlers = new Map<string, WebhookHandler[]>();
  private processedIds = new Set<string>();

  /** Register a platform with its secret and subscribed events. */
  registerPlatform(config: WebhookConfig): void {
    this.configs.set(config.platform, config);
  }

  /** Subscribe a handler to an event type. */
  on(eventType: string, handler: WebhookHandler): void {
    const existing = this.handlers.get(eventType) ?? [];
    existing.push(handler);
    this.handlers.set(eventType, existing);
  }

  /** Validate a webhook signature using HMAC-SHA256. */
  validateSignature(
    platform: string,
    payload: string,
    signature: string,
  ): boolean {
    const config = this.configs.get(platform);
    if (!config) return false;

    const expected = createHmac("sha256", config.secret)
      .update(payload)
      .digest("hex");

    return expected === signature;
  }

  /** Normalize a platform-specific payload into a unified event. */
  normalize(platform: string, rawPayload: unknown): NormalizedEvent {
    const data = rawPayload as Record<string, unknown>;

    switch (platform) {
      case "instagram":
        return {
          id: String(data.entry_id ?? `ig-${Date.now()}`),
          platform: "instagram",
          eventType: String(data.event_type ?? "unknown"),
          author: String(data.from_user ?? "unknown"),
          content: String(data.text ?? ""),
          rawPayload,
          timestamp: Number(data.timestamp ?? Date.now()),
        };

      case "twitter":
        return {
          id: String(data.tweet_id ?? `tw-${Date.now()}`),
          platform: "twitter",
          eventType: String(data.event ?? "unknown"),
          author: String(data.user_screen_name ?? "unknown"),
          content: String(data.tweet_text ?? ""),
          rawPayload,
          timestamp: Number(data.created_at_ms ?? Date.now()),
        };

      case "tiktok":
        return {
          id: String(data.video_id ?? `tt-${Date.now()}`),
          platform: "tiktok",
          eventType: String(data.event_type ?? "unknown"),
          author: String(data.username ?? "unknown"),
          content: String(data.caption ?? ""),
          rawPayload,
          timestamp: Number(data.create_time ?? Date.now()),
        };

      default:
        return {
          id: String(data.id ?? `${platform}-${Date.now()}`),
          platform,
          eventType: String(data.type ?? "unknown"),
          author: String(data.author ?? "unknown"),
          content: String(data.content ?? ""),
          rawPayload,
          timestamp: Date.now(),
        };
    }
  }

  /** Process an incoming webhook: validate, normalize, dedup, route. */
  async process(
    platform: string,
    rawPayload: unknown,
    signature?: string,
  ): Promise<WebhookProcessResult> {
    const config = this.configs.get(platform);
    if (!config) {
      return { accepted: false, error: `Unknown platform: ${platform}` };
    }

    // Validate signature if provided
    if (signature) {
      const payloadStr = JSON.stringify(rawPayload);
      if (!this.validateSignature(platform, payloadStr, signature)) {
        return { accepted: false, error: "Invalid signature" };
      }
    }

    // Normalize
    const event = this.normalize(platform, rawPayload);

    // Dedup check
    if (this.processedIds.has(event.id)) {
      return {
        accepted: false,
        eventId: event.id,
        error: "Duplicate event (already processed)",
      };
    }
    this.processedIds.add(event.id);

    // Check if this event type is subscribed
    if (!config.events.includes(event.eventType)) {
      return {
        accepted: false,
        eventId: event.id,
        error: `Event type "${event.eventType}" not subscribed for ${platform}`,
      };
    }

    // Route to handlers
    const handlers = this.handlers.get(event.eventType) ?? [];
    for (const handler of handlers) {
      await handler(event);
    }

    return { accepted: true, eventId: event.id };
  }
}
