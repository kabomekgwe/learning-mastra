// ============================================
// Chapter 91: A2A Protocol - Agent-to-Agent Communication
// File: src/mastra/orchestration/a2a-protocol.ts
// ============================================
//
// Implementation of Google's Agent-to-Agent protocol pattern.
// Agents expose capability cards and communicate via standardized
// message envelopes — enabling cross-framework interop.
//
// KEY CONCEPTS:
// 1. Agent Card — JSON describing agent capabilities, endpoint, auth
// 2. Task envelope — standardized message format for delegation
// 3. Discovery — find agents by capability query
// 4. Status tracking — task lifecycle (submitted, working, completed, failed)

import { Agent } from "@mastra/core/agent";

// ── Types ──────────────────────────────────────────────────

export interface AgentCard {
  agentId: string;
  name: string;
  description: string;
  capabilities: string[];
  endpoint: string;
  version: string;
  authRequired: boolean;
}

export type TaskStatus =
  | "submitted"
  | "working"
  | "completed"
  | "failed"
  | "cancelled";

export interface TaskEnvelope {
  taskId: string;
  fromAgentId: string;
  toAgentId: string;
  action: string;
  payload: string;
  status: TaskStatus;
  result?: string;
  createdAt: number;
  updatedAt: number;
}

export interface A2AMessage {
  type: "task_request" | "task_update" | "task_result" | "discovery";
  envelope: TaskEnvelope;
}

// ── A2A Registry ───────────────────────────────────────────

/**
 * Central registry for agent cards and task tracking.
 * Agents register their capabilities; tasks flow through envelopes.
 */
export class A2ARegistry {
  private cards = new Map<string, AgentCard>();
  private tasks = new Map<string, TaskEnvelope>();

  /** Register an agent's capability card. */
  register(card: AgentCard): void {
    this.cards.set(card.agentId, card);
  }

  /** Discover agents that have a specific capability. */
  discover(capability: string): AgentCard[] {
    const results: AgentCard[] = [];
    for (const card of this.cards.values()) {
      if (card.capabilities.some((c) => c.includes(capability))) {
        results.push(card);
      }
    }
    return results;
  }

  /** Submit a task from one agent to another. */
  submitTask(
    fromId: string,
    toId: string,
    action: string,
    payload: string
  ): TaskEnvelope {
    const now = Date.now();
    const envelope: TaskEnvelope = {
      taskId: `task-${now}-${Math.random().toString(36).slice(2, 8)}`,
      fromAgentId: fromId,
      toAgentId: toId,
      action,
      payload,
      status: "submitted",
      createdAt: now,
      updatedAt: now,
    };
    this.tasks.set(envelope.taskId, envelope);
    return envelope;
  }

  /** Update a task's status and optionally its result. */
  updateTask(taskId: string, status: TaskStatus, result?: string): void {
    const task = this.tasks.get(taskId);
    if (!task) throw new Error(`Task "${taskId}" not found`);
    task.status = status;
    task.updatedAt = Date.now();
    if (result !== undefined) task.result = result;
  }

  /** Retrieve a task by ID. */
  getTask(taskId: string): TaskEnvelope | null {
    return this.tasks.get(taskId) ?? null;
  }

  /** Get all tasks where an agent is the sender or receiver. */
  getAgentTasks(agentId: string): TaskEnvelope[] {
    const results: TaskEnvelope[] = [];
    for (const task of this.tasks.values()) {
      if (task.fromAgentId === agentId || task.toAgentId === agentId) {
        results.push(task);
      }
    }
    return results;
  }

  /** Pretty-print an agent card as JSON. */
  formatCard(card: AgentCard): string {
    return JSON.stringify(card, null, 2);
  }
}

// ── A2A Router ─────────────────────────────────────────────

/**
 * Routes tasks to agents for execution.
 * Connects the registry's task envelopes to live Mastra agents.
 */
export class A2ARouter {
  private registry: A2ARegistry;
  private agents: Map<string, Agent>;

  constructor(registry: A2ARegistry, agents: Map<string, Agent>) {
    this.registry = registry;
    this.agents = agents;
  }

  /** Execute a task by routing it to the target agent. */
  async routeTask(task: TaskEnvelope): Promise<TaskEnvelope> {
    this.registry.updateTask(task.taskId, "working");

    const agent = this.agents.get(task.toAgentId);
    if (!agent) {
      this.registry.updateTask(
        task.taskId,
        "failed",
        `Agent "${task.toAgentId}" not found`
      );
      return this.registry.getTask(task.taskId)!;
    }

    try {
      const prompt = `[A2A Task]\nAction: ${task.action}\nFrom: ${task.fromAgentId}\n\n${task.payload}`;
      const result = await agent.generate(prompt);
      this.registry.updateTask(task.taskId, "completed", result.text);
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      this.registry.updateTask(task.taskId, "failed", message);
    }

    return this.registry.getTask(task.taskId)!;
  }
}
