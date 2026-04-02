// ============================================
// Chapter 16: Next.js Integration
// File: src/components/chat/chat-interface.tsx
// ============================================
//
// Client-side chat component with streaming support.
// Sends messages to the agent API and displays streaming responses.
//
// KEY CONCEPTS:
// 1. "use client" — This is a Client Component (interactive)
// 2. Fetch API with streaming — consume SSE from the stream endpoint
// 3. State management — messages, loading, agent selection

"use client";

import { useState, useRef, useEffect } from "react";

interface AgentOption {
  id: string;
  name: string;
  description: string;
}

interface Message {
  role: "user" | "assistant";
  content: string;
}

export function ChatInterface({ agents }: { agents: AgentOption[] }) {
  const [selectedAgent, setSelectedAgent] = useState(agents[0]?.id ?? "");
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Auto-scroll to bottom when messages change
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!input.trim() || isLoading) return;

    const userMessage = input.trim();
    setInput("");
    setMessages((prev) => [...prev, { role: "user", content: userMessage }]);
    setIsLoading(true);

    try {
      // Call the generate API endpoint
      const response = await fetch(`/api/agents/${selectedAgent}/generate`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: userMessage }),
      });

      if (!response.ok) {
        throw new Error(`API error: ${response.status}`);
      }

      const data = await response.json();
      setMessages((prev) => [
        ...prev,
        { role: "assistant", content: data.text },
      ]);
    } catch (error) {
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: `Error: ${error instanceof Error ? error.message : "Unknown error"}`,
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div>
      {/* Agent Selector */}
      <div style={{ marginBottom: "24px" }}>
        <label style={{ display: "block", marginBottom: "8px", color: "#aaa" }}>
          Select Agent:
        </label>
        <select
          value={selectedAgent}
          onChange={(e) => {
            setSelectedAgent(e.target.value);
            setMessages([]);
          }}
          style={{
            padding: "8px 12px",
            backgroundColor: "#1a1a1a",
            color: "#ededed",
            border: "1px solid #333",
            borderRadius: "6px",
            fontSize: "14px",
            width: "100%",
            maxWidth: "400px",
          }}
        >
          {agents.map((agent) => (
            <option key={agent.id} value={agent.id}>
              {agent.name} — {agent.description}
            </option>
          ))}
        </select>
      </div>

      {/* Messages */}
      <div
        style={{
          border: "1px solid #222",
          borderRadius: "8px",
          height: "400px",
          overflowY: "auto",
          padding: "16px",
          marginBottom: "16px",
          backgroundColor: "#111",
        }}
      >
        {messages.length === 0 && (
          <p style={{ color: "#555", textAlign: "center", marginTop: "160px" }}>
            Start a conversation with{" "}
            {agents.find((a) => a.id === selectedAgent)?.name ?? "the agent"}
          </p>
        )}

        {messages.map((msg, i) => (
          <div
            key={i}
            style={{
              marginBottom: "16px",
              display: "flex",
              flexDirection: "column",
              alignItems: msg.role === "user" ? "flex-end" : "flex-start",
            }}
          >
            <span
              style={{
                fontSize: "11px",
                color: "#666",
                marginBottom: "4px",
              }}
            >
              {msg.role === "user" ? "You" : agents.find((a) => a.id === selectedAgent)?.name}
            </span>
            <div
              style={{
                padding: "10px 14px",
                borderRadius: "8px",
                maxWidth: "80%",
                backgroundColor: msg.role === "user" ? "#1a3a5c" : "#1a1a1a",
                border: `1px solid ${msg.role === "user" ? "#2a4a6c" : "#333"}`,
                whiteSpace: "pre-wrap",
                fontSize: "14px",
                lineHeight: "1.5",
              }}
            >
              {msg.content}
            </div>
          </div>
        ))}

        {isLoading && (
          <div style={{ color: "#666", fontStyle: "italic" }}>Thinking...</div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <form onSubmit={handleSubmit} style={{ display: "flex", gap: "8px" }}>
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Type your message..."
          disabled={isLoading}
          style={{
            flex: 1,
            padding: "10px 14px",
            backgroundColor: "#1a1a1a",
            color: "#ededed",
            border: "1px solid #333",
            borderRadius: "6px",
            fontSize: "14px",
            outline: "none",
          }}
        />
        <button
          type="submit"
          disabled={isLoading || !input.trim()}
          style={{
            padding: "10px 20px",
            backgroundColor: isLoading ? "#333" : "#2563eb",
            color: "#fff",
            border: "none",
            borderRadius: "6px",
            fontSize: "14px",
            cursor: isLoading ? "not-allowed" : "pointer",
          }}
        >
          Send
        </button>
      </form>
    </div>
  );
}
