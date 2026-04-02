// ============================================
// Chapter 97: Database-Backed State Demo
// File: src/scripts/demo-persistent-state.ts
// ============================================
//
// Demonstrates persistent key-value state with namespaces,
// TTL expiry, and survival across "restarts".
//
// Usage: npx tsx src/scripts/demo-persistent-state.ts

import { PersistentState } from "../mastra/orchestration/persistent-state.js";
import { unlinkSync, existsSync } from "node:fs";

const STATE_FILE = "./data/demo-persistent-state.json";

async function main() {
  console.log("═══════════════════════════════════════════");
  console.log("  Chapter 97: Database-Backed State Demo");
  console.log("  Persistent Key-Value Store");
  console.log("═══════════════════════════════════════════\n");

  // Clean up from previous runs
  if (existsSync(STATE_FILE)) unlinkSync(STATE_FILE);

  // ── 1. Create state store ─────────────────────────────────

  console.log("1. Creating state store...\n");
  const store = new PersistentState(STATE_FILE);

  // ── 2. Set entries in "campaign" namespace ─────────────────

  console.log("2. Setting campaign state...\n");

  store.set("campaign", "status", { phase: "planning", startDate: "2026-04-01" });
  store.set("campaign", "content-calendar", {
    week1: ["trend-post", "tutorial", "behind-the-scenes"],
    week2: ["user-spotlight", "product-launch", "engagement-poll"],
  });
  store.set("campaign", "metrics", {
    impressions: 45000,
    engagementRate: 0.067,
    followers: 12300,
  });

  console.log("   Set: campaign/status");
  console.log("   Set: campaign/content-calendar");
  console.log("   Set: campaign/metrics");

  // ── 3. Set entry with TTL ─────────────────────────────────

  console.log("\n3. Setting config with 2-second TTL...\n");

  store.set("config", "feature-flags", { newEditor: true, darkMode: false }, 2000);
  console.log("   Set: config/feature-flags (TTL: 2s)");

  // ── 4. Read back values ───────────────────────────────────

  console.log("\n4. Reading values back...\n");

  const status = store.get("campaign", "status");
  console.log(`   campaign/status: ${JSON.stringify(status)}`);

  const calendar = store.get("campaign", "content-calendar");
  console.log(`   campaign/content-calendar: ${JSON.stringify(calendar)}`);

  const flags = store.get("config", "feature-flags");
  console.log(`   config/feature-flags: ${JSON.stringify(flags)}`);

  // ── 5. List namespace entries ─────────────────────────────

  console.log("\n5. Listing campaign namespace...\n");

  const campaignEntries = store.list("campaign");
  for (const entry of campaignEntries) {
    console.log(`   ${entry.namespace}/${entry.key} (updated: ${new Date(entry.updatedAt).toISOString()})`);
  }

  // ── 6. Wait for TTL expiry ────────────────────────────────

  console.log("\n6. Waiting 2.5s for TTL expiry...\n");
  await new Promise((resolve) => setTimeout(resolve, 2500));

  const expiredFlags = store.get("config", "feature-flags");
  console.log(`   config/feature-flags after TTL: ${expiredFlags} (null = expired)`);

  // ── 7. Cleanup expired entries ────────────────────────────

  console.log("\n7. Running cleanup...\n");
  const cleaned = store.cleanup();
  console.log(`   Cleaned ${cleaned} expired entries`);

  // ── 8. Simulate restart — new instance, same file ─────────

  console.log("\n8. Simulating restart (new PersistentState instance)...\n");

  const store2 = new PersistentState(STATE_FILE);
  const statusAfterRestart = store2.get("campaign", "status");
  console.log(`   campaign/status after restart: ${JSON.stringify(statusAfterRestart)}`);

  const metricsAfterRestart = store2.get("campaign", "metrics");
  console.log(`   campaign/metrics after restart: ${JSON.stringify(metricsAfterRestart)}`);

  console.log("\n   State survived the restart.\n");

  // ── 9. Clear namespace ────────────────────────────────────

  console.log("9. Clearing campaign namespace...\n");
  const cleared = store2.clear("campaign");
  console.log(`   Cleared ${cleared} entries from campaign namespace`);

  // Cleanup demo file
  if (existsSync(STATE_FILE)) unlinkSync(STATE_FILE);

  console.log("\nDone.");
}

main().catch(console.error);
