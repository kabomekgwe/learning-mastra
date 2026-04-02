// ============================================
// Chapter 16: Next.js Integration
// File: src/app/page.tsx
// ============================================
//
// Home page — agent selector and chat interface.
// This is a Server Component that renders the initial page.
// The ChatInterface component (client) handles the interactive chat.

import { ChatInterface } from "@/components/chat/chat-interface";

// Available agents for the selector
const agents = [
  { id: "chat-agent", name: "Chat Agent", description: "General social media consultant" },
  { id: "copywriter-agent", name: "Copywriter", description: "Social media copy specialist" },
  { id: "brand-coach", name: "Brand Coach", description: "Brand voice development (with memory)" },
  { id: "content-writer", name: "Content Writer", description: "RAG-enhanced brand writer" },
  { id: "research-agent", name: "Research Agent", description: "Trends, hashtags, and timing" },
  { id: "content-supervisor", name: "Content Supervisor", description: "Multi-agent team coordinator" },
];

export default function HomePage() {
  return (
    <div>
      <h1 style={{ fontSize: "28px", marginBottom: "8px" }}>
        Chapter 16: Next.js Integration
      </h1>
      <p style={{ color: "#888", marginBottom: "32px" }}>
        All CLI agents are now accessible via the web. Select an agent and start chatting.
      </p>

      <ChatInterface agents={agents} />
    </div>
  );
}
