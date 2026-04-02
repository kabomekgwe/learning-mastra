// ============================================
// Chapter 49: Blackboard - Shared Agent Workspace
// File: src/mastra/orchestration/blackboard.ts
// ============================================
//
// A structured shared state that agents read/write asynchronously.
// A controller decides which agent acts next based on blackboard contents.
// Enables non-linear, emergent campaign coordination.
//
// KEY CONCEPTS:
// 1. Blackboard — shared state store, any agent can read/write
// 2. Entries — typed items with author, timestamp, and category
// 3. Controller — reads state, triggers appropriate agents
// 4. Reactive — agents respond to entries from other agents

import { randomUUID } from "crypto";

// --- Types ---

export type BlackboardCategory =
  | "trend"
  | "content"
  | "review"
  | "schedule"
  | "insight"
  | "alert";

export interface BlackboardEntry {
  id: string;
  agentId: string;
  category: BlackboardCategory;
  data: string;
  timestamp: number;
  metadata?: Record<string, string>;
}

export type BlackboardListener = (entry: BlackboardEntry) => void;

// --- Blackboard ---

/**
 * Shared workspace that multiple agents can read from and write to.
 * Listeners are notified per-category when new entries arrive.
 */
export class Blackboard {
  private entries: BlackboardEntry[] = [];
  private listeners: Map<string, BlackboardListener[]> = new Map();

  /** Write an entry and notify category listeners. */
  write(
    entry: Omit<BlackboardEntry, "id" | "timestamp">
  ): BlackboardEntry {
    const full: BlackboardEntry = {
      ...entry,
      id: randomUUID(),
      timestamp: Date.now(),
    };
    this.entries.push(full);

    const categoryListeners = this.listeners.get(full.category) ?? [];
    for (const listener of categoryListeners) {
      listener(full);
    }

    return full;
  }

  /** Read entries with optional filters, sorted newest-first. */
  read(filter?: {
    category?: string;
    agentId?: string;
    since?: number;
  }): BlackboardEntry[] {
    let result = [...this.entries];

    if (filter?.category) {
      result = result.filter((e) => e.category === filter.category);
    }
    if (filter?.agentId) {
      result = result.filter((e) => e.agentId === filter.agentId);
    }
    if (filter?.since != null) {
      const since = filter.since;
      result = result.filter((e) => e.timestamp >= since);
    }

    return result.sort((a, b) => b.timestamp - a.timestamp);
  }

  /** Get the most recent entry, optionally filtered by category. */
  latest(category?: string): BlackboardEntry | null {
    const filtered = category
      ? this.entries.filter((e) => e.category === category)
      : this.entries;

    if (filtered.length === 0) return null;
    return filtered.reduce((a, b) => (a.timestamp > b.timestamp ? a : b));
  }

  /** Subscribe to entries of a specific category. */
  subscribe(category: string, listener: BlackboardListener): void {
    const existing = this.listeners.get(category) ?? [];
    existing.push(listener);
    this.listeners.set(category, existing);
  }

  /** Remove all entries and listeners. */
  clear(): void {
    this.entries = [];
    this.listeners.clear();
  }

  /** Formatted summary of all entries for agent context injection. */
  summary(): string {
    if (this.entries.length === 0) return "Blackboard is empty.";

    const lines = this.entries
      .sort((a, b) => a.timestamp - b.timestamp)
      .map((e) => {
        const time = new Date(e.timestamp).toISOString();
        return `[${time}] (${e.category}) by ${e.agentId}: ${e.data.slice(0, 200)}`;
      });

    return `Blackboard (${this.entries.length} entries):\n${lines.join("\n")}`;
  }
}

/** Singleton blackboard instance for cross-agent coordination. */
export const blackboard = new Blackboard();
