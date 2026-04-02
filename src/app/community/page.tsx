// ============================================
// Chapter 23: Community Management
// File: src/app/community/page.tsx
// ============================================

"use client";

import { useState } from "react";

interface Message {
  id: string;
  platform: string;
  author: string;
  content: string;
  timestamp: string;
  status: "pending" | "auto-replied" | "escalated" | "resolved";
  reply?: string;
}

const sampleMessages: Message[] = [
  { id: "1", platform: "instagram", author: "@fitlife_sarah", content: "Love this workout routine! How many times a week should I do it?", timestamp: "2m ago", status: "pending" },
  { id: "2", platform: "twitter", author: "@gym_mike", content: "Your app crashed during my workout and I lost all my progress!", timestamp: "15m ago", status: "pending" },
  { id: "3", platform: "tiktok", author: "@wellness_jen", content: "Can you make a video about stretching for office workers?", timestamp: "1h ago", status: "pending" },
  { id: "4", platform: "instagram", author: "@trainer_alex", content: "Hey! I'm a certified personal trainer with 50K followers. Would love to collaborate!", timestamp: "2h ago", status: "pending" },
  { id: "5", platform: "linkedin", author: "CEO @ FitTech Inc", content: "Impressed by your AI coaching approach. Let's discuss partnership opportunities.", timestamp: "3h ago", status: "pending" },
];

const statusColors: Record<string, string> = {
  pending: "#f59e0b",
  "auto-replied": "#22c55e",
  escalated: "#ef4444",
  resolved: "#888",
};

export default function CommunityPage() {
  const [messages, setMessages] = useState(sampleMessages);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [generating, setGenerating] = useState<string | null>(null);

  async function autoReply(messageId: string) {
    const msg = messages.find((m) => m.id === messageId);
    if (!msg) return;

    setGenerating(messageId);

    try {
      const response = await fetch("/api/agents/community-agent/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: `Respond to this ${msg.platform} comment from ${msg.author}: "${msg.content}"`,
        }),
      });
      const data = await response.json();
      const reply = data.text;
      const isEscalated = reply.includes("[ESCALATE]");

      setMessages((prev) =>
        prev.map((m) =>
          m.id === messageId
            ? {
                ...m,
                reply: reply.replace("[ESCALATE]", "").trim(),
                status: isEscalated ? "escalated" : "auto-replied",
              }
            : m
        )
      );
    } catch {
      setMessages((prev) =>
        prev.map((m) =>
          m.id === messageId ? { ...m, reply: "Error generating reply", status: "escalated" } : m
        )
      );
    } finally {
      setGenerating(null);
    }
  }

  return (
    <div>
      <h1 style={{ fontSize: "28px", marginBottom: "24px" }}>Community Management</h1>

      <div style={{ display: "flex", gap: "16px" }}>
        {/* Message List */}
        <div style={{ flex: 1 }}>
          {messages.map((msg) => (
            <div
              key={msg.id}
              onClick={() => setSelectedId(msg.id)}
              style={{
                padding: "16px",
                backgroundColor: selectedId === msg.id ? "#1a1a2e" : "#111",
                border: `1px solid ${selectedId === msg.id ? "#2563eb" : "#222"}`,
                borderRadius: "8px",
                marginBottom: "8px",
                cursor: "pointer",
              }}
            >
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "8px" }}>
                <span style={{ fontWeight: "bold", fontSize: "14px" }}>{msg.author}</span>
                <span style={{ display: "flex", gap: "8px", alignItems: "center" }}>
                  <span style={{ fontSize: "11px", color: "#666", textTransform: "uppercase" }}>{msg.platform}</span>
                  <span style={{ fontSize: "10px", padding: "2px 6px", borderRadius: "4px", backgroundColor: statusColors[msg.status], color: "#000" }}>
                    {msg.status}
                  </span>
                </span>
              </div>
              <p style={{ margin: "0 0 4px 0", fontSize: "14px", color: "#ccc" }}>{msg.content}</p>
              <span style={{ fontSize: "11px", color: "#666" }}>{msg.timestamp}</span>

              {msg.reply && (
                <div style={{ marginTop: "12px", padding: "10px", backgroundColor: "#0a1a0a", borderRadius: "4px", borderLeft: "3px solid #22c55e" }}>
                  <span style={{ fontSize: "11px", color: "#22c55e", display: "block", marginBottom: "4px" }}>Auto-reply:</span>
                  <span style={{ fontSize: "13px", color: "#ccc" }}>{msg.reply}</span>
                </div>
              )}

              {msg.status === "pending" && (
                <button
                  onClick={(e) => { e.stopPropagation(); autoReply(msg.id); }}
                  disabled={generating === msg.id}
                  style={{
                    marginTop: "8px",
                    padding: "6px 12px",
                    backgroundColor: generating === msg.id ? "#333" : "#2563eb",
                    color: "#fff",
                    border: "none",
                    borderRadius: "4px",
                    fontSize: "12px",
                    cursor: generating === msg.id ? "not-allowed" : "pointer",
                  }}
                >
                  {generating === msg.id ? "Generating..." : "Auto-Reply"}
                </button>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
