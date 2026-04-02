// ============================================
// Chapter 96: Background Job Queue
// File: src/mastra/orchestration/job-queue.ts
// ============================================
//
// Queue agent work for background processing instead of blocking.
// In production you'd use Bull/Redis — this teaches the pattern
// with an in-memory implementation.
//
// KEY CONCEPTS:
// 1. Job queue — FIFO with priority support
// 2. Workers — consume jobs from queue
// 3. Retry logic — failed jobs retry with backoff
// 4. Job lifecycle — queued → processing → completed/failed

// ── Types ──────────────────────────────────────────────────

export type JobStatus =
  | "queued"
  | "processing"
  | "completed"
  | "failed"
  | "retrying";

export interface Job {
  id: string;
  type: string;
  payload: Record<string, unknown>;
  status: JobStatus;
  priority: number; // lower = higher priority
  attempts: number;
  maxAttempts: number;
  result?: unknown;
  error?: string;
  createdAt: number;
  updatedAt: number;
}

export type JobHandler = (
  payload: Record<string, unknown>,
) => Promise<unknown>;

export interface JobStats {
  queued: number;
  processing: number;
  completed: number;
  failed: number;
}

// ── JobQueue ───────────────────────────────────────────────

export class JobQueue {
  private jobs: Job[] = [];
  private handlers = new Map<string, JobHandler>();
  private processing = false;

  /** Register a handler for a specific job type. */
  registerHandler(jobType: string, handler: JobHandler): void {
    this.handlers.set(jobType, handler);
  }

  /** Add a job to the queue. */
  enqueue(
    type: string,
    payload: Record<string, unknown>,
    opts?: { priority?: number; maxAttempts?: number },
  ): Job {
    const job: Job = {
      id: `job-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      type,
      payload,
      status: "queued",
      priority: opts?.priority ?? 5,
      attempts: 0,
      maxAttempts: opts?.maxAttempts ?? 3,
      createdAt: Date.now(),
      updatedAt: Date.now(),
    };
    this.jobs.push(job);
    return job;
  }

  /** Process the next queued job (highest priority first). */
  async processNext(): Promise<Job | null> {
    const queued = this.jobs
      .filter((j) => j.status === "queued" || j.status === "retrying")
      .sort((a, b) => a.priority - b.priority);

    const job = queued[0];
    if (!job) return null;

    const handler = this.handlers.get(job.type);
    if (!handler) {
      job.status = "failed";
      job.error = `No handler registered for job type: ${job.type}`;
      job.updatedAt = Date.now();
      return job;
    }

    job.status = "processing";
    job.attempts++;
    job.updatedAt = Date.now();

    try {
      job.result = await handler(job.payload);
      job.status = "completed";
      job.updatedAt = Date.now();
    } catch (err) {
      if (job.attempts < job.maxAttempts) {
        job.status = "retrying";
        job.error = err instanceof Error ? err.message : String(err);
      } else {
        job.status = "failed";
        job.error = err instanceof Error ? err.message : String(err);
      }
      job.updatedAt = Date.now();
    }

    return job;
  }

  /** Process all queued jobs until the queue is empty. */
  async processAll(): Promise<{ completed: number; failed: number }> {
    let completed = 0;
    let failed = 0;

    while (true) {
      const job = await this.processNext();
      if (!job) break;

      if (job.status === "completed") completed++;
      else if (job.status === "failed") failed++;
      // retrying jobs will be picked up in the next iteration
    }

    return { completed, failed };
  }

  /** Get a single job by ID. */
  getJob(id: string): Job | null {
    return this.jobs.find((j) => j.id === id) ?? null;
  }

  /** Get jobs with optional status/type filter. */
  getJobs(filter?: { status?: JobStatus; type?: string }): Job[] {
    if (!filter) return [...this.jobs];
    return this.jobs.filter((j) => {
      if (filter.status && j.status !== filter.status) return false;
      if (filter.type && j.type !== filter.type) return false;
      return true;
    });
  }

  /** Get queue statistics. */
  getStats(): JobStats {
    return {
      queued: this.jobs.filter((j) => j.status === "queued").length,
      processing: this.jobs.filter((j) => j.status === "processing").length,
      completed: this.jobs.filter((j) => j.status === "completed").length,
      failed: this.jobs.filter((j) => j.status === "failed").length,
    };
  }
}
