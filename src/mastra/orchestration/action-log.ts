// ============================================
// Chapter 59: Agent Action Reversal / Undo
// File: src/mastra/orchestration/action-log.ts
// ============================================
//
// Every meaningful agent action is recorded with enough state to
// reverse it. On error, call revertAction() to undo.
//
// KEY CONCEPTS:
// 1. Action log — records pre-action state, action, post-action state
// 2. Revert function — stored per action, called to undo
// 3. Reversibility — not all actions can be undone (flagged)
// 4. Audit trail — complete history for compliance

export interface ActionRecord {
  id: string;
  agentId: string;
  actionType: string;
  description: string;
  preState: unknown;
  postState: unknown;
  revertFn: (() => Promise<void>) | null; // null = irreversible
  reversible: boolean;
  reverted: boolean;
  timestamp: number;
}

export interface ActionLogSummary {
  totalActions: number;
  reversibleCount: number;
  revertedCount: number;
  irreversibleCount: number;
}

/**
 * In-memory action log that tracks agent actions and supports reversal.
 */
export class ActionLog {
  private actions: ActionRecord[] = [];

  /** Record a new action in the log. */
  record(
    action: Omit<ActionRecord, "id" | "timestamp" | "reverted">,
  ): ActionRecord {
    const record: ActionRecord = {
      ...action,
      id: `action-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      timestamp: Date.now(),
      reverted: false,
    };
    this.actions.push(record);
    return record;
  }

  /** Revert an action by calling its revert function. */
  async revert(
    actionId: string,
  ): Promise<{ success: boolean; message: string }> {
    const action = this.actions.find((a) => a.id === actionId);

    if (!action) {
      return { success: false, message: `Action ${actionId} not found` };
    }
    if (action.reverted) {
      return { success: false, message: `Action already reverted` };
    }
    if (!action.reversible || !action.revertFn) {
      return {
        success: false,
        message: `Action "${action.description}" is irreversible`,
      };
    }

    await action.revertFn();
    action.reverted = true;
    return {
      success: true,
      message: `Successfully reverted: ${action.description}`,
    };
  }

  /** Get filtered action history. */
  getHistory(filter?: {
    agentId?: string;
    actionType?: string;
  }): ActionRecord[] {
    if (!filter) return [...this.actions];

    return this.actions.filter((a) => {
      if (filter.agentId && a.agentId !== filter.agentId) return false;
      if (filter.actionType && a.actionType !== filter.actionType) return false;
      return true;
    });
  }

  /** Get a single action by ID. */
  getAction(actionId: string): ActionRecord | null {
    return this.actions.find((a) => a.id === actionId) ?? null;
  }

  /** Summary statistics for the log. */
  summary(): ActionLogSummary {
    return {
      totalActions: this.actions.length,
      reversibleCount: this.actions.filter((a) => a.reversible).length,
      revertedCount: this.actions.filter((a) => a.reverted).length,
      irreversibleCount: this.actions.filter((a) => !a.reversible).length,
    };
  }
}

/** Singleton action log instance. */
export const actionLog = new ActionLog();

/**
 * Helper: wrap an action with automatic logging.
 *
 * Records preState, runs the action, captures postState, and stores revertFn.
 */
export async function withActionLog<T>(
  agentId: string,
  actionType: string,
  description: string,
  preState: unknown,
  action: () => Promise<T>,
  revertFn?: () => Promise<void>,
): Promise<{ result: T; record: ActionRecord }> {
  const result = await action();

  const record = actionLog.record({
    agentId,
    actionType,
    description,
    preState,
    postState: result,
    revertFn: revertFn ?? null,
    reversible: !!revertFn,
  });

  return { result, record };
}
