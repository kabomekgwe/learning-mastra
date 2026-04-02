// ============================================
// Chapter 56: Circuit Breaker Demo
// File: src/scripts/demo-circuit-breaker.ts
// ============================================
//
// Demonstrates the circuit breaker pattern: monitors failures and
// short-circuits calls when a threshold is exceeded.
//
// Usage: npx tsx src/scripts/demo-circuit-breaker.ts

import {
  CircuitBreaker,
  CircuitOpenError,
} from "../mastra/orchestration/circuit-breaker.js";

/** Simulated unreliable function — fails ~60% of the time. */
function unreliableService(): Promise<string> {
  return new Promise((resolve, reject) => {
    if (Math.random() < 0.6) {
      reject(new Error("Service timeout"));
    } else {
      resolve("Success: data retrieved");
    }
  });
}

async function main() {
  console.log("═══════════════════════════════════════════");
  console.log("  Chapter 56: Circuit Breaker Demo");
  console.log("  Failure Rate Monitoring & Auto-Recovery");
  console.log("═══════════════════════════════════════════\n");

  const breaker = new CircuitBreaker("demo-service", {
    failureThreshold: 3,
    windowMs: 10_000,
    cooldownMs: 3_000, // short cooldown for demo
  });

  console.log("  ⚙️  Config: failureThreshold=3, windowMs=10s, cooldownMs=3s");
  console.log("  🎲 Simulated service: 60% failure rate");
  console.log("  🔄 Running 10 calls through the breaker...\n");

  for (let i = 1; i <= 10; i++) {
    const stateBefore = breaker.getState().state;

    try {
      const result = await breaker.execute(unreliableService);
      const stateAfter = breaker.getState().state;
      console.log(
        `  ✅ Call ${i.toString().padStart(2)}: ${result}  [${stateBefore}${stateBefore !== stateAfter ? ` → ${stateAfter}` : ""}]`
      );
    } catch (error) {
      const stateAfter = breaker.getState().state;
      if (error instanceof CircuitOpenError) {
        console.log(
          `  🚫 Call ${i.toString().padStart(2)}: BLOCKED (circuit open)  [${stateBefore}${stateBefore !== stateAfter ? ` → ${stateAfter}` : ""}]`
        );
      } else {
        console.log(
          `  ❌ Call ${i.toString().padStart(2)}: ${(error as Error).message}  [${stateBefore}${stateBefore !== stateAfter ? ` → ${stateAfter}` : ""}]`
        );
      }
    }

    // Small delay between calls; longer pause when open to allow cooldown
    if (breaker.isOpen()) {
      console.log("  ⏳ Waiting 3.5s for cooldown...");
      await new Promise((r) => setTimeout(r, 3500));
    } else {
      await new Promise((r) => setTimeout(r, 200));
    }
  }

  // --- Final state ---
  const finalState = breaker.getState();
  console.log("\n━━━ Final Circuit Breaker State ━━━\n");
  console.log(`  📊 State:        ${finalState.state}`);
  console.log(`  💥 Total trips:  ${finalState.totalTrips}`);
  console.log(
    `  📈 Window fails: ${finalState.failures.length}`
  );

  // --- Manual reset ---
  console.log("\n  🔧 Resetting breaker manually...");
  breaker.reset();
  console.log(`  📊 State after reset: ${breaker.getState().state}`);
  console.log("\n✅ Circuit breaker demo complete.");
}

main().catch(console.error);
