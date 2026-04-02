// ============================================
// Chapter 02: Streaming Responses and Conversation UX
// File: src/mastra/agents/chat-agent.ts
// ============================================
//
// This agent is optimized for multi-turn conversations with streaming output.
// Unlike the "ask-agent" from Chapter 01 which answers single questions,
// this agent maintains conversational context and is designed for real-time
// token-by-token output.
//
// KEY CONCEPTS:
// 1. Conversational instructions — prompts that encourage dialogue, follow-ups
// 2. Same Agent class — streaming is a method choice, not an agent configuration
// 3. The agent itself is stateless — conversation state is managed externally
//    (via message arrays passed to stream()/generate())

import { Agent } from "@mastra/core/agent";

/**
 * The "Social Media Chat" agent — optimized for multi-turn conversation.
 *
 * Instructions are written to encourage:
 * - Follow-up questions to refine strategy
 * - Building on previous context in the conversation
 * - Concise responses suitable for streaming display
 */
export const chatAgent = new Agent({
  id: "chat-agent",
  name: "Social Media Chat Agent",

  // Instructions tailored for conversation flow.
  // Notice how we tell the agent to:
  // 1. Be conversational (not monologue-style)
  // 2. Ask follow-up questions (to keep the dialogue going)
  // 3. Keep responses concise (better for streaming UX)
  // 4. Reference earlier parts of the conversation
  instructions: `You are a friendly and knowledgeable social media marketing consultant having a conversation.

Your communication style:
- Keep responses concise (2-4 paragraphs max) — the user is chatting, not reading an essay
- Ask follow-up questions to better understand the user's situation
- Reference things the user mentioned earlier in the conversation
- Use a warm, professional tone — like a helpful colleague, not a corporate advisor
- When giving actionable advice, use bullet points for clarity
- If the user's question is broad, narrow it down with a clarifying question first

Your expertise covers:
- Content strategy for Twitter/X, Instagram, LinkedIn, TikTok
- Brand voice development and audience targeting
- Engagement tactics, hashtag strategy, posting schedules
- Analytics interpretation and growth metrics
- Influencer collaboration and community building

Remember: you're having a conversation, not giving a lecture. Keep it natural.`,

  model: "ollama-cloud/cogito-2.1:671b",
});
