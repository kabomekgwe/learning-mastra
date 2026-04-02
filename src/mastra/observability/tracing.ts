// ============================================
// Chapter 35: Observability — OpenTelemetry Tracing
// File: src/mastra/observability/tracing.ts
// ============================================
//
// Mastra includes built-in observability via OpenTelemetry Protocol (OTLP).
// It automatically traces: agent runs, LLM generations, tool calls,
// workflow steps, integration calls, and database operations.
//
// AI-SPECIFIC TRACING (distinct from traditional APM):
// - Token usage per call
// - Model parameters (temperature, maxTokens)
// - Tool execution details
// - Conversation flow across steps
// - Latency per LLM call vs tool call
//
// SUPPORTED BACKENDS:
// - Langfuse (AI-native observability)
// - Arize (ML monitoring)
// - Braintrust (AI evals + tracing)
// - LangSmith (LangChain ecosystem)
// - Datadog, New Relic, SigNoz (APM platforms)
// - Any OpenTelemetry-compatible collector
//
// CONFIGURATION:
// ```typescript
// import { Mastra } from "@mastra/core";
//
// const mastra = new Mastra({
//   agents: { ... },
//   telemetry: {
//     serviceName: "social-media-agency",
//     enabled: true,
//     export: {
//       type: "otlp",
//       endpoint: "http://localhost:4318/v1/traces",
//     },
//   },
// });
// ```
//
// LOGGING:
// Mastra includes PinoLogger by default. Access via:
// ```typescript
// const logger = mastra.getLogger();
// logger.info("Agent called", { agentId: "content-writer", tokens: 150 });
// ```
//
// WHAT GETS TRACED AUTOMATICALLY:
// 1. Agent.generate() / Agent.stream() — full execution span
// 2. Each tool call — input, output, duration
// 3. Each workflow step — data flow, duration
// 4. LLM provider calls — model, tokens, latency
// 5. Memory operations — load, save, recall
// 6. RAG queries — embedding, search, results

/**
 * Telemetry configuration for different environments.
 */
export const telemetryConfigs = {
  development: {
    serviceName: "social-media-agency-dev",
    enabled: false, // Off in dev to reduce noise
  },

  staging: {
    serviceName: "social-media-agency-staging",
    enabled: true,
    export: {
      type: "otlp" as const,
      endpoint: process.env.OTEL_ENDPOINT ?? "http://localhost:4318/v1/traces",
    },
  },

  production: {
    serviceName: "social-media-agency",
    enabled: true,
    export: {
      type: "otlp" as const,
      endpoint: process.env.OTEL_ENDPOINT ?? "https://otel.example.com/v1/traces",
      headers: {
        Authorization: `Bearer ${process.env.OTEL_API_KEY ?? ""}`,
      },
    },
  },
};

/**
 * Get telemetry config based on NODE_ENV.
 */
export function getTelemetryConfig() {
  const env = (process.env.NODE_ENV ?? "development") as keyof typeof telemetryConfigs;
  return telemetryConfigs[env] ?? telemetryConfigs.development;
}
