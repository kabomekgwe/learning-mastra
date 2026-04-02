// ============================================
// Chapter 65: Sandboxed Tool Execution Demo
// File: src/scripts/demo-sandbox.ts
// ============================================
//
// Demonstrates permission-scoped tool execution with rate limiting,
// tenant isolation, and audit logging.
//
// Usage: npx tsx src/scripts/demo-sandbox.ts

import { ToolSandbox, SandboxPermission } from "../mastra/safety/sandbox.js";

async function main() {
  console.log("═══════════════════════════════════════════");
  console.log("  Chapter 65: Sandboxed Tool Execution");
  console.log("  Permission Boundaries & Audit Logging");
  console.log("═══════════════════════════════════════════\n");

  // Create sandbox with tool permissions
  const permissions = new Map<string, SandboxPermission>();
  permissions.set("post-tool", {
    allowedActions: ["post:instagram", "post:twitter"],
    deniedActions: ["post:competitor"],
    maxExecutionsPerHour: 5,
    tenantId: "brand-fitlife",
  });
  permissions.set("analytics-tool", {
    allowedActions: ["read:metrics"],
    deniedActions: [],
    maxExecutionsPerHour: 20,
    tenantId: "brand-fitlife",
  });

  const sandbox = new ToolSandbox({
    permissions,
    onViolation: (entry) => {
      console.log(`  🚨 Violation callback: ${entry.toolId} — ${entry.reason}`);
    },
  });

  // Scenario 1: Post to Instagram as fitlife (allowed)
  console.log("🧪 Scenario 1: Post to Instagram as brand-fitlife\n");
  try {
    const result = await sandbox.wrap(
      "post-tool",
      "post:instagram",
      "brand-fitlife",
      async () => "Posted: 'New workout gear drop!' to Instagram"
    );
    console.log(`  ✅ ${result}\n`);
  } catch (err: any) {
    console.log(`  ❌ ${err.message}\n`);
  }

  // Scenario 2: Post to competitor account (denied — explicit deny)
  console.log("🧪 Scenario 2: Post to competitor account\n");
  try {
    await sandbox.wrap(
      "post-tool",
      "post:competitor",
      "brand-fitlife",
      async () => "This should not execute"
    );
  } catch (err: any) {
    console.log(`  ❌ ${err.message}\n`);
  }

  // Scenario 3: Post as different tenant (denied — wrong tenant)
  console.log("🧪 Scenario 3: Post as wrong tenant\n");
  try {
    await sandbox.wrap(
      "post-tool",
      "post:instagram",
      "brand-rivalgym",
      async () => "This should not execute"
    );
  } catch (err: any) {
    console.log(`  ❌ ${err.message}\n`);
  }

  // Scenario 4: Exceed rate limit (post 5 more times, 6th should fail)
  console.log("🧪 Scenario 4: Rate limit test (5 per hour)\n");
  // Already have 1 execution from scenario 1
  for (let i = 2; i <= 6; i++) {
    try {
      await sandbox.wrap(
        "post-tool",
        "post:twitter",
        "brand-fitlife",
        async () => `Post #${i}`
      );
      console.log(`  ✅ Post #${i} succeeded`);
    } catch (err: any) {
      console.log(`  ❌ Post #${i} denied: ${err.message}`);
    }
  }

  // Show audit log
  console.log("\n\n📋 Full Audit Log:\n");
  console.log(
    "  Tool            | Action           | Tenant          | Allowed | Reason"
  );
  console.log("  " + "─".repeat(90));
  for (const entry of sandbox.getAuditLog()) {
    console.log(
      `  ${entry.toolId.padEnd(17)} | ${entry.action.padEnd(16)} | ${entry.tenantId.padEnd(15)} | ${entry.allowed ? "  ✅   " : "  ❌   "} | ${entry.reason}`
    );
  }

  // Show violations only
  const violations = sandbox.getViolations();
  console.log(`\n🚫 Total violations: ${violations.length}`);
  for (const v of violations) {
    console.log(`  - ${v.toolId} / ${v.action}: ${v.reason}`);
  }

  console.log("\n✅ Sandboxed tool execution demo complete.\n");
}

main().catch(console.error);
