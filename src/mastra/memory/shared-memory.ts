// ============================================
// Chapter 64: Cross-Agent Shared Memory
// File: src/mastra/memory/shared-memory.ts
// ============================================
//
// Namespaced shared memory with per-agent access control.
// Brand context captured by one agent is automatically available
// to all authorized agents.
//
// KEY CONCEPTS:
// 1. Namespaces — typed memory domains (brand-profile, trending-topics, etc.)
// 2. Access control — read/write permissions per agent
// 3. Pub/sub — agents subscribe to namespace updates
// 4. Typed schemas — each namespace has a defined data shape

export type Permission = "read" | "write" | "readwrite";

export interface NamespaceConfig {
  name: string;
  description: string;
}

export interface NamespaceEntry {
  namespace: string;
  key: string;
  value: string;
  updatedBy: string;
  updatedAt: number;
}

export type UpdateListener = (entry: NamespaceEntry) => void;

export class SharedMemory {
  private namespaces: Map<string, Map<string, NamespaceEntry>> = new Map();
  private permissions: Map<string, Map<string, Permission>> = new Map();
  private listeners: Map<string, UpdateListener[]> = new Map();

  /**
   * Create a new namespace for shared data.
   */
  createNamespace(config: NamespaceConfig): void {
    if (this.namespaces.has(config.name)) {
      throw new Error(`Namespace "${config.name}" already exists`);
    }
    this.namespaces.set(config.name, new Map());
    this.permissions.set(config.name, new Map());
    this.listeners.set(config.name, []);
  }

  /**
   * Grant an agent access to a namespace.
   */
  grantAccess(namespace: string, agentId: string, permission: Permission): void {
    const nsPerms = this.permissions.get(namespace);
    if (!nsPerms) throw new Error(`Namespace "${namespace}" not found`);
    nsPerms.set(agentId, permission);
  }

  /**
   * Write a key-value pair into a namespace. Requires write or readwrite permission.
   */
  write(namespace: string, key: string, value: string, agentId: string): void {
    this.assertPermission(namespace, agentId, "write");

    const ns = this.namespaces.get(namespace)!;
    const entry: NamespaceEntry = {
      namespace,
      key,
      value,
      updatedBy: agentId,
      updatedAt: Date.now(),
    };
    ns.set(key, entry);

    // Notify subscribers
    const nsListeners = this.listeners.get(namespace) || [];
    for (const listener of nsListeners) {
      listener(entry);
    }
  }

  /**
   * Read from a namespace. If key is provided, returns a single entry.
   * Otherwise returns all entries. Requires read or readwrite permission.
   */
  read(
    namespace: string,
    key?: string,
    agentId?: string
  ): NamespaceEntry | NamespaceEntry[] {
    if (agentId) this.assertPermission(namespace, agentId, "read");

    const ns = this.namespaces.get(namespace);
    if (!ns) throw new Error(`Namespace "${namespace}" not found`);

    if (key) {
      const entry = ns.get(key);
      if (!entry) throw new Error(`Key "${key}" not found in "${namespace}"`);
      return entry;
    }

    return Array.from(ns.values());
  }

  /**
   * Subscribe to updates in a namespace.
   */
  subscribe(namespace: string, listener: UpdateListener): void {
    const nsListeners = this.listeners.get(namespace);
    if (!nsListeners) throw new Error(`Namespace "${namespace}" not found`);
    nsListeners.push(listener);
  }

  /**
   * Get all namespaces an agent has any access to.
   */
  getAccessibleNamespaces(agentId: string): string[] {
    const accessible: string[] = [];
    for (const [ns, perms] of this.permissions) {
      if (perms.has(agentId)) accessible.push(ns);
    }
    return accessible;
  }

  /**
   * Build a formatted context string of all readable data for an agent.
   * Suitable for injection into agent system prompts.
   */
  buildContextForAgent(agentId: string): string {
    const sections: string[] = [];

    for (const [nsName, nsData] of this.namespaces) {
      const perm = this.permissions.get(nsName)?.get(agentId);
      if (!perm || perm === "write") continue; // need read or readwrite

      const entries = Array.from(nsData.values());
      if (entries.length === 0) continue;

      const lines = entries.map((e) => `  - ${e.key}: ${e.value}`).join("\n");
      sections.push(`[${nsName}]\n${lines}`);
    }

    if (sections.length === 0) return "No shared memory available.";
    return `=== Shared Memory Context ===\n${sections.join("\n\n")}`;
  }

  /**
   * Check if an agent has the required permission level.
   */
  private assertPermission(
    namespace: string,
    agentId: string,
    required: "read" | "write"
  ): void {
    const nsPerms = this.permissions.get(namespace);
    if (!nsPerms) throw new Error(`Namespace "${namespace}" not found`);

    const perm = nsPerms.get(agentId);
    if (!perm) {
      throw new Error(`Agent "${agentId}" has no access to "${namespace}"`);
    }

    const canRead = perm === "read" || perm === "readwrite";
    const canWrite = perm === "write" || perm === "readwrite";

    if (required === "read" && !canRead) {
      throw new Error(`Agent "${agentId}" cannot read from "${namespace}"`);
    }
    if (required === "write" && !canWrite) {
      throw new Error(`Agent "${agentId}" cannot write to "${namespace}"`);
    }
  }
}

/** Singleton shared memory instance for the agency. */
export const sharedMemory = new SharedMemory();
