// ============================================
// Chapter 74: Platform API Adapter Demo
// File: src/scripts/demo-platform-adapter.ts
// ============================================
//
// Demonstrates unified posting, metrics retrieval, and deletion
// across multiple social media platforms via a single interface.
//
// Usage: npx tsx src/scripts/demo-platform-adapter.ts

import {
  PlatformAPIManager,
  SimulatedAdapter,
  Platform,
} from "../mastra/tools/platform-adapter.js";

async function main() {
  console.log("═══════════════════════════════════════════");
  console.log("  Chapter 74: Platform API Adapter");
  console.log("  Unified Social Media API Interface");
  console.log("═══════════════════════════════════════════\n");

  const manager = new PlatformAPIManager();

  // --- Step 1: Register adapters ---
  console.log("1. Registering simulated adapters:\n");

  const platforms: Platform[] = ["instagram", "twitter", "linkedin", "tiktok"];
  for (const p of platforms) {
    manager.registerAdapter(new SimulatedAdapter(p));
    console.log(`  Registered: ${p}`);
  }

  // --- Step 2: Post to platforms ---
  console.log("\n2. Posting content to platforms:\n");

  const igPost = await manager.post({
    platform: "instagram",
    content: "Morning yoga flow for strength and flexibility",
    hashtags: ["#yoga", "#fitness", "#wellness"],
  });
  console.log(`  Instagram: ${igPost.status} -> ${igPost.url}`);

  const twPost = await manager.post({
    platform: "twitter",
    content: "Just dropped a new workout guide! Check it out.",
    hashtags: ["#FitLife"],
  });
  console.log(`  Twitter:   ${twPost.status} -> ${twPost.url}`);

  const liPost = await manager.post({
    platform: "linkedin",
    content: "How we grew FitLife to 50k subscribers using AI-driven content.",
  });
  console.log(`  LinkedIn:  ${liPost.status} -> ${liPost.url}`);

  // --- Step 3: Get metrics ---
  console.log("\n3. Retrieving post metrics:\n");

  const posts = [
    { platform: "instagram" as Platform, postId: igPost.postId },
    { platform: "twitter" as Platform, postId: twPost.postId },
    { platform: "linkedin" as Platform, postId: liPost.postId },
  ];

  for (const { platform, postId } of posts) {
    const metrics = await manager.getMetrics(platform, postId);
    console.log(`  ${platform.padEnd(12)} | ${metrics.impressions.toLocaleString().padStart(7)} impressions | ` +
      `${metrics.likes.toLocaleString().padStart(5)} likes | ` +
      `${metrics.comments.toLocaleString().padStart(4)} comments | ` +
      `${(metrics.engagementRate * 100).toFixed(2)}% engagement`);
  }

  // --- Step 4: Delete a post ---
  console.log("\n4. Deleting Twitter post:\n");

  const deleted = await manager.deletePost("twitter", twPost.postId);
  console.log(`  Delete ${twPost.postId}: ${deleted ? "success" : "failed"}`);

  // --- Step 5: Rate limit status ---
  console.log("\n5. Rate Limit Status:\n");

  const limits = manager.getRateLimitStatus();
  for (const [platform, limit] of limits) {
    console.log(
      `  ${platform.padEnd(12)} | ${limit.remaining} remaining | ` +
      `resets at ${new Date(limit.resetAt).toLocaleTimeString()}`
    );
  }
}

main().catch(console.error);
