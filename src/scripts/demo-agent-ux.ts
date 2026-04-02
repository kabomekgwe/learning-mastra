// ============================================
// Chapter 73: Agentic UX Patterns Demo
// File: src/scripts/demo-agent-ux.ts
// ============================================
//
// Demonstrates thought logging, action timelines, and autonomy
// levels for transparent agentic interfaces.
//
// Usage: npx tsx src/scripts/demo-agent-ux.ts

import { AgentUXController } from "../mastra/orchestration/agent-ux.js";

async function main() {
  console.log("═══════════════════════════════════════════");
  console.log("  Chapter 73: Agentic UX Patterns");
  console.log("  Thought Logs, Timelines & Autonomy Dial");
  console.log("═══════════════════════════════════════════\n");

  // --- Step 1: Create controller with auto_with_review ---
  console.log('1. Mode: "auto_with_review" (publish & send_email need approval)\n');

  const ux = new AgentUXController({
    autonomyLevel: "auto_with_review",
    requireApprovalFor: ["publish", "send_email"],
    showThoughtLog: true,
    maxAutoActionsPerSession: 10,
  });

  // --- Step 2: Simulate agent session ---
  console.log("2. Simulating agent session:\n");

  ux.recordThought("User wants Instagram content about yoga");
  ux.recordThought("Researching trending yoga hashtags", "search_trends");

  const draft = ux.proposeAction("content-agent", "draft_caption");
  console.log(`  draft_caption  -> ${draft.status} (auto-approved, not in approval list)`);

  const publish = ux.proposeAction("content-agent", "publish");
  console.log(`  publish        -> ${publish.status} (requires approval)`);

  // User approves publish
  ux.approveAction(publish.id);
  console.log(`  publish        -> approved by user`);

  const email = ux.proposeAction("content-agent", "send_email");
  console.log(`  send_email     -> ${email.status} (requires approval)`);

  // User rejects email
  ux.rejectAction(email.id);
  console.log(`  send_email     -> rejected by user`);

  // --- Step 3: Show thought log ---
  console.log("\n3. Thought Log:\n");
  console.log(ux.formatThoughtLogForDisplay().split("\n").map((l) => `  ${l}`).join("\n"));

  // --- Step 4: Show timeline ---
  console.log("\n4. Action Timeline:\n");
  for (const entry of ux.getTimeline()) {
    console.log(
      `  [${entry.status.padEnd(16)}] ${entry.action.padEnd(16)} ` +
      `(approval required: ${entry.requiresApproval})`
    );
  }

  // --- Step 5: Manual mode ---
  console.log('\n5. Mode: "manual" — all actions need approval:\n');

  const manualUx = new AgentUXController({
    autonomyLevel: "manual",
    requireApprovalFor: [],
    showThoughtLog: true,
    maxAutoActionsPerSession: 0,
  });

  const a1 = manualUx.proposeAction("content-agent", "draft_caption");
  const a2 = manualUx.proposeAction("content-agent", "publish");
  console.log(`  draft_caption  -> ${a1.status}`);
  console.log(`  publish        -> ${a2.status}`);

  // --- Step 6: Fully autonomous mode ---
  console.log('\n6. Mode: "fully_autonomous" — all auto-approved:\n');

  const autoUx = new AgentUXController({
    autonomyLevel: "fully_autonomous",
    requireApprovalFor: ["publish", "send_email"],
    showThoughtLog: false,
    maxAutoActionsPerSession: 100,
  });

  const b1 = autoUx.proposeAction("content-agent", "draft_caption");
  const b2 = autoUx.proposeAction("content-agent", "publish");
  const b3 = autoUx.proposeAction("content-agent", "send_email");
  console.log(`  draft_caption  -> ${b1.status}`);
  console.log(`  publish        -> ${b2.status}`);
  console.log(`  send_email     -> ${b3.status}`);
}

main().catch(console.error);
