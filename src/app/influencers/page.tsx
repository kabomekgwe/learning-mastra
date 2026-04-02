// ============================================
// Chapter 24: Influencer Discovery
// File: src/app/influencers/page.tsx
// ============================================

"use client";

import { useState } from "react";

export default function InfluencersPage() {
  const [niche, setNiche] = useState("");
  const [platform, setPlatform] = useState("instagram");
  const [results, setResults] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSearch(e: React.FormEvent) {
    e.preventDefault();
    if (!niche.trim()) return;
    setLoading(true);
    setResults("");

    try {
      const response = await fetch("/api/agents/influencer-agent/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: `Find influencer recommendations for a brand in the "${niche}" niche on ${platform}. Our target audience is health-conscious millennials. Budget is mid-range. Suggest specific tiers, collaboration formats, and outreach strategies.`,
        }),
      });
      const data = await response.json();
      setResults(data.text);
    } catch {
      setResults("Failed to search influencers.");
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
      <h1 style={{ fontSize: "28px", marginBottom: "8px" }}>Influencer Discovery</h1>
      <p style={{ color: "#888", marginBottom: "24px" }}>Find the right influencers for your brand using AI-powered search.</p>

      <form onSubmit={handleSearch} style={{ display: "flex", gap: "12px", marginBottom: "24px" }}>
        <input
          type="text"
          value={niche}
          onChange={(e) => setNiche(e.target.value)}
          placeholder="Enter niche (e.g., fitness, nutrition, wellness)"
          style={{ ...inputStyle, flex: 1 }}
        />
        <select value={platform} onChange={(e) => setPlatform(e.target.value)} style={{ ...inputStyle, width: "160px" }}>
          <option value="instagram">Instagram</option>
          <option value="tiktok">TikTok</option>
          <option value="twitter">Twitter/X</option>
          <option value="linkedin">LinkedIn</option>
        </select>
        <button
          type="submit"
          disabled={loading}
          style={{ ...inputStyle, backgroundColor: loading ? "#333" : "#2563eb", color: "#fff", border: "none", cursor: loading ? "not-allowed" : "pointer", minWidth: "120px" }}
        >
          {loading ? "Searching..." : "Find Influencers"}
        </button>
      </form>

      {results && (
        <div style={{ padding: "20px", backgroundColor: "#111", border: "1px solid #222", borderRadius: "8px", whiteSpace: "pre-wrap", lineHeight: "1.6", fontSize: "14px" }}>
          {results}
        </div>
      )}
    </div>
  );
}
