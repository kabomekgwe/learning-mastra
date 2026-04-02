// ============================================
// Chapter 16: Next.js Integration
// File: next.config.js
// ============================================
//
// Next.js configuration for Mastra integration.
// Key settings:
// - serverExternalPackages: Packages that should NOT be bundled by webpack
//   (needed for native modules like libsql, pg)
// - experimental.serverActions: Enable server actions for form handling

/** @type {import('next').NextConfig} */
const nextConfig = {
  // These packages use native bindings and shouldn't be bundled
  serverExternalPackages: [
    "@mastra/core",
    "@mastra/memory",
    "@mastra/libsql",
    "@mastra/pg",
    "@mastra/rag",
    "@mastra/evals",
    "@mastra/mcp",
  ],
};

export default nextConfig;
