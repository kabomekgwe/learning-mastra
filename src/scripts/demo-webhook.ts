// ============================================
// Chapter 98: Webhook Receiver Demo
// File: src/scripts/demo-webhook.ts
// ============================================
//
// Demonstrates webhook processing with signature validation,
// payload normalization, deduplication, and handler routing.
//
// Usage: npx tsx src/scripts/demo-webhook.ts

import { createHmac } from "node:crypto";
import {
  WebhookReceiver,
  type WebhookProcessResult,
} from "../mastra/orchestration/webhook-receiver.js";

/** Helper: generate a valid HMAC signature for testing. */
function sign(payload: unknown, secret: string): string {
  return createHmac("sha256", secret)
    .update(JSON.stringify(payload))
    .digest("hex");
}

function printResult(label: string, result: WebhookProcessResult): void {
  const status = result.accepted ? "ACCEPTED" : "REJECTED";
  console.log(`   [${status}] ${label}`);
  if (result.eventId) console.log(`     eventId: ${result.eventId}`);
  if (result.error) console.log(`     reason:  ${result.error}`);
}

async function main() {
  console.log("═══════════════════════════════════════════");
  console.log("  Chapter 98: Webhook Receiver Demo");
  console.log("  Signature Validation & Event Routing");
  console.log("═══════════════════════════════════════════\n");

  const receiver = new WebhookReceiver();

  // ── 1. Register platforms ─────────────────────────────────

  console.log("1. Registering platforms...\n");

  const IG_SECRET = "instagram-webhook-secret-2026";
  const TW_SECRET = "twitter-webhook-secret-2026";

  receiver.registerPlatform({
    platform: "instagram",
    secret: IG_SECRET,
    events: ["comment", "mention", "follow"],
  });

  receiver.registerPlatform({
    platform: "twitter",
    secret: TW_SECRET,
    events: ["comment", "mention", "follow"],
  });

  console.log("   Registered: instagram, twitter\n");

  // ── 2. Register event handlers ────────────────────────────

  console.log("2. Registering event handlers...\n");

  receiver.on("comment", async (event) => {
    console.log(`     -> Comment handler: ${event.author} on ${event.platform}: "${event.content.slice(0, 50)}"`);
  });

  receiver.on("mention", async (event) => {
    console.log(`     -> Mention handler: ${event.author} mentioned us on ${event.platform}`);
  });

  receiver.on("follow", async (event) => {
    console.log(`     -> Follow handler: ${event.author} followed us on ${event.platform}`);
  });

  console.log("   Registered handlers: comment, mention, follow\n");

  // ── 3. Simulate incoming webhooks ─────────────────────────

  console.log("3. Processing 5 simulated webhooks...\n");

  // Webhook 1: Instagram comment (valid)
  const igComment = {
    entry_id: "ig-comment-001",
    event_type: "comment",
    from_user: "fashion_lover_23",
    text: "Love this outfit! Where can I get it?",
    timestamp: Date.now(),
  };
  const r1 = await receiver.process("instagram", igComment, sign(igComment, IG_SECRET));
  printResult("Instagram comment (valid signature)", r1);

  console.log();

  // Webhook 2: Twitter mention (valid)
  const twMention = {
    tweet_id: "tw-mention-001",
    event: "mention",
    user_screen_name: "tech_reviewer",
    tweet_text: "@ourbrand just reviewed your latest product!",
    created_at_ms: Date.now(),
  };
  const r2 = await receiver.process("twitter", twMention, sign(twMention, TW_SECRET));
  printResult("Twitter mention (valid signature)", r2);

  console.log();

  // Webhook 3: Instagram follow (valid)
  const igFollow = {
    entry_id: "ig-follow-001",
    event_type: "follow",
    from_user: "new_follower_99",
    text: "",
    timestamp: Date.now(),
  };
  const r3 = await receiver.process("instagram", igFollow, sign(igFollow, IG_SECRET));
  printResult("Instagram follow (valid signature)", r3);

  console.log();

  // Webhook 4: Duplicate event (should be deduped)
  const r4 = await receiver.process("instagram", igComment, sign(igComment, IG_SECRET));
  printResult("Duplicate Instagram comment", r4);

  console.log();

  // Webhook 5: Invalid signature (should be rejected)
  const igBad = {
    entry_id: "ig-comment-002",
    event_type: "comment",
    from_user: "spam_bot",
    text: "Buy cheap followers!",
    timestamp: Date.now(),
  };
  const r5 = await receiver.process("instagram", igBad, "invalid-signature-abc123");
  printResult("Instagram comment (invalid signature)", r5);

  // ── 4. Summary ────────────────────────────────────────────

  console.log("\n4. Summary:");
  console.log(`   Accepted: ${[r1, r2, r3, r4, r5].filter((r) => r.accepted).length}`);
  console.log(`   Rejected: ${[r1, r2, r3, r4, r5].filter((r) => !r.accepted).length}`);
  console.log("\nDone.");
}

main().catch(console.error);
