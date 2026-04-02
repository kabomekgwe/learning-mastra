// ============================================
// Chapter 37: Workspaces — Persistent Agent Environments
// File: src/mastra/workspace/workspace-config.ts
// ============================================
//
// Workspaces give agents persistent environments with:
// - Filesystem access (read, write, list, search files)
// - Command execution (shell commands with streaming output)
// - LSP inspection (semantic code analysis)
// - Search (BM25, vector, or hybrid across indexed content)
// - Skills (reusable instruction packages)
//
// WORKSPACE CAPABILITIES:
// 1. Filesystem — Agents can create, read, modify, and delete files
// 2. Sandbox — Execute shell commands with output streaming
// 3. LSP — Hover info, go-to-definition, find implementations
// 4. Search — BM25 (keyword), vector (semantic), or hybrid
// 5. Skills — Reusable instruction templates the agent can load
//
// SAFETY CONTROLS:
// - Tool enable/disable (restrict which capabilities agents have)
// - Approval requirements (human must approve before execution)
// - Read-before-write patterns (prevent blind overwrites)
// - Output token limiting (200 lines / 2000 tokens default)
// - Custom tool naming
//
// CONFIGURATION:
// ```typescript
// import { Mastra } from "@mastra/core";
//
// const mastra = new Mastra({
//   agents: { ... },
//   workspace: {
//     filesystem: {
//       rootDir: "./workspace",
//       allowedPaths: ["./content", "./templates"],
//     },
//     sandbox: {
//       enabled: true,
//       allowedCommands: ["node", "npx", "npm"],
//     },
//     search: {
//       type: "hybrid", // bm25 | vector | hybrid
//     },
//     skills: {
//       enabled: true,
//       directory: "./skills",
//     },
//   },
// });
// ```
//
// USE CASES FOR THE SAAS:
// - Content templates stored as workspace files
// - Shell commands for data processing scripts
// - Search across all brand documents
// - Skills for content creation guidelines

/**
 * Workspace configuration for different environments.
 */
export const workspaceConfigs = {
  development: {
    filesystem: {
      rootDir: "./workspace",
      allowedPaths: ["./content", "./templates", "./data"],
    },
    sandbox: {
      enabled: true,
      // Unrestricted in dev
    },
    search: {
      type: "hybrid" as const,
    },
    skills: {
      enabled: true,
      directory: "./skills",
    },
  },

  production: {
    filesystem: {
      rootDir: "./workspace",
      allowedPaths: ["./content", "./templates"], // Restricted paths
    },
    sandbox: {
      enabled: false, // Disabled in production
    },
    search: {
      type: "hybrid" as const,
    },
    skills: {
      enabled: true,
      directory: "./skills",
    },
  },
};
