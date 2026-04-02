// ============================================
// Chapter 20: The Content Creation Engine
// File: src/app/content/create/page.tsx
// ============================================
//
// Content creation page — select platform, enter topic, generate content.
// Uses the content factory workflow via API.

"use client";

import { useState } from "react";

interface GeneratedContent {
  platform: string;
  contentType: string;
  draft: string;
  qualityScore: number;
  qualityPassed: boolean;
  iteration: number;
  feedback: string;
}

export default function ContentCreatePage() {
  const [platform, setPlatform] = useState("instagram");
  const [topic, setTopic] = useState("");
  const [loading, setLoading] = useState(false);
  const [content, setContent] = useState<GeneratedContent | null>(null);
  const [error, setError] = useState("");

  async function handleGenerate(e: React.FormEvent) {
    e.preventDefault();
    if (!topic.trim()) return;

    setLoading(true);
    setError("");
    setContent(null);

    try {
      const response = await fetch("/api/content/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ platform, topic: topic.trim() }),
      });

      const data = await response.json();

      if (data.status === "success") {
        setContent(data.content);
      } else {
        setError(data.error || "Generation failed");
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Network error");
    } finally {
      setLoading(false);
    }
  }

  const inputStyle = {
    padding: "10px 14px",
    backgroundColor: "#1a1a1a",
    color: "#ededed",
    border: "1px solid #333",
    borderRadius: "6px",
    fontSize: "14px",
  };

  return (
    <div>
      <h1 style={{ fontSize: "28px", marginBottom: "8px" }}>Create Content</h1>
      <p style={{ color: "#888", marginBottom: "32px" }}>
        Generate AI-powered social media content for any platform.
      </p>

      {/* Generation Form */}
      <form onSubmit={handleGenerate} style={{ marginBottom: "32px" }}>
        <div style={{ display: "flex", gap: "12px", marginBottom: "12px" }}>
          <select
            value={platform}
            onChange={(e) => setPlatform(e.target.value)}
            style={{ ...inputStyle, width: "200px" }}
          >
            <option value="twitter">Twitter/X</option>
            <option value="instagram">Instagram</option>
            <option value="linkedin">LinkedIn</option>
            <option value="tiktok">TikTok</option>
          </select>

          <input
            type="text"
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
            placeholder="Enter content topic..."
            style={{ ...inputStyle, flex: 1 }}
          />

          <button
            type="submit"
            disabled={loading || !topic.trim()}
            style={{
              ...inputStyle,
              backgroundColor: loading ? "#333" : "#2563eb",
              color: "#fff",
              border: "none",
              cursor: loading ? "not-allowed" : "pointer",
              minWidth: "120px",
            }}
          >
            {loading ? "Generating..." : "Generate"}
          </button>
        </div>
      </form>

      {/* Loading State */}
      {loading && (
        <div style={{ textAlign: "center", padding: "40px", color: "#888" }}>
          <p style={{ fontSize: "16px" }}>Running content pipeline...</p>
          <p style={{ fontSize: "14px" }}>Research → Brief → Draft → Quality Check</p>
        </div>
      )}

      {/* Error State */}
      {error && (
        <div style={{ padding: "16px", backgroundColor: "#1a0a0a", border: "1px solid #4a1a1a", borderRadius: "8px", color: "#ef4444" }}>
          {error}
        </div>
      )}

      {/* Generated Content */}
      {content && (
        <div style={{ border: "1px solid #222", borderRadius: "8px", overflow: "hidden" }}>
          {/* Header */}
          <div style={{ padding: "16px 20px", backgroundColor: "#111", borderBottom: "1px solid #222", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <div>
              <span style={{ fontSize: "14px", color: "#888" }}>{content.platform}</span>
              <span style={{ margin: "0 8px", color: "#333" }}>|</span>
              <span style={{ fontSize: "14px", color: "#888" }}>{content.contentType}</span>
            </div>
            <div style={{ display: "flex", gap: "12px", alignItems: "center" }}>
              <span style={{ fontSize: "14px", color: content.qualityPassed ? "#22c55e" : "#f59e0b" }}>
                Quality: {content.qualityScore}/10
              </span>
              <span style={{ fontSize: "12px", color: "#666" }}>
                {content.iteration} iteration{content.iteration > 1 ? "s" : ""}
              </span>
            </div>
          </div>

          {/* Content Body */}
          <div style={{ padding: "20px", whiteSpace: "pre-wrap", lineHeight: "1.6", fontSize: "15px" }}>
            {content.draft}
          </div>

          {/* Feedback */}
          <div style={{ padding: "16px 20px", backgroundColor: "#0a0a0a", borderTop: "1px solid #222", fontSize: "13px", color: "#888" }}>
            {content.feedback}
          </div>
        </div>
      )}
    </div>
  );
}
