// ============================================
// Chapter 97: Database-Backed State
// File: src/mastra/orchestration/persistent-state.ts
// ============================================
//
// Migrate in-memory Maps to a persistent key-value store.
// In production use PostgreSQL — this teaches the pattern
// with a file-based JSON store.
//
// KEY CONCEPTS:
// 1. State persistence — survive server restarts
// 2. Namespaced storage — separate state per feature
// 3. Atomic operations — read-modify-write safely
// 4. TTL support — auto-expire stale entries

import { readFileSync, writeFileSync, mkdirSync, existsSync } from "node:fs";
import { dirname } from "node:path";

// ── Types ──────────────────────────────────────────────────

export interface StateEntry<T = unknown> {
  key: string;
  namespace: string;
  value: T;
  createdAt: number;
  updatedAt: number;
  expiresAt?: number;
}

// ── PersistentState ────────────────────────────────────────

export class PersistentState {
  private state = new Map<string, StateEntry>();
  private filePath: string;

  constructor(filePath?: string) {
    this.filePath = filePath ?? "./data/agent-state.json";
    this.load();
  }

  /** Compose the internal key from namespace + key. */
  private composeKey(namespace: string, key: string): string {
    return `${namespace}::${key}`;
  }

  /** Set a value in the store with optional TTL. */
  set<T>(namespace: string, key: string, value: T, ttlMs?: number): void {
    const now = Date.now();
    const composedKey = this.composeKey(namespace, key);
    const existing = this.state.get(composedKey);

    const entry: StateEntry<T> = {
      key,
      namespace,
      value,
      createdAt: existing?.createdAt ?? now,
      updatedAt: now,
      expiresAt: ttlMs ? now + ttlMs : undefined,
    };

    this.state.set(composedKey, entry as StateEntry);
    this.persist();
  }

  /** Get a value, returning null if expired or missing. */
  get<T>(namespace: string, key: string): T | null {
    const composedKey = this.composeKey(namespace, key);
    const entry = this.state.get(composedKey);

    if (!entry) return null;

    if (entry.expiresAt && Date.now() > entry.expiresAt) {
      this.state.delete(composedKey);
      this.persist();
      return null;
    }

    return entry.value as T;
  }

  /** Delete an entry, returning true if it existed. */
  delete(namespace: string, key: string): boolean {
    const composedKey = this.composeKey(namespace, key);
    const existed = this.state.delete(composedKey);
    if (existed) this.persist();
    return existed;
  }

  /** List all entries in a namespace (excluding expired). */
  list(namespace: string): StateEntry[] {
    const now = Date.now();
    const entries: StateEntry[] = [];

    for (const entry of this.state.values()) {
      if (entry.namespace !== namespace) continue;
      if (entry.expiresAt && now > entry.expiresAt) continue;
      entries.push(entry);
    }

    return entries;
  }

  /** Clear all entries in a namespace. Returns count deleted. */
  clear(namespace: string): number {
    let count = 0;
    for (const [composedKey, entry] of this.state.entries()) {
      if (entry.namespace === namespace) {
        this.state.delete(composedKey);
        count++;
      }
    }
    if (count > 0) this.persist();
    return count;
  }

  /** Remove all expired entries. Returns count cleaned. */
  cleanup(): number {
    const now = Date.now();
    let count = 0;

    for (const [composedKey, entry] of this.state.entries()) {
      if (entry.expiresAt && now > entry.expiresAt) {
        this.state.delete(composedKey);
        count++;
      }
    }

    if (count > 0) this.persist();
    return count;
  }

  /** Persist state to the JSON file. */
  private persist(): void {
    const dir = dirname(this.filePath);
    if (!existsSync(dir)) {
      mkdirSync(dir, { recursive: true });
    }

    const data = Object.fromEntries(this.state.entries());
    writeFileSync(this.filePath, JSON.stringify(data, null, 2), "utf-8");
  }

  /** Load state from the JSON file. */
  private load(): void {
    if (!existsSync(this.filePath)) return;

    try {
      const raw = readFileSync(this.filePath, "utf-8");
      const data = JSON.parse(raw) as Record<string, StateEntry>;
      this.state = new Map(Object.entries(data));
    } catch {
      // Corrupted file — start fresh
      this.state = new Map();
    }
  }
}
