// ============================================
// Chapter 63: Memory Pruning Demo
// File: src/scripts/demo-pruning.ts
// ============================================
//
// Creates 10 sample memory entries with varying ages, access counts,
// and categories. Runs the pruner and shows scored results.
//
// Usage: npx tsx src/scripts/demo-pruning.ts

import { MemoryPruner, MemoryEntry } from "../mastra/memory/pruning.js";

const DAY_MS = 24 * 60 * 60 * 1000;

async function main() {
  console.log("═══════════════════════════════════════════");
  console.log("  Chapter 63: Memory Pruning Demo");
  console.log("  Relevance Scoring & Stale Memory Removal");
  console.log("═══════════════════════════════════════════\n");

  const now = Date.now();

  // 10 sample entries with varying characteristics
  const entries: MemoryEntry[] = [
    // Recent, frequently accessed — should KEEP
    {
      id: "e1",
      content: "Brand voice is casual and energetic",
      category: "brand-voice",
      createdAt: now - 5 * DAY_MS,
      lastAccessedAt: now - 1 * DAY_MS,
      accessCount: 15,
      pinned: false,
    },
    {
      id: "e2",
      content: "Target audience: Gen Z fitness enthusiasts",
      category: "audience",
      createdAt: now - 10 * DAY_MS,
      lastAccessedAt: now - 2 * DAY_MS,
      accessCount: 12,
      pinned: false,
    },
    {
      id: "e3",
      content: "Instagram posting schedule: MWF at 9am",
      category: "schedule",
      createdAt: now - 3 * DAY_MS,
      lastAccessedAt: now - 1 * DAY_MS,
      accessCount: 8,
      pinned: false,
    },
    // Old, rarely accessed — should PRUNE
    {
      id: "e4",
      content: "Old campaign hashtag #SummerVibes2024",
      category: "hashtags",
      createdAt: now - 120 * DAY_MS,
      lastAccessedAt: now - 100 * DAY_MS,
      accessCount: 1,
      pinned: false,
    },
    {
      id: "e5",
      content: "Deprecated brand color: #FF5733",
      category: "brand-voice",
      createdAt: now - 150 * DAY_MS,
      lastAccessedAt: now - 130 * DAY_MS,
      accessCount: 0,
      pinned: false,
    },
    {
      id: "e6",
      content: "Q1 campaign brief notes — outdated",
      category: "brand-voice",
      createdAt: now - 100 * DAY_MS,
      lastAccessedAt: now - 95 * DAY_MS,
      accessCount: 2,
      pinned: false,
    },
    // Medium age — borderline
    {
      id: "e7",
      content: "Competitor analysis from last month",
      category: "competitors",
      createdAt: now - 40 * DAY_MS,
      lastAccessedAt: now - 30 * DAY_MS,
      accessCount: 4,
      pinned: false,
    },
    {
      id: "e8",
      content: "Content pillar: wellness tips",
      category: "brand-voice",
      createdAt: now - 50 * DAY_MS,
      lastAccessedAt: now - 20 * DAY_MS,
      accessCount: 5,
      pinned: false,
    },
    // Old but pinned — should KEEP
    {
      id: "e9",
      content: "CORE VALUE: Never disparage competitors publicly",
      category: "values",
      createdAt: now - 200 * DAY_MS,
      lastAccessedAt: now - 180 * DAY_MS,
      accessCount: 1,
      pinned: true,
    },
    // Recent, niche category — should KEEP (high uniqueness)
    {
      id: "e10",
      content: "Legal disclaimer for health claims",
      category: "legal",
      createdAt: now - 7 * DAY_MS,
      lastAccessedAt: now - 2 * DAY_MS,
      accessCount: 3,
      pinned: false,
    },
  ];

  const pruner = new MemoryPruner();

  // Score each entry
  console.log("📊 Scoring all memory entries:\n");
  console.log(
    "  ID    | Score | Category     | Access | Age (days) | Content"
  );
  console.log("  " + "─".repeat(80));

  for (const entry of entries) {
    const score = pruner.scoreEntry(entry, entries);
    const ageDays = Math.round((now - entry.lastAccessedAt) / DAY_MS);
    const pin = entry.pinned ? " 📌" : "";
    console.log(
      `  ${entry.id.padEnd(5)} | ${score.toFixed(2)}  | ${entry.category.padEnd(12)} | ${String(entry.accessCount).padEnd(6)} | ${String(ageDays).padEnd(10)} | ${entry.content.slice(0, 40)}${pin}`
    );
  }

  // Run pruning
  console.log("\n\n🔪 Running pruner (threshold: 0.3)...\n");
  const result = pruner.prune(entries);

  console.log(`  📦 Total entries:  ${result.totalEntries}`);
  console.log(`  ✅ Kept:           ${result.keptCount}`);
  console.log(`  📌 Pinned (safe):  ${result.pinnedCount}`);
  console.log(`  🗑️  Pruned:         ${result.prunedCount}`);

  if (result.prunedEntries.length > 0) {
    console.log("\n  Pruned entries (archived, not deleted):");
    for (const entry of result.prunedEntries) {
      console.log(`    ❌ ${entry.id}: ${entry.content.slice(0, 50)}`);
    }
  }

  console.log("\n✅ Memory pruning complete — stale entries archived.\n");
}

main().catch(console.error);
