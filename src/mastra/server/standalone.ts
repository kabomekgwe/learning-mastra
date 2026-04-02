// ============================================
// Chapter 40: Mastra Server, Cloud & Complete Reference
// File: src/mastra/server/standalone.ts
// ============================================
//
// Mastra can run as a standalone Hono-based HTTP server
// separate from Next.js. This is useful for:
// - Microservice deployment (agents as separate services)
// - Serverless (Vercel, Cloudflare Workers, Netlify)
// - Docker containers without Next.js overhead
//
// MASTRA SERVER FEATURES:
// 1. Built on Hono web framework
// 2. Auto-generates REST API for agents, workflows, tools
// 3. Custom API routes via registerApiRoutes()
// 4. Authentication middleware (JWT, Clerk, Supabase, etc.)
// 5. CORS, logging, context injection
// 6. Mastra Client SDK for type-safe browser access
//
// STANDALONE SERVER:
// ```typescript
// // mastra.config.ts
// import { Mastra } from "@mastra/core";
//
// export const mastra = new Mastra({
//   agents: { ... },
//   server: {
//     port: 4000,
//     cors: { origin: "http://localhost:3000" },
//     middleware: [authMiddleware],
//     apiRoutes: customRoutes,
//   },
// });
//
// // Start: npx mastra dev (dev) or mastra build + node .mastra/output/index.mjs (prod)
// ```
//
// AUTO-GENERATED API:
// GET  /api/agents — List agents
// POST /api/agents/:id/generate — Generate response
// POST /api/agents/:id/stream — Stream response
// GET  /api/workflows — List workflows
// POST /api/workflows/:id/start — Start workflow
// POST /api/workflows/:id/resume — Resume suspended workflow
// GET  /api/tools — List tools
//
// MASTRA CLOUD:
// - Zero-config deployment (push to GitHub → auto-deploy)
// - Managed PostgreSQL storage
// - REST API exposure for all agents/workflows
// - Monitoring dashboard with logs
// - Studio access for team members
// - Environment variables management
// - Branch-based deployments (preview + production)
//
// DEPLOY TO MASTRA CLOUD:
// 1. Push code to GitHub
// 2. Connect repo in Mastra Cloud dashboard
// 3. Configure environment variables
// 4. Deploy — agents/workflows are exposed as REST endpoints
//
// MASTRA CLIENT SDK:
// ```typescript
// import { MastraClient } from "@mastra/client";
//
// const client = new MastraClient({ url: "https://your-api.mastra.cloud" });
// const response = await client.agents.generate("content-writer", {
//   message: "Write an Instagram post",
// });
// ```

/**
 * Standalone server configuration examples.
 *
 * These demonstrate the pattern for deploying Mastra
 * without Next.js — as a pure API server.
 */
export const serverConfigs = {
  // Development — full features, CORS for localhost
  development: {
    port: 4000,
    cors: { origin: "http://localhost:3000" },
    logging: true,
  },

  // Production — restricted CORS, auth required
  production: {
    port: process.env.PORT ? parseInt(process.env.PORT) : 4000,
    cors: { origin: process.env.ALLOWED_ORIGINS?.split(",") ?? [] },
    logging: true,
    // middleware: [authMiddleware, rateLimitMiddleware],
  },

  // Serverless — no port, export handler
  serverless: {
    // Export the Hono app for serverless platforms:
    // export default mastra.getServer().fetch
    // Works with: Vercel, Cloudflare Workers, Netlify
  },
};
