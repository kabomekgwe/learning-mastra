// ============================================
// Chapter 25: Analytics Dashboard
// File: src/app/dashboard/page.tsx
// ============================================
//
// Executive dashboard — KPIs, trends, AI-generated weekly report.

"use client";

import { useState } from "react";

const weeklyMetrics = {
  contentProduced: 47,
  avgQualityScore: 7.8,
  totalEngagement: 12500,
  followerGrowth: 340,
  bestPlatform: "TikTok",
  bestContentType: "Reels",
  topHashtag: "#FitPro",
  brandConsistency: 8.2,
};

export default function DashboardPage() {
  const [weeklyReport, setWeeklyReport] = useState("");
  const [loading, setLoading] = useState(false);

  async function generateReport() {
    setLoading(true);
    try {
      const response = await fetch("/api/agents/insights-agent/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: `Generate a weekly performance report based on these metrics:
- Content produced: ${weeklyMetrics.contentProduced} pieces
- Average quality score: ${weeklyMetrics.avgQualityScore}/10
- Total engagement: ${weeklyMetrics.totalEngagement.toLocaleString()} interactions
- Follower growth: +${weeklyMetrics.followerGrowth}
- Best platform: ${weeklyMetrics.bestPlatform}
- Best content type: ${weeklyMetrics.bestContentType}
- Top hashtag: ${weeklyMetrics.topHashtag}
- Brand consistency score: ${weeklyMetrics.brandConsistency}/10

Provide insights, recommendations, and next week's focus.`,
        }),
      });
      const data = await response.json();
      setWeeklyReport(data.text);
    } catch {
      setWeeklyReport("Failed to generate report.");
    } finally {
      setLoading(false);
    }
  }

  const metrics = [
    { label: "Content Produced", value: weeklyMetrics.contentProduced, suffix: "pieces" },
    { label: "Avg Quality", value: weeklyMetrics.avgQualityScore, suffix: "/10" },
    { label: "Engagement", value: weeklyMetrics.totalEngagement.toLocaleString(), suffix: "" },
    { label: "Follower Growth", value: `+${weeklyMetrics.followerGrowth}`, suffix: "" },
    { label: "Best Platform", value: weeklyMetrics.bestPlatform, suffix: "" },
    { label: "Brand Score", value: weeklyMetrics.brandConsistency, suffix: "/10" },
  ];

  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "24px" }}>
        <h1 style={{ fontSize: "28px" }}>Dashboard</h1>
        <button
          onClick={generateReport}
          disabled={loading}
          style={{
            padding: "8px 16px",
            backgroundColor: loading ? "#333" : "#2563eb",
            color: "#fff",
            border: "none",
            borderRadius: "6px",
            fontSize: "14px",
            cursor: loading ? "not-allowed" : "pointer",
          }}
        >
          {loading ? "Generating..." : "Generate Weekly Report"}
        </button>
      </div>

      {/* KPI Grid */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "12px", marginBottom: "32px" }}>
        {metrics.map((m) => (
          <div key={m.label} style={{ padding: "20px", backgroundColor: "#111", border: "1px solid #222", borderRadius: "8px" }}>
            <div style={{ fontSize: "12px", color: "#888", marginBottom: "8px" }}>{m.label}</div>
            <div style={{ fontSize: "24px", fontWeight: "bold" }}>
              {m.value}
              <span style={{ fontSize: "14px", color: "#666", marginLeft: "4px" }}>{m.suffix}</span>
            </div>
          </div>
        ))}
      </div>

      {/* Weekly Report */}
      {weeklyReport && (
        <div>
          <h2 style={{ fontSize: "20px", marginBottom: "16px" }}>AI Weekly Report</h2>
          <div style={{ padding: "24px", backgroundColor: "#111", border: "1px solid #222", borderRadius: "8px", whiteSpace: "pre-wrap", lineHeight: "1.7", fontSize: "14px" }}>
            {weeklyReport}
          </div>
        </div>
      )}
    </div>
  );
}
