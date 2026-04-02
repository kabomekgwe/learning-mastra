// ============================================
// Chapter 65: Sandboxed Tool Execution
// File: src/mastra/safety/sandbox.ts
// ============================================
//
// Tools with side effects run inside permission boundaries.
// Each tool call is scoped to allowed actions, preventing
// cross-tenant contamination or unauthorized operations.
//
// KEY CONCEPTS:
// 1. Permission manifest — what each tool is allowed to do
// 2. Execution boundary — enforce limits before tool runs
// 3. Per-tenant scoping — tools can only affect their tenant's data
// 4. Audit logging — every sandboxed execution recorded

export interface SandboxPermission {
  allowedActions: string[];
  deniedActions: string[];
  maxExecutionsPerHour: number;
  tenantId: string;
}

export interface SandboxAuditEntry {
  toolId: string;
  action: string;
  tenantId: string;
  allowed: boolean;
  reason: string;
  timestamp: number;
}

export interface SandboxConfig {
  permissions: Map<string, SandboxPermission>;
  onViolation?: (entry: SandboxAuditEntry) => void;
}

const ONE_HOUR_MS = 60 * 60 * 1000;

export class ToolSandbox {
  private permissions: Map<string, SandboxPermission>;
  private onViolation?: (entry: SandboxAuditEntry) => void;
  private executionCounts: Map<string, number[]> = new Map();
  private auditLog: SandboxAuditEntry[] = [];

  constructor(config: SandboxConfig) {
    this.permissions = config.permissions;
    this.onViolation = config.onViolation;
  }

  /**
   * Check if a tool can execute a given action for a tenant.
   * Returns allowed/denied with a reason string.
   */
  canExecute(
    toolId: string,
    action: string,
    tenantId: string
  ): { allowed: boolean; reason: string } {
    const perm = this.permissions.get(toolId);

    if (!perm) {
      return { allowed: false, reason: `No permissions defined for tool "${toolId}"` };
    }

    // Tenant scope check
    if (perm.tenantId !== tenantId) {
      return {
        allowed: false,
        reason: `Tenant mismatch: tool scoped to "${perm.tenantId}", got "${tenantId}"`,
      };
    }

    // Explicit deny takes priority
    if (perm.deniedActions.includes(action)) {
      return { allowed: false, reason: `Action "${action}" is explicitly denied` };
    }

    // Check allowed actions
    if (!perm.allowedActions.includes(action)) {
      return { allowed: false, reason: `Action "${action}" is not in allowed list` };
    }

    // Rate limit check
    const now = Date.now();
    const timestamps = this.executionCounts.get(toolId) || [];
    const recentCount = timestamps.filter((t) => now - t < ONE_HOUR_MS).length;
    if (recentCount >= perm.maxExecutionsPerHour) {
      return {
        allowed: false,
        reason: `Rate limit exceeded: ${recentCount}/${perm.maxExecutionsPerHour} per hour`,
      };
    }

    return { allowed: true, reason: "Execution permitted" };
  }

  /**
   * Wrap a function call with sandbox enforcement.
   * Checks permissions, records audit entry, and executes if allowed.
   */
  async wrap<T>(
    toolId: string,
    action: string,
    tenantId: string,
    fn: () => Promise<T>
  ): Promise<T> {
    const check = this.canExecute(toolId, action, tenantId);
    const auditEntry: SandboxAuditEntry = {
      toolId,
      action,
      tenantId,
      allowed: check.allowed,
      reason: check.reason,
      timestamp: Date.now(),
    };
    this.auditLog.push(auditEntry);

    if (!check.allowed) {
      if (this.onViolation) this.onViolation(auditEntry);
      throw new Error(`Sandbox denied: ${check.reason}`);
    }

    // Record execution timestamp for rate limiting
    const timestamps = this.executionCounts.get(toolId) || [];
    timestamps.push(Date.now());
    this.executionCounts.set(toolId, timestamps);

    return fn();
  }

  /**
   * Retrieve the full audit log, optionally filtered by tool or tenant.
   */
  getAuditLog(filter?: {
    toolId?: string;
    tenantId?: string;
  }): SandboxAuditEntry[] {
    if (!filter) return [...this.auditLog];

    return this.auditLog.filter((entry) => {
      if (filter.toolId && entry.toolId !== filter.toolId) return false;
      if (filter.tenantId && entry.tenantId !== filter.tenantId) return false;
      return true;
    });
  }

  /**
   * Get only denied entries from the audit log.
   */
  getViolations(): SandboxAuditEntry[] {
    return this.auditLog.filter((entry) => !entry.allowed);
  }
}
