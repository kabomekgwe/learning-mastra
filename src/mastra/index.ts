// ============================================
// Chapter 01: Hello Mastra - Your First AI Agent
// File: src/mastra/index.ts
// ============================================
//
// This is the central Mastra instance — the "registry" that holds all your
// agents, tools, workflows, and configuration in one place.
//
// KEY CONCEPTS:
// 1. Mastra class — The top-level orchestrator that manages everything
// 2. agents — Register agents here so they can be looked up by ID
//
// Think of Mastra as the "app" object (like Express app or Next.js app).
// As we progress through chapters, this file will grow to include:
//   - tools (Chapter 03)
//   - workflows (Chapter 05)
//   - memory (Chapter 06)
//   - MCP servers (Chapter 11)
//   - storage/vectors (Chapter 08)
//
// For now, it just registers our first agent.

import { Mastra } from "@mastra/core";
import { askAgent } from "./agents/ask-agent.js";
import { chatAgent } from "./agents/chat-agent.js"; // Chapter 02: streaming chat agent
import { researchAgent } from "./agents/research-agent.js"; // Chapter 03: agent with tools
import { briefAgent } from "./agents/brief-agent.js"; // Chapter 04: structured output agent
import { contentPipeline } from "./workflows/content-pipeline.js"; // Chapter 05: workflow
import { approvalPipeline } from "./workflows/approval-pipeline.js"; // Chapter 12: human-in-loop
import { contentFactory } from "./workflows/content-factory.js"; // Chapter 15: advanced workflows
import { brandCoachAgent } from "./agents/brand-coach.js"; // Chapter 06: agent with memory
import { contentWriterAgent } from "./agents/content-writer.js"; // Chapter 08: RAG agent
import { contentSupervisor } from "./agents/content-supervisor.js"; // Chapter 09: multi-agent supervisor
import { copywriterAgent } from "./agents/copywriter-agent.js"; // Chapter 09: specialist
import { hashtagAgent } from "./agents/hashtag-agent.js"; // Chapter 09: specialist
import { reviewAgent } from "./agents/review-agent.js"; // Chapter 09: specialist
import { engagementAnalyzer } from "./agents/engagement-analyzer.js"; // Chapter 22
import { communityAgent } from "./agents/community-agent.js"; // Chapter 23
import { influencerAgent } from "./agents/influencer-agent.js"; // Chapter 24
import { insightsAgent } from "./agents/insights-agent.js"; // Chapter 25
import { trendMonitor } from "./agents/trend-monitor.js"; // Chapter 22
import { reflectiveWriter } from "./agents/reflective-writer.js"; // Chapter 42: self-critique
import { reflectionLoop } from "./workflows/reflection-loop.js"; // Chapter 42: reflection loop
import { intentRouter } from "./agents/intent-router.js"; // Chapter 44: intent classification router
import { personaWriter } from "./agents/persona-writer.js"; // Chapter 47: persona consistency
import { debateJudge } from "./agents/debate-judge.js"; // Chapter 48: multi-agent debate judge
import { experimentDesigner } from "./agents/experiment-designer.js"; // Chapter 54: A/B experiment designer
import { plannerAgent } from "./agents/planner-agent.js"; // Chapter 61: hierarchical planner
import { PgVector } from "@mastra/pg";

/**
 * The Mastra instance — central registry for all AI components.
 *
 * Every agent, tool, and workflow gets registered here.
 * This is the single entry point for interacting with your AI system.
 *
 * The `agents` property takes an object where:
 *   - keys = agent IDs (must match the agent's `id` property)
 *   - values = Agent instances
 */
export const mastra = new Mastra({
  agents: {
    // Register our first agent. The key "ask-agent" matches the agent's `id`.
    // You can retrieve it later with: mastra.getAgent("ask-agent")
    "ask-agent": askAgent,
    "chat-agent": chatAgent, // Chapter 02: multi-turn streaming agent
    "research-agent": researchAgent, // Chapter 03: agent with tools
    "brief-agent": briefAgent, // Chapter 04: structured output agent
    "brand-coach": brandCoachAgent, // Chapter 06: agent with memory
    "content-writer": contentWriterAgent, // Chapter 08: RAG-enhanced writer
    "content-supervisor": contentSupervisor, // Chapter 09: team supervisor
    "copywriter-agent": copywriterAgent, // Chapter 09: specialist
    "hashtag-agent": hashtagAgent, // Chapter 09: specialist
    "review-agent": reviewAgent, // Chapter 09: specialist
    "engagement-analyzer": engagementAnalyzer, // Chapter 22
    "trend-monitor": trendMonitor, // Chapter 22
    "community-agent": communityAgent, // Chapter 23
    "influencer-agent": influencerAgent, // Chapter 24
    "insights-agent": insightsAgent, // Chapter 25
    "reflective-writer": reflectiveWriter, // Chapter 42: self-critique loop
    "intent-router": intentRouter, // Chapter 44: automatic agent selection
    "persona-writer": personaWriter, // Chapter 47: persona consistency
    "debate-judge": debateJudge, // Chapter 48: multi-agent debate judge
    "experiment-designer": experimentDesigner, // Chapter 54: A/B experiment designer
    "planner-agent": plannerAgent, // Chapter 61: hierarchical planner
  },
  // Chapter 05: Register workflows
  workflows: {
    "content-pipeline": contentPipeline,
    "approval-pipeline": approvalPipeline, // Chapter 12: with human approval
    "content-factory": contentFactory, // Chapter 15: iterative quality refinement
    "reflection-loop": reflectionLoop, // Chapter 42: agent self-critique loop
  },
  // Chapter 08: Register vector store for RAG
  vectors: {
    pgVector: new PgVector({
      connectionString:
        process.env.POSTGRES_URL ?? "postgresql://postgres:postgres@localhost:5432/mastra",
    }),
  },
});
