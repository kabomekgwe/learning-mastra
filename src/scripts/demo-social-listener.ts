// ============================================
// Chapter 79: Real-Time Social Listening Demo
// File: src/scripts/demo-social-listener.ts
// ============================================
//
// Demonstrates event-driven social listening with dedup,
// reply loop prevention, and fan-out routing.
//
// Usage: npx tsx src/scripts/demo-social-listener.ts

import {
  SocialListener,
  type SocialEvent,
} from "../mastra/orchestration/social-listener.js";

async function main() {
  console.log("===========================================");
  console.log("  Chapter 79: Real-Time Social Listening Demo");
  console.log("  Event-Driven Social Monitoring Pipeline");
  console.log("===========================================\n");

  const listener = new SocialListener({
    platforms: ["instagram", "twitter", "tiktok"],
    eventTypes: ["mention", "comment", "trend", "competitor_post", "dm"],
    selfAccountIds: ["@FitLifeOfficial"],
  });

  // Register handlers
  listener.on("mention", async (event) => {
    console.log(`  [MENTION HANDLER] Handling mention from ${event.author}: "${event.content.slice(0, 60)}"`);
  });

  listener.on("comment", async (event) => {
    console.log(`  [COMMENT HANDLER] Auto-reply opportunity: "${event.content.slice(0, 60)}"`);
  });

  listener.on("trend", async (event) => {
    console.log(`  [TREND HANDLER] Trending alert: "${event.content}"`);
  });

  listener.on("competitor_post", async (event) => {
    console.log(`  [COMPETITOR HANDLER] Competitor activity: "${event.content.slice(0, 60)}"`);
  });

  console.log("Registered handlers: mention, comment, trend, competitor_post\n");

  // Simulate 8 events
  const events: SocialEvent[] = [
    {
      id: "evt-001",
      platform: "instagram",
      eventType: "mention",
      author: "@sarah_fit",
      content: "Love the new FitLife protein shake! Best post-workout drink ever",
      timestamp: Date.now(),
    },
    {
      id: "evt-002",
      platform: "twitter",
      eventType: "mention",
      author: "@FitLifeOfficial",
      content: "Thanks for the love everyone! New flavors dropping next week",
      timestamp: Date.now(),
    },
    {
      id: "evt-003",
      platform: "instagram",
      eventType: "comment",
      author: "@gym_bro_99",
      content: "How many calories per serving? Trying to track my macros",
      timestamp: Date.now(),
    },
    {
      id: "evt-004",
      platform: "tiktok",
      eventType: "comment",
      author: "@wellness_daily",
      content: "This recipe is amazing! Can you share the full breakdown?",
      timestamp: Date.now(),
    },
    {
      id: "evt-001",
      platform: "instagram",
      eventType: "mention",
      author: "@sarah_fit",
      content: "Love the new FitLife protein shake! Best post-workout drink ever",
      timestamp: Date.now(),
    },
    {
      id: "evt-005",
      platform: "twitter",
      eventType: "trend",
      author: "system",
      content: "#FitnessMotivation is trending with 50K+ posts today",
      timestamp: Date.now(),
    },
    {
      id: "evt-006",
      platform: "instagram",
      eventType: "competitor_post",
      author: "@RivalFitBrand",
      content: "Introducing our new organic pre-workout formula. 100% natural ingredients.",
      timestamp: Date.now(),
    },
    {
      id: "evt-007",
      platform: "instagram",
      eventType: "dm",
      author: "@potential_collab",
      content: "Hey! Interested in a brand partnership. Can we chat?",
      timestamp: Date.now(),
    },
  ];

  console.log("Ingesting 8 events (expect: 1 self-skip, 1 duplicate, 1 no-handler)...\n");

  const result = await listener.ingestBatch(events);

  console.log("\n--- Batch Results ---");
  console.log(`  Processed: ${result.processed}`);
  console.log(`  Skipped:   ${result.skipped} (self-posts, duplicates, no handler)`);
  console.log(`  Errors:    ${result.errors}`);

  const stats = listener.getStats();
  console.log("\n--- Listener Stats ---");
  console.log(`  Total Processed: ${stats.totalProcessed}`);
  console.log(`  Total Skipped:   ${stats.totalSkipped}`);

  console.log("\n=== Social Listening Demo Complete ===");
}

main().catch(console.error);
