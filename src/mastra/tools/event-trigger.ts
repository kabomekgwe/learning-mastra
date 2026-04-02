// ============================================
// Chapter 50: Proactive Event-Driven Loop
// File: src/mastra/tools/event-trigger.ts
// ============================================
//
// Helper functions for creating triggers and simulated context
// providers used by the proactive loop.

/**
 * Creates a simple interval-based trigger that returns true
 * when enough time has passed since the last fire.
 */
export function createScheduledTrigger(intervalMs: number): () => boolean {
  let lastFired = 0;

  return () => {
    const now = Date.now();
    if (now - lastFired >= intervalMs) {
      lastFired = now;
      return true;
    }
    return false;
  };
}

/**
 * Creates a threshold trigger that fires when a metric crosses
 * the given threshold value.
 */
export function createThresholdTrigger(
  metricName: string,
  threshold: number,
  currentValue: () => number
): () => boolean {
  let lastState = false;

  return () => {
    const value = currentValue();
    const crossed = value >= threshold;

    // Fire only on the rising edge (first time crossing)
    if (crossed && !lastState) {
      lastState = true;
      console.log(
        `  ⚡ Threshold trigger: ${metricName} crossed ${threshold} (current: ${value})`
      );
      return true;
    }

    if (!crossed) lastState = false;
    return false;
  };
}

/**
 * Creates a simulated context provider that cycles through
 * scenario strings. Useful for demos and testing.
 */
export function simulateContextProvider(
  scenarios: string[]
): () => Promise<string> {
  let index = 0;

  return async () => {
    const scenario = scenarios[index % scenarios.length]!;
    index++;
    return scenario;
  };
}
