// ============================================
// Chapter 11: MCP Servers - Exposing Your AI as a Service
// File: src/mastra/mcp/client.ts
// ============================================
//
// MCPClient connects to external MCP servers to consume their tools.
// This lets your agents use tools from ANY MCP-compatible server:
// - Wikipedia MCP server for factual data
// - Weather MCP server for location data
// - GitHub MCP server for repo information
// - Any custom MCP server
//
// KEY CONCEPT: Your agents can both EXPOSE tools (via MCPServer) and
// CONSUME tools (via MCPClient). This creates an ecosystem where
// AI tools are shared across applications.

import { MCPClient } from "@mastra/mcp";

/**
 * MCP Client for consuming external tools.
 *
 * This client connects to external MCP servers and makes their tools
 * available to our agents. The tools are fetched dynamically at runtime.
 *
 * Usage:
 * 1. Create client with server configurations
 * 2. Call client.getTools() to get available tools
 * 3. Attach tools to an agent
 *
 * For this chapter, we demonstrate the pattern without connecting to
 * a live external server. In production, you'd connect to real MCP servers.
 */
export function createMCPClient() {
  return new MCPClient({
    id: "external-tools-client",

    // Each server entry defines an MCP server to connect to.
    // Servers can be started via `command` (stdio) or `url` (HTTP SSE).
    servers: {
      // Example: Connect to an MCP server via stdio command
      // Uncomment when you have a real MCP server to connect to:
      //
      // "wikipedia": {
      //   command: "npx",
      //   args: ["-y", "@anthropic/mcp-server-wikipedia"],
      // },
      //
      // "weather": {
      //   url: new URL("http://localhost:3001/sse"),
      // },
    },
  });
}

/**
 * Get tools from an MCP client for use in agents.
 *
 * This is how you consume external MCP tools:
 * 1. Create a client
 * 2. Get the tool sets (each server = one toolset)
 * 3. Attach to agents via the tools property
 */
export async function getExternalTools(client: MCPClient) {
  // listTools() returns a Record<toolName, Tool> of all available tools
  // from all connected servers. Tool names are prefixed with server name.
  const tools = await client.listTools();
  return tools;
}
