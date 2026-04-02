// ============================================
// Chapter 63: Memory Pruning
// File: src/mastra/memory/pruning.ts
// ============================================
//
// Score memory entries by relevance and prune stale ones.
// Prevents context bloat from months of accumulated brand data.
//
// KEY CONCEPTS:
// 1. Relevance scoring — recency + frequency + uniqueness
// 2. Threshold pruning — entries below score are archived
// 3. Pinned memories — exempt from pruning
// 4. Archive vs delete — compliance-friendly approach

export interface MemoryEntry {
  id: string;
  content: string;
  category: string;
  createdAt: number;
  lastAccessedAt: number;
  accessCount: number;
  pinned: boolean;
  metadata?: Record<string, string>;
}

export interface PruningConfig {
  recencyWeight: number;
  frequencyWeight: number;
  uniquenessWeight: number;
  threshold: number;
  maxAgeMs: number;
}

export interface PruningResult {
  totalEntries: number;
  prunedCount: number;
  keptCount: number;
  pinnedCount: number;
  prunedEntries: MemoryEntry[];
}

const DEFAULT_CONFIG: PruningConfig = {
  recencyWeight: 0.4,
  frequencyWeight: 0.3,
  uniquenessWeight: 0.3,
  threshold: 0.3,
  maxAgeMs: 90 * 24 * 60 * 60 * 1000, // 90 days
};

export class MemoryPruner {
  private config: PruningConfig;

  constructor(config?: Partial<PruningConfig>) {
    this.config = { ...DEFAULT_CONFIG, ...config };
  }

  /**
   * Score a single entry from 0 to 1 based on recency, frequency, and uniqueness.
   */
  scoreEntry(entry: MemoryEntry, allEntries: MemoryEntry[]): number {
    const now = Date.now();

    // Recency: how recently was it accessed? 1 = just now, 0 = maxAge ago or older
    const age = now - entry.lastAccessedAt;
    const recency = Math.max(0, Math.min(1, 1 - age / this.config.maxAgeMs));

    // Frequency: how often accessed? Capped at 10 accesses = max score
    const frequency = Math.min(entry.accessCount / 10, 1);

    // Uniqueness: rarer categories score higher
    const totalEntries = allEntries.length;
    const sameCategoryCount = allEntries.filter(
      (e) => e.category === entry.category
    ).length;
    const uniqueness = totalEntries > 0 ? 1 - sameCategoryCount / totalEntries : 1;

    return (
      recency * this.config.recencyWeight +
      frequency * this.config.frequencyWeight +
      uniqueness * this.config.uniquenessWeight
    );
  }

  /**
   * Prune entries below the threshold score. Pinned entries are always kept.
   */
  prune(entries: MemoryEntry[]): PruningResult {
    const pinned: MemoryEntry[] = [];
    const kept: MemoryEntry[] = [];
    const pruned: MemoryEntry[] = [];

    for (const entry of entries) {
      if (entry.pinned) {
        pinned.push(entry);
        continue;
      }

      const score = this.scoreEntry(entry, entries);
      if (score < this.config.threshold) {
        pruned.push(entry);
      } else {
        kept.push(entry);
      }
    }

    return {
      totalEntries: entries.length,
      prunedCount: pruned.length,
      keptCount: kept.length + pinned.length,
      pinnedCount: pinned.length,
      prunedEntries: pruned,
    };
  }

  /**
   * Mark an entry as pinned (exempt from pruning).
   */
  pin(entryId: string, entries: MemoryEntry[]): void {
    const entry = entries.find((e) => e.id === entryId);
    if (entry) entry.pinned = true;
  }

  /**
   * Remove pin from an entry, making it eligible for pruning again.
   */
  unpin(entryId: string, entries: MemoryEntry[]): void {
    const entry = entries.find((e) => e.id === entryId);
    if (entry) entry.pinned = false;
  }
}
