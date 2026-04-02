// ============================================
// Chapter 89: Multi-Tenant Agent Isolation Demo
// File: src/scripts/demo-tenant-isolation.ts
// ============================================
//
// Demonstrates runtime isolation between tenants — data scoping,
// prompt injection, and cross-tenant leak detection.
//
// Usage: npx tsx src/scripts/demo-tenant-isolation.ts

import {
  TenantIsolator,
  type IsolationReport,
} from "../mastra/safety/tenant-isolation.js";

function printReport(report: IsolationReport): void {
  console.log(`  Tenant: ${report.tenantId}`);
  console.log(`  Total requests: ${report.totalRequests}`);
  console.log(`  Violation attempts: ${report.violationAttempts}`);
  console.log(`  Blocked: ${report.blockedCount}`);
  console.log(`  Fully isolated: ${report.isolated}`);
}

async function main() {
  console.log("===========================================");
  console.log("  Chapter 89: Multi-Tenant Agent Isolation Demo");
  console.log("  Runtime Data Separation Between Tenants");
  console.log("===========================================\n");

  const isolator = new TenantIsolator();

  // --- Register 3 tenants ---
  console.log("--- Registering tenants ---\n");

  isolator.registerTenant({
    tenantId: "brand-fitlife",
    brandName: "FitLife Fitness",
    allowedAgentIds: ["ask-agent", "copywriter-agent"],
    dataScope: ["fitlife-posts", "fitlife-metrics"],
  });

  isolator.registerTenant({
    tenantId: "brand-zentech",
    brandName: "ZenTech",
    allowedAgentIds: ["ask-agent", "copywriter-agent"],
    dataScope: ["zentech-posts", "zentech-metrics"],
  });

  isolator.registerTenant({
    tenantId: "brand-petpal",
    brandName: "PetPal",
    allowedAgentIds: ["ask-agent", "community-agent"],
    dataScope: ["petpal-posts", "petpal-metrics"],
  });

  console.log("  Registered: brand-fitlife (FitLife Fitness)");
  console.log("  Registered: brand-zentech (ZenTech)");
  console.log("  Registered: brand-petpal (PetPal)\n");

  // --- Test 1: Valid access ---
  console.log("--- Test 1: Valid access ---");
  const validAccess = isolator.validateAccess(
    "brand-fitlife",
    "fitlife-posts"
  );
  console.log(
    `  FitLife accessing fitlife-posts: allowed=${validAccess.allowed} (${validAccess.reason})`
  );

  // --- Test 2: Cross-tenant access (blocked) ---
  console.log("\n--- Test 2: Cross-tenant access attempt ---");
  const blockedAccess = isolator.validateAccess(
    "brand-fitlife",
    "zentech-posts"
  );
  console.log(
    `  FitLife accessing zentech-posts: allowed=${blockedAccess.allowed} (${blockedAccess.reason})`
  );

  // --- Test 3: Another cross-tenant attempt ---
  console.log("\n--- Test 3: Another cross-tenant access ---");
  const blockedAccess2 = isolator.validateAccess(
    "brand-petpal",
    "fitlife-metrics"
  );
  console.log(
    `  PetPal accessing fitlife-metrics: allowed=${blockedAccess2.allowed} (${blockedAccess2.reason})`
  );

  // --- Test 4: Scoped prompt injection ---
  console.log("\n--- Test 4: Scoped prompt injection ---");
  const scoped = isolator.scopePrompt(
    "brand-fitlife",
    "Write a social media post about our new product launch."
  );
  console.log(`  Scoped prompt:\n    ${scoped.replace(/\n/g, "\n    ")}`);

  // --- Test 5: Leak detection ---
  console.log("\n--- Test 5: Leak detection ---");
  const output1 =
    "Here's your FitLife post: Get ready for the ultimate workout experience! Our new AI trainer adapts to your fitness level.";
  const leaks1 = isolator.checkForLeaks(output1, "brand-fitlife", [
    "brand-fitlife",
    "brand-zentech",
    "brand-petpal",
  ]);
  console.log(`  Clean output leaks: ${leaks1.length === 0 ? "none (good!)" : leaks1.join(", ")}`);

  const output2 =
    "Here's your FitLife post: Unlike ZenTech's outdated approach, our fitness app uses cutting-edge AI. PetPal users also love our integration.";
  const leaks2 = isolator.checkForLeaks(output2, "brand-fitlife", [
    "brand-fitlife",
    "brand-zentech",
    "brand-petpal",
  ]);
  console.log(
    `  Leaked output references: ${leaks2.length} tenant(s) leaked: [${leaks2.join(", ")}]`
  );

  // --- Test 6: Isolation reports ---
  console.log("\n--- Test 6: Isolation reports ---\n");

  console.log("  FitLife report:");
  printReport(isolator.getReport("brand-fitlife"));

  console.log("\n  ZenTech report:");
  printReport(isolator.getReport("brand-zentech"));

  console.log("\n  PetPal report:");
  printReport(isolator.getReport("brand-petpal"));

  console.log("\n=== Demo complete ===");
}

main().catch(console.error);
