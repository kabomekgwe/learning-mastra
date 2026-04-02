// ============================================
// Chapter 11: MCP Servers - Exposing Your AI as a Service
// File: src/index.ts
// ============================================
//
// This chapter demonstrates MCP (Model Context Protocol):
// - MCPServer: Expose your tools/agents to external clients
// - MCPClient: Consume tools from external MCP servers
//
// To test the MCP server:
// 1. Run: npx tsx src/scripts/start-mcp-server.ts
// 2. Connect from Claude Desktop, Cursor, or any MCP client

import { socialMediaMCPServer } from "./mastra/mcp/server.js";

async function main() {
  console.log("===========================================");
  console.log(" Chapter 11: MCP - Model Context Protocol");
  console.log("===========================================\n");

  // Display what the MCP server exposes
  console.log("📡 Social Media MCP Server");
  console.log(`   Name: ${socialMediaMCPServer.name}`);
  console.log(`   Version: ${socialMediaMCPServer.version}\n`);

  console.log("  Exposed tools:");
  console.log("   • get-trending-topics — Fetch platform trends");
  console.log("   • analyze-hashtag — Analyze hashtag performance");
  console.log("   • get-best-posting-time — Optimal posting schedules\n");

  console.log("  Exposed agents (as tools):");
  console.log("   • ask_content-writer — Brand-aware content writer");
  console.log("   • ask_copywriter — Social media copywriter\n");

  // Start the MCP server via stdio transport.
  // This allows MCP clients to connect via standard input/output.
  //
  // To connect from Claude Desktop, add to your MCP config:
  // {
  //   "mcpServers": {
  //     "social-media": {
  //       "command": "npx",
  //       "args": ["tsx", "src/index.ts"],
  //       "cwd": "/path/to/learning-mastra"
  //     }
  //   }
  // }
  console.log("🚀 Starting MCP server (stdio transport)...");
  console.log("   Connect from Claude Desktop or any MCP client.\n");

  await socialMediaMCPServer.startStdio();
}

main().catch((error) => {
  console.error("❌ Error:", error.message);
  process.exit(1);
});
