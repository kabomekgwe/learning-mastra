# Chapter 11: MCP Servers — Exposing Your AI as a Service

## What You'll Learn

This chapter introduces **MCP (Model Context Protocol)** — a standard protocol for sharing AI tools across applications. You'll build an MCP server that exposes your social media tools, and learn how to consume tools from external MCP servers.

---

## Core Concepts

### 1. What is MCP?

MCP is a universal plugin system for AI tools. It standardizes how:
- **Servers** expose tools, resources, and prompts
- **Clients** discover and use those tools
- Any MCP client can use any MCP server's tools

**Think of it like REST APIs but for AI tools.**

### 2. MCP Architecture

```
┌─────────────────┐         ┌─────────────────┐
│  Your MCP Server │ ←─MCP─→ │  Claude Desktop  │
│  (tools, agents) │         │  (MCP Client)    │
└─────────────────┘         └─────────────────┘
                                    ↕
┌─────────────────┐         ┌─────────────────┐
│  Wikipedia MCP   │ ←─MCP─→ │  Your Agent     │
│  (external)      │         │  (MCP Client)    │
└─────────────────┘         └─────────────────┘
```

### 3. MCPServer — Exposing Tools

```typescript
import { MCPServer } from "@mastra/mcp";

const server = new MCPServer({
  name: "my-server",
  version: "1.0.0",
  tools: { myTool },          // Exposed directly
  agents: { myAgent },        // Exposed as "ask_myAgent" tool
  workflows: { myWorkflow },  // Exposed as "run_myWorkflow" tool
});

// Start via stdio (for CLI clients like Claude Desktop)
await server.startStdio();

// Or start via HTTP SSE (for web clients)
await server.startSSE({ port: 3001 });
```

### 4. MCPClient — Consuming External Tools

```typescript
import { MCPClient } from "@mastra/mcp";

const client = new MCPClient({
  id: "my-client",
  servers: {
    wikipedia: {
      command: "npx",
      args: ["-y", "@anthropic/mcp-server-wikipedia"],
    },
  },
});

const tools = await client.getTools();
// Now attach these tools to your agents
```

### 5. Transport Types

| Transport | Protocol | Use Case |
|-----------|----------|----------|
| **stdio** | stdin/stdout | CLI clients (Claude Desktop, Cursor) |
| **SSE** | HTTP Server-Sent Events | Web clients, remote servers |
| **StreamableHTTP** | HTTP streaming | Modern web clients |

### 6. Connecting from Claude Desktop

Add to your Claude Desktop MCP configuration:
```json
{
  "mcpServers": {
    "social-media": {
      "command": "npx",
      "args": ["tsx", "src/index.ts"],
      "cwd": "/path/to/learning-mastra"
    }
  }
}
```

---

## Project Structure (Changes from Chapter 10)

```
src/mastra/mcp/
├── server.ts                       # ← NEW: MCP server exposing tools/agents
└── client.ts                       # ← NEW: MCP client for consuming external tools
```

---

## Key Takeaways

1. **MCP is a universal AI tool protocol** — share tools across any compatible client
2. **MCPServer exposes** — your tools become available to Claude Desktop, Cursor, etc.
3. **MCPClient consumes** — your agents can use tools from any MCP server
4. **Agents become tools** — exposed as `ask_<name>` for chat interaction
5. **Workflows become tools** — exposed as `run_<name>` for pipeline execution
6. **The SaaS will expose an MCP server** — clients can use agency tools from their IDE

---

## Exercises

1. **Connect from Claude Desktop**: Configure the MCP server and use your tools from Claude
2. **Add a Wikipedia client**: Connect to the Wikipedia MCP server and enrich your content
3. **SSE transport**: Change from stdio to SSE and connect via HTTP
4. **Custom resources**: Add MCP resources that expose brand guidelines as readable documents

---

## What's Next

**Chapter 12: Human-in-the-Loop — Approval Workflows** — Add suspend/resume to workflows for human approval before publishing content.
