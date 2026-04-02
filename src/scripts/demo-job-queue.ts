// ============================================
// Chapter 96: Background Job Queue Demo
// File: src/scripts/demo-job-queue.ts
// ============================================
//
// Demonstrates background job processing with priority queuing,
// retry logic, and job lifecycle tracking.
//
// Usage: npx tsx src/scripts/demo-job-queue.ts

import { mastra } from "../mastra/index.js";
import { JobQueue, type Job } from "../mastra/orchestration/job-queue.js";

function printJob(job: Job): void {
  console.log(
    `   [${job.status.toUpperCase().padEnd(10)}] ` +
      `priority=${job.priority} attempts=${job.attempts}/${job.maxAttempts} ` +
      `type="${job.type}"`,
  );
  if (job.result) console.log(`     result: ${String(job.result).slice(0, 80)}...`);
  if (job.error) console.log(`     error: ${job.error}`);
}

async function main() {
  console.log("═══════════════════════════════════════════");
  console.log("  Chapter 96: Background Job Queue Demo");
  console.log("  Priority Queuing & Retry Logic");
  console.log("═══════════════════════════════════════════\n");

  const queue = new JobQueue();

  // ── 1. Register handlers ──────────────────────────────────

  console.log("1. Registering job handlers...\n");

  queue.registerHandler("generate-content", async (payload) => {
    const agent = mastra.getAgent("copywriter-agent");
    const result = await agent.generate(
      `Write a short Instagram caption about: ${payload.topic}`,
    );
    return result.text;
  });

  queue.registerHandler("analyze-engagement", async (payload) => {
    // Simulated analysis
    const score = Math.random() * 0.4 + 0.6;
    return `Engagement score for "${payload.postId}": ${(score * 100).toFixed(1)}%`;
  });

  let sendReportAttempt = 0;
  queue.registerHandler("send-report", async (payload) => {
    sendReportAttempt++;
    if (sendReportAttempt === 1) {
      throw new Error("Email service temporarily unavailable");
    }
    return `Report sent to ${payload.recipient}`;
  });

  console.log("   Registered: generate-content, analyze-engagement, send-report\n");

  // ── 2. Enqueue jobs with different priorities ─────────────

  console.log("2. Enqueueing 5 jobs with different priorities...\n");

  queue.enqueue("generate-content", { topic: "AI trends in 2026" }, { priority: 3 });
  queue.enqueue("analyze-engagement", { postId: "post-abc-123" }, { priority: 5 });
  queue.enqueue("send-report", { recipient: "team@agency.com" }, { priority: 2, maxAttempts: 3 });
  queue.enqueue("generate-content", { topic: "sustainable fashion" }, { priority: 4 });
  queue.enqueue("analyze-engagement", { postId: "post-xyz-789" }, { priority: 1 });

  const statsBefore = queue.getStats();
  console.log(`   Queue stats: ${statsBefore.queued} queued, ${statsBefore.completed} completed, ${statsBefore.failed} failed\n`);

  // ── 3. Process all jobs ───────────────────────────────────

  console.log("3. Processing all jobs...\n");

  const results = await queue.processAll();

  console.log(`   Completed: ${results.completed}`);
  console.log(`   Failed:    ${results.failed}\n`);

  // ── 4. Show job lifecycle ─────────────────────────────────

  console.log("4. Job lifecycle results:\n");

  const allJobs = queue.getJobs();
  for (const job of allJobs) {
    printJob(job);
  }

  // ── 5. Final stats ────────────────────────────────────────

  console.log("\n5. Final queue statistics:\n");
  const statsAfter = queue.getStats();
  console.log(`   Queued:     ${statsAfter.queued}`);
  console.log(`   Processing: ${statsAfter.processing}`);
  console.log(`   Completed:  ${statsAfter.completed}`);
  console.log(`   Failed:     ${statsAfter.failed}`);
  console.log("\nDone.");
}

main().catch(console.error);
