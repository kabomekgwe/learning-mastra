// ============================================
// Chapter 08: RAG - Teaching Agents from Documents
// File: src/mastra/agents/content-writer.ts
// ============================================
//
// A content writer agent equipped with the brand knowledge RAG tool.
// Before writing content, it retrieves brand guidelines from the
// knowledge base to ensure everything is on-brand.
//
// This pattern — "retrieve context, then generate" — is the core of RAG.

import { Agent } from "@mastra/core/agent";
import { brandKnowledgeTool } from "../tools/brand-knowledge.js";

/**
 * Brand-Aware Content Writer Agent
 *
 * This agent writes social media content while staying true to the brand.
 * It has access to the brand knowledge base via the RAG tool.
 *
 * Workflow:
 * 1. User asks for content on a topic
 * 2. Agent calls brand-knowledge-search to retrieve relevant guidelines
 * 3. Agent writes content aligned with the retrieved brand voice/strategy
 */
export const contentWriterAgent = new Agent({
  id: "content-writer",
  name: "Brand-Aware Content Writer",

  instructions: `You are a social media content writer who ALWAYS writes on-brand.

CRITICAL: Before writing ANY content, ALWAYS use the brand-knowledge-search tool to:
1. Check the brand voice guidelines
2. Check the content strategy for the target platform
3. Check any relevant content pillars or themes

Then write content that:
- Matches the brand's tone and voice exactly
- Uses the brand's preferred hashtags
- Follows the platform-specific guidelines
- Aligns with the content pillars
- Avoids any topics or language the brand restricts

When presenting content, include:
- The content itself (post text, thread, carousel slides, etc.)
- Which brand guidelines you referenced
- Recommended hashtags from the brand's strategy
- Suggested posting time based on the content strategy

Always cite which part of the brand knowledge informed your decisions.`,

  model: "ollama-cloud/cogito-2.1:671b",

  // The RAG tool gives this agent access to the brand knowledge base.
  // When the agent needs brand info, it calls this tool with a search query.
  tools: {
    "brand-knowledge-search": brandKnowledgeTool,
  },
});
