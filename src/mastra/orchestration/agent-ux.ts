// ============================================
// Chapter 73: Agentic UX Patterns
// File: src/mastra/orchestration/agent-ux.ts
// ============================================
//
// Design patterns for interfaces where agents take autonomous actions.
// Glass box transparency, action timelines, autonomy controls.
//
// KEY CONCEPTS:
// 1. Thought log — visible reasoning trace for user trust
// 2. Action timeline — chronological record of what agent did
// 3. Autonomy dial — configurable from manual to fully autonomous
// 4. Confirmation gates — require approval before irreversible actions

export type AutonomyLevel =
  | "manual"
  | "suggest"
  | "auto_with_review"
  | "fully_autonomous";

export interface ThoughtStep {
  step: number;
  thought: string;
  action?: string;
  result?: string;
  timestamp: number;
}

export interface ActionTimelineEntry {
  id: string;
  agentId: string;
  action: string;
  status: "pending_approval" | "approved" | "executed" | "rejected" | "undone";
  requiresApproval: boolean;
  timestamp: number;
}

export interface AgentUXConfig {
  autonomyLevel: AutonomyLevel;
  requireApprovalFor: string[]; // action types needing approval
  showThoughtLog: boolean;
  maxAutoActionsPerSession: number;
}

/**
 * Controls agent UX: thought logging, action timelines,
 * and autonomy-level gating for user trust and transparency.
 */
export class AgentUXController {
  private thoughtLog: ThoughtStep[] = [];
  private timeline: ActionTimelineEntry[] = [];
  private config: AgentUXConfig;
  private autoActionCount = 0;

  constructor(config: AgentUXConfig) {
    this.config = config;
  }

  /**
   * Record a reasoning step in the thought log.
   */
  recordThought(thought: string, action?: string): ThoughtStep {
    const step: ThoughtStep = {
      step: this.thoughtLog.length + 1,
      thought,
      action,
      timestamp: Date.now(),
    };
    this.thoughtLog.push(step);
    return step;
  }

  /**
   * Propose an action. Autonomy level determines whether it needs approval.
   */
  proposeAction(agentId: string, action: string): ActionTimelineEntry {
    const needsApproval = this.resolveApproval(action);

    const entry: ActionTimelineEntry = {
      id: `action-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      agentId,
      action,
      status: needsApproval ? "pending_approval" : "approved",
      requiresApproval: needsApproval,
      timestamp: Date.now(),
    };

    if (!needsApproval) {
      this.autoActionCount++;
    }

    this.timeline.push(entry);
    return entry;
  }

  /**
   * Approve a pending action.
   */
  approveAction(actionId: string): void {
    const entry = this.timeline.find((e) => e.id === actionId);
    if (entry && entry.status === "pending_approval") {
      entry.status = "approved";
    }
  }

  /**
   * Reject a pending action.
   */
  rejectAction(actionId: string): void {
    const entry = this.timeline.find((e) => e.id === actionId);
    if (entry && entry.status === "pending_approval") {
      entry.status = "rejected";
    }
  }

  /**
   * Get the full thought log.
   */
  getThoughtLog(): ThoughtStep[] {
    return [...this.thoughtLog];
  }

  /**
   * Get timeline entries with optional status filter.
   */
  getTimeline(filter?: { status?: string }): ActionTimelineEntry[] {
    if (!filter?.status) return [...this.timeline];
    return this.timeline.filter((e) => e.status === filter.status);
  }

  /**
   * Pretty-print the thought log for display.
   */
  formatThoughtLogForDisplay(): string {
    if (this.thoughtLog.length === 0) return "(no thoughts recorded)";

    return this.thoughtLog
      .map((s) => {
        let line = `Step ${s.step}: ${s.thought}`;
        if (s.action) line += `\n  -> Action: ${s.action}`;
        if (s.result) line += `\n  -> Result: ${s.result}`;
        return line;
      })
      .join("\n");
  }

  /** Determine if an action requires approval based on config. */
  private resolveApproval(action: string): boolean {
    switch (this.config.autonomyLevel) {
      case "manual":
      case "suggest":
        return true;
      case "auto_with_review":
        return this.config.requireApprovalFor.includes(action);
      case "fully_autonomous":
        return false;
    }
  }
}
