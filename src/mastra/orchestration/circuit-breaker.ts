// ============================================
// Chapter 56: Circuit Breaker
// File: src/mastra/orchestration/circuit-breaker.ts
// ============================================
//
// Monitors failure rates for model/agent calls. When failures exceed
// a threshold, the breaker "trips open" — returning fallback responses
// immediately without making API calls. Prevents retry storms.
//
// KEY CONCEPTS:
// 1. CLOSED — normal operation, requests pass through
// 2. OPEN — tripped, all requests return fallback immediately
// 3. HALF_OPEN — probe mode, one request allowed to test recovery
// 4. Sliding window — tracks recent failures within a time window

import { Agent } from "@mastra/core/agent";

export type CircuitState = "CLOSED" | "OPEN" | "HALF_OPEN";

export interface CircuitBreakerConfig {
  failureThreshold: number;
  windowMs: number;
  cooldownMs: number;
  fallbackResponse: string;
}

export interface CircuitBreakerState {
  state: CircuitState;
  failures: number[];
  lastStateChange: number;
  totalTrips: number;
}

const DEFAULT_CONFIG: CircuitBreakerConfig = {
  failureThreshold: 5,
  windowMs: 30_000,
  cooldownMs: 60_000,
  fallbackResponse: "Service temporarily unavailable. Please try again later.",
};

/**
 * Circuit breaker — monitors failures and short-circuits calls when
 * a threshold is exceeded, preventing cascading failures.
 */
export class CircuitBreaker {
  private name: string;
  private config: CircuitBreakerConfig;
  private state: CircuitState = "CLOSED";
  private failures: number[] = [];
  private lastStateChange: number = Date.now();
  private totalTrips: number = 0;

  constructor(name: string, config?: Partial<CircuitBreakerConfig>) {
    this.name = name;
    this.config = { ...DEFAULT_CONFIG, ...config };
  }

  /** Run a function through the circuit breaker. */
  async execute<T>(fn: () => Promise<T>): Promise<T> {
    if (this.state === "OPEN") {
      return this.handleOpen<T>();
    }
    if (this.state === "HALF_OPEN") {
      return this.handleHalfOpen(fn);
    }
    return this.handleClosed(fn);
  }

  getState(): CircuitBreakerState {
    return {
      state: this.state,
      failures: [...this.failures],
      lastStateChange: this.lastStateChange,
      totalTrips: this.totalTrips,
    };
  }

  reset(): void {
    this.state = "CLOSED";
    this.failures = [];
    this.lastStateChange = Date.now();
  }

  isOpen(): boolean {
    return this.state === "OPEN";
  }

  // --- Private helpers ---

  private async handleClosed<T>(fn: () => Promise<T>): Promise<T> {
    try {
      const result = await fn();
      return result;
    } catch (error) {
      this.recordFailure();
      this.pruneWindow();
      if (this.failures.length >= this.config.failureThreshold) {
        this.trip();
      }
      throw error;
    }
  }

  private handleOpen<T>(): T {
    const elapsed = Date.now() - this.lastStateChange;
    if (elapsed >= this.config.cooldownMs) {
      this.transitionTo("HALF_OPEN");
      // Caller should retry — return fallback this time, next call will probe
    }
    throw new CircuitOpenError(this.name, this.config.fallbackResponse);
  }

  private async handleHalfOpen<T>(fn: () => Promise<T>): Promise<T> {
    try {
      const result = await fn();
      this.close();
      return result;
    } catch (error) {
      this.trip();
      throw new CircuitOpenError(this.name, this.config.fallbackResponse);
    }
  }

  private recordFailure(): void {
    this.failures.push(Date.now());
  }

  private pruneWindow(): void {
    const cutoff = Date.now() - this.config.windowMs;
    this.failures = this.failures.filter((ts) => ts > cutoff);
  }

  private trip(): void {
    this.totalTrips++;
    this.transitionTo("OPEN");
  }

  private close(): void {
    this.failures = [];
    this.transitionTo("CLOSED");
  }

  private transitionTo(newState: CircuitState): void {
    this.state = newState;
    this.lastStateChange = Date.now();
  }
}

/** Error thrown when the circuit is open and calls are rejected. */
export class CircuitOpenError extends Error {
  public readonly fallbackResponse: string;
  constructor(breakerName: string, fallbackResponse: string) {
    super(`Circuit breaker "${breakerName}" is OPEN`);
    this.name = "CircuitOpenError";
    this.fallbackResponse = fallbackResponse;
  }
}

/**
 * Wrap an agent.generate call in a circuit breaker.
 * Returns the response text plus circuit metadata.
 */
export async function circuitBreakerGenerate(
  agent: Agent,
  message: string,
  breaker: CircuitBreaker
): Promise<{ text: string; circuitState: CircuitState; fromFallback: boolean }> {
  try {
    const result = await breaker.execute(() => agent.generate(message));
    return {
      text: result.text,
      circuitState: breaker.getState().state,
      fromFallback: false,
    };
  } catch (error) {
    if (error instanceof CircuitOpenError) {
      return {
        text: error.fallbackResponse,
        circuitState: breaker.getState().state,
        fromFallback: true,
      };
    }
    // Real failure that didn't trip the breaker yet — re-throw
    throw error;
  }
}
