# Chapter 01: Hello Mastra — Your First AI Agent

## What You'll Learn

This chapter introduces the **Mastra AI framework** and its most fundamental building block: the **Agent**. By the end, you'll have a working CLI agent powered by Ollama Cloud that can answer social media marketing questions.

---

## Core Concepts

### 1. What is Mastra?

Mastra is a **TypeScript-first framework** for building production-ready AI applications. Created by the team behind Gatsby (Y Combinator W25), it provides:

- **Agents** — LLM-powered entities with personalities and capabilities
- **Tools** — Functions agents can call to interact with external systems
- **Workflows** — Deterministic multi-step pipelines for complex tasks
- **Memory** — 4-layer system for conversation persistence and recall
- **RAG** — Retrieval Augmented Generation for knowledge-grounded responses
- **MCP** — Model Context Protocol for exposing AI as services
- **Evals** — Quality measurement and regression detection

**Why Mastra over LangChain/CrewAI?**
- TypeScript-native (not ported from Python)
- Batteries-included (agents + workflows + memory + RAG in one framework)
- 3,578 models from 95+ providers via a unified model router
- Built-in observability and evaluation

### 2. The Agent Class

An Agent wraps an LLM with instructions (system prompt) and capabilities (tools, memory).

```typescript
import { Agent } from "@mastra/core/agent";

const myAgent = new Agent({
  id: "unique-id",           // Used for registry lookup
  name: "Display Name",      // Human-readable name
  instructions: "...",       // System prompt — defines behavior
  model: "provider/model",   // LLM to use
});
```

**Constructor options:**
| Property | Type | Description |
|----------|------|-------------|
| `id` | `string` | Unique identifier for registry lookup |
| `name` | `string` | Human-readable display name |
| `instructions` | `string` | System prompt defining agent behavior |
| `model` | `string` | Model in `"provider/model-name"` format |

### 3. The `generate()` Method

`generate()` sends a prompt to the LLM and returns the **complete response** after all processing.

```typescript
const response = await agent.generate("Your question here");
```

**Response shape:**
| Property | Type | Description |
|----------|------|-------------|
| `text` | `string` | The agent's text response |
| `toolCalls` | `array` | Tools the agent invoked (Chapter 03) |
| `toolResults` | `array` | Results from tool executions (Chapter 03) |
| `steps` | `array` | Reasoning steps taken |
| `usage` | `object` | Token counts: `{ inputTokens, outputTokens, totalTokens }` |

### 4. The Mastra Registry

The `Mastra` class is the central hub that manages all your AI components.

```typescript
import { Mastra } from "@mastra/core";

const mastra = new Mastra({
  agents: { "agent-id": agentInstance },
  // Later chapters add: tools, workflows, memory, storage, mcpServers
});

// Retrieve agents by ID
const agent = mastra.getAgent("agent-id");
```

### 5. Model Routing

Mastra uses a unified format to specify any model from any provider:

```
"provider/model-name"
```

For **Ollama Cloud**: `"ollama-cloud/cogito-2.1:671b"`

The model router automatically:
- Resolves the provider SDK
- Reads the API key from environment (`OLLAMA_API_KEY`)
- Handles authentication and request formatting

**Available Ollama Cloud models** (34 total):
- `cogito-2.1:671b` — Strong general-purpose reasoning
- `deepseek-v3` — Excellent for complex analysis
- `qwen3` — Multilingual capable
- `mistral-large` — Good structured output
- `gemma3` — Efficient for simple tasks

---

## Project Structure

```
learning-mastra/
├── src/
│   ├── index.ts                    # CLI entry point
│   └── mastra/
│       ├── index.ts                # Mastra instance (central registry)
│       └── agents/
│           └── ask-agent.ts        # Our first agent definition
├── package.json
├── tsconfig.json
├── .env.example                    # Environment variable template
├── .gitignore
└── LEARNING.md                     # This file
```

---

## How to Run

```bash
# 1. Install dependencies
npm install

# 2. Set up your environment
cp .env.example .env
# Edit .env and add your OLLAMA_API_KEY

# 3. Run the agent
npm run dev
```

---

## Key Takeaways

1. **Agents are the atomic unit** — Every AI capability in Mastra starts with an Agent
2. **Instructions matter most** — A well-crafted system prompt is more important than the model choice
3. **Model routing is declarative** — Just specify `"provider/model"` and Mastra handles the rest
4. **The Mastra registry is the hub** — Register everything in one place, retrieve by ID
5. **`generate()` is synchronous** — It waits for the full response (Chapter 02 introduces streaming)

---

## Exercises

1. **Change the model**: Try `"ollama-cloud/deepseek-v3"` and compare response quality
2. **Modify instructions**: Make the agent focus on B2B LinkedIn strategy only
3. **Multiple prompts**: Modify `src/index.ts` to ask 3 different questions sequentially
4. **Token awareness**: Compare token usage between short and detailed prompts

---

## What's Next

**Chapter 02: Streaming Responses and Conversation UX** — Learn `stream()` for real-time token-by-token output, build a multi-turn conversation loop, and track token usage across a session.
