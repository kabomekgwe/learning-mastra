// ============================================
// Chapter 59: Agent Action Reversal Demo
// File: src/scripts/demo-undo.ts
// ============================================
//
// Demonstrates action logging and reversal. Simulates social media
// agent actions — some reversible, some not — and shows undo behavior.
//
// Usage: npx tsx src/scripts/demo-undo.ts

import {
  ActionLog,
  type ActionRecord,
} from "../mastra/orchestration/action-log.js";

async function main() {
  console.log("═══════════════════════════════════════════");
  console.log("  Chapter 59: Agent Action Reversal Demo");
  console.log("  Undo / Rollback for Agent Actions");
  console.log("═══════════════════════════════════════════\n");

  const log = new ActionLog();

  // --- Simulate 4 agent actions ---
  console.log("📝 Recording agent actions...\n");

  const action1 = log.record({
    agentId: "copywriter-agent",
    actionType: "publish",
    description: "Published Instagram post about sustainable fashion",
    preState: { postId: null, status: "draft" },
    postState: { postId: "ig-12345", status: "published" },
    reversible: true,
    revertFn: async () => {
      console.log("    🗑️  Deleting Instagram post ig-12345...");
    },
  });

  const action2 = log.record({
    agentId: "content-supervisor",
    actionType: "update_calendar",
    description: "Updated content calendar for next week",
    preState: { monday: "empty", tuesday: "empty" },
    postState: { monday: "Fashion tips", tuesday: "Brand story" },
    reversible: true,
    revertFn: async () => {
      console.log("    📅 Restoring previous calendar entries...");
    },
  });

  const action3 = log.record({
    agentId: "community-agent",
    actionType: "send_email",
    description: "Sent client report email to stakeholders",
    preState: { emailSent: false },
    postState: { emailSent: true, recipients: 5 },
    reversible: false,
    revertFn: null,
  });

  const action4 = log.record({
    agentId: "copywriter-agent",
    actionType: "draft",
    description: "Drafted TikTok caption about morning routines",
    preState: { draftId: null },
    postState: { draftId: "draft-789", content: "Rise and grind..." },
    reversible: true,
    revertFn: async () => {
      console.log("    🗑️  Discarding draft draft-789...");
    },
  });

  // --- Show action log ---
  const actions = log.getHistory();
  for (const a of actions) {
    const icon = a.reversible ? "↩️ " : "🔒";
    console.log(`  ${icon} [${a.agentId}] ${a.description}`);
  }

  // --- Revert action 1 ---
  console.log("\n━━━ Reverting Actions ━━━\n");

  console.log(`  Reverting: "${action1.description}"`);
  const result1 = await log.revert(action1.id);
  console.log(`  ${result1.success ? "✅" : "❌"} ${result1.message}\n`);

  // --- Try to revert irreversible action 3 ---
  console.log(`  Reverting: "${action3.description}"`);
  const result3 = await log.revert(action3.id);
  console.log(`  ${result3.success ? "✅" : "❌"} ${result3.message}\n`);

  // --- Try to revert already-reverted action 1 again ---
  console.log(`  Reverting again: "${action1.description}"`);
  const result1b = await log.revert(action1.id);
  console.log(`  ${result1b.success ? "✅" : "❌"} ${result1b.message}\n`);

  // --- Summary ---
  console.log("━━━ Action Log Summary ━━━\n");
  const summary = log.summary();
  console.log(`  📊 Total actions:  ${summary.totalActions}`);
  console.log(`  ↩️  Reversible:     ${summary.reversibleCount}`);
  console.log(`  ✅ Reverted:       ${summary.revertedCount}`);
  console.log(`  🔒 Irreversible:   ${summary.irreversibleCount}`);

  // --- Filtered history ---
  console.log("\n━━━ Copywriter Actions Only ━━━\n");
  const copywriterActions = log.getHistory({ agentId: "copywriter-agent" });
  for (const a of copywriterActions) {
    const status = a.reverted ? "(reverted)" : "(active)";
    console.log(`  ${a.description} ${status}`);
  }
}

main().catch(console.error);
