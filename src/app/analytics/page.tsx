// ============================================
// Chapter 22: Engagement Analysis and Trend Monitoring
// File: src/app/analytics/page.tsx
// ============================================
//
// Analytics dashboard with KPI cards, platform breakdown, and AI insights.

"use client";

import { useState } from "react";

// Sample analytics data — in production, fetched from engagement tools
const kpis = [
  { label: "Total Content", value: "47", change: "+12%", positive: true },
  { label: "Avg Engagement", value: "4.2%", change: "+0.8%", positive: true },
  { label: "Total Reach", value: "125K", change: "+23%", positive: true },
  { label: "Quality Avg", value: "7.8/10", change: "-0.2", positive: false },
];

const platformStats = [
  { platform: "Instagram", posts: 18, engagement: "5.1%", reach: "52K", topContent: "Carousel: Morning routines" },
  { platform: "TikTok", posts: 14, engagement: "6.3%", reach: "41K", topContent: "Reel: Quick protein shake" },
  { platform: "Twitter/X", posts: 10, engagement: "2.8%", reach: "22K", topContent: "Thread: AI fitness tips" },
  { platform: "LinkedIn", posts: 5, engagement: "3.2%", reach: "10K", topContent: "Article: B2B fitness tech" },
];

export default function AnalyticsPage() {
  const [aiInsight, setAiInsight] = useState("");
  const [loading, setLoading] = useState(false);

  async function getAIInsight() {
    setLoading(true);
    try {
      const response = await fetch("/api/agents/engagement-analyzer/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: "Analyze our social media performance this week. We posted 47 items across 4 platforms. Instagram engagement is 5.1%, TikTok 6.3%, Twitter 2.8%, LinkedIn 3.2%. Top content was fitness carousels. Provide insights and recommendations.",
        }),
      });
      const data = await response.json();
      setAiInsight(data.text);
    } catch {
      setAiInsight("Failed to generate insight.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div>
      <h1 style={{ fontSize: "28px", marginBottom: "24px" }}>Analytics</h1>

      {/* KPI Cards */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: "12px", marginBottom: "32px" }}>
        {kpis.map((kpi) => (
          <div key={kpi.label} style={{ padding: "20px", backgroundColor: "#111", border: "1px solid #222", borderRadius: "8px" }}>
            <div style={{ fontSize: "12px", color: "#888", marginBottom: "8px" }}>{kpi.label}</div>
            <div style={{ fontSize: "28px", fontWeight: "bold" }}>{kpi.value}</div>
            <div style={{ fontSize: "12px", color: kpi.positive ? "#22c55e" : "#ef4444", marginTop: "4px" }}>
              {kpi.change} vs last week
            </div>
          </div>
        ))}
      </div>

      {/* Platform Breakdown */}
      <h2 style={{ fontSize: "20px", marginBottom: "16px" }}>Platform Performance</h2>
      <div style={{ border: "1px solid #222", borderRadius: "8px", overflow: "hidden", marginBottom: "32px" }}>
        <table style={{ width: "100%", borderCollapse: "collapse" }}>
          <thead>
            <tr style={{ backgroundColor: "#111" }}>
              {["Platform", "Posts", "Engagement", "Reach", "Top Content"].map((h) => (
                <th key={h} style={{ padding: "12px 16px", textAlign: "left", fontSize: "12px", color: "#888", borderBottom: "1px solid #222" }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {platformStats.map((stat) => (
              <tr key={stat.platform} style={{ borderBottom: "1px solid #1a1a1a" }}>
                <td style={{ padding: "12px 16px", fontWeight: "bold" }}>{stat.platform}</td>
                <td style={{ padding: "12px 16px" }}>{stat.posts}</td>
                <td style={{ padding: "12px 16px" }}>{stat.engagement}</td>
                <td style={{ padding: "12px 16px" }}>{stat.reach}</td>
                <td style={{ padding: "12px 16px", color: "#888", fontSize: "13px" }}>{stat.topContent}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* AI Insights */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "16px" }}>
        <h2 style={{ fontSize: "20px" }}>AI Insights</h2>
        <button
          onClick={getAIInsight}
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
          {loading ? "Analyzing..." : "Generate Insights"}
        </button>
      </div>
      {aiInsight && (
        <div style={{ padding: "20px", backgroundColor: "#111", border: "1px solid #222", borderRadius: "8px", whiteSpace: "pre-wrap", lineHeight: "1.6", fontSize: "14px" }}>
          {aiInsight}
        </div>
      )}
    </div>
  );
}
