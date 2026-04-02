// ============================================
// Chapter 64: Cross-Agent Shared Memory Demo
// File: src/scripts/demo-shared-memory.ts
// ============================================
//
// Demonstrates namespaced shared memory with per-agent access control,
// pub/sub notifications, and context building for prompt injection.
//
// Usage: npx tsx src/scripts/demo-shared-memory.ts

import { SharedMemory } from "../mastra/memory/shared-memory.js";

async function main() {
  console.log("═══════════════════════════════════════════");
  console.log("  Chapter 64: Cross-Agent Shared Memory");
  console.log("  Namespaced Memory with Access Control");
  console.log("═══════════════════════════════════════════\n");

  const memory = new SharedMemory();

  // 1. Create namespaces
  console.log("📁 Creating namespaces...\n");
  memory.createNamespace({
    name: "brand-profile",
    description: "Core brand identity and voice guidelines",
  });
  memory.createNamespace({
    name: "trending-topics",
    description: "Current trending topics and hashtags",
  });
  memory.createNamespace({
    name: "campaign-brief",
    description: "Active campaign briefs and objectives",
  });
  console.log("  ✅ Created: brand-profile, trending-topics, campaign-brief\n");

  // 2. Grant access
  console.log("🔐 Granting agent permissions...\n");
  memory.grantAccess("brand-profile", "brand-coach", "readwrite");
  memory.grantAccess("brand-profile", "content-supervisor", "read");
  memory.grantAccess("campaign-brief", "content-supervisor", "readwrite");
  memory.grantAccess("trending-topics", "trend-monitor", "readwrite");
  memory.grantAccess("brand-profile", "copywriter-agent", "read");
  memory.grantAccess("trending-topics", "copywriter-agent", "read");
  memory.grantAccess("campaign-brief", "copywriter-agent", "read");

  console.log("  brand-coach:        readwrite on brand-profile");
  console.log("  content-supervisor: read on brand-profile, readwrite on campaign-brief");
  console.log("  trend-monitor:      readwrite on trending-topics");
  console.log("  copywriter-agent:   read on all three\n");

  // 3. Subscribe to trending-topics before writing
  console.log("📡 Setting up subscriber on trending-topics...\n");
  memory.subscribe("trending-topics", (entry) => {
    console.log(
      `  🔔 Notification: "${entry.key}" updated by ${entry.updatedBy}`
    );
  });

  // 4. brand-coach writes brand profile
  console.log("✍️  brand-coach writes brand profile data...\n");
  memory.write("brand-profile", "name", "FitLife Pro", "brand-coach");
  memory.write("brand-profile", "tone", "Energetic, motivational, authentic", "brand-coach");
  memory.write("brand-profile", "audience", "Gen Z fitness enthusiasts (18-28)", "brand-coach");
  console.log("  ✅ Brand profile populated\n");

  // 5. copywriter-agent reads brand profile
  console.log("📖 copywriter-agent reads brand profile...\n");
  const profileEntries = memory.read("brand-profile", undefined, "copywriter-agent");
  if (Array.isArray(profileEntries)) {
    for (const entry of profileEntries) {
      console.log(`  📄 ${entry.key}: ${entry.value}`);
    }
  }

  // 6. copywriter-agent tries to write (should fail)
  console.log("\n🚫 copywriter-agent tries to write to brand-profile...\n");
  try {
    memory.write("brand-profile", "tone", "Sarcastic", "copywriter-agent");
  } catch (err: any) {
    console.log(`  ❌ Denied: ${err.message}\n`);
  }

  // 7. trend-monitor writes trending topics (triggers subscriber)
  console.log("📈 trend-monitor writes trending topics...\n");
  memory.write("trending-topics", "topic-1", "#FitnessChallenge2025 — 2.1M posts", "trend-monitor");
  memory.write("trending-topics", "topic-2", "#MorningRoutine — viral format", "trend-monitor");

  // 8. content-supervisor writes campaign brief
  console.log("\n📋 content-supervisor writes campaign brief...\n");
  memory.write("campaign-brief", "objective", "Launch new protein shake line", "content-supervisor");
  memory.write("campaign-brief", "deadline", "April 15, 2026", "content-supervisor");
  console.log("  ✅ Campaign brief populated\n");

  // 9. Build context for copywriter-agent
  console.log("🧠 Building full context for copywriter-agent...\n");
  const context = memory.buildContextForAgent("copywriter-agent");
  console.log(context);

  // 10. Show accessible namespaces
  console.log(
    "\n📂 Accessible namespaces per agent:"
  );
  for (const agentId of ["brand-coach", "content-supervisor", "trend-monitor", "copywriter-agent"]) {
    const ns = memory.getAccessibleNamespaces(agentId);
    console.log(`  ${agentId}: ${ns.join(", ")}`);
  }

  console.log("\n✅ Cross-agent shared memory demo complete.\n");
}

main().catch(console.error);
