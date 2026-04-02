// ============================================
// Chapter 21: Content Scheduling and Calendar
// File: src/app/calendar/page.tsx
// ============================================
//
// Content calendar page — displays scheduled content in a weekly view.
// Shows content items by day with status indicators.

"use client";

import { useState, useEffect } from "react";

interface ScheduleItem {
  id: string;
  date: string;
  platform: string;
  title: string;
  status: "draft" | "scheduled" | "published";
  time: string;
}

// Sample calendar data — in production, fetched from /api/schedules
const sampleSchedule: ScheduleItem[] = [
  { id: "1", date: "2025-04-07", platform: "instagram", title: "Morning workout routine", status: "scheduled", time: "09:00" },
  { id: "2", date: "2025-04-07", platform: "twitter", title: "AI fitness tips thread", status: "published", time: "12:00" },
  { id: "3", date: "2025-04-08", platform: "tiktok", title: "Quick protein shake recipe", status: "scheduled", time: "18:00" },
  { id: "4", date: "2025-04-09", platform: "linkedin", title: "B2B fitness tech insights", status: "draft", time: "08:00" },
  { id: "5", date: "2025-04-09", platform: "instagram", title: "Transformation Tuesday", status: "scheduled", time: "11:00" },
  { id: "6", date: "2025-04-10", platform: "twitter", title: "Fitness myth debunking", status: "draft", time: "10:00" },
  { id: "7", date: "2025-04-11", platform: "instagram", title: "Friday motivation post", status: "scheduled", time: "07:00" },
];

const dayNames = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

const statusColors: Record<string, string> = {
  draft: "#f59e0b",
  scheduled: "#3b82f6",
  published: "#22c55e",
};

const platformIcons: Record<string, string> = {
  twitter: "X",
  instagram: "IG",
  linkedin: "LI",
  tiktok: "TT",
};

export default function CalendarPage() {
  const [weekStart] = useState("2025-04-07");
  const [schedule] = useState(sampleSchedule);

  // Group items by day
  const dayGroups: Record<string, ScheduleItem[]> = {};
  for (let i = 0; i < 7; i++) {
    const date = new Date(weekStart);
    date.setDate(date.getDate() + i);
    const key = date.toISOString().split("T")[0]!;
    dayGroups[key] = schedule.filter((item) => item.date === key);
  }

  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "24px" }}>
        <h1 style={{ fontSize: "28px" }}>Content Calendar</h1>
        <a
          href="/content/create"
          style={{
            padding: "8px 16px",
            backgroundColor: "#2563eb",
            color: "#fff",
            borderRadius: "6px",
            textDecoration: "none",
            fontSize: "14px",
          }}
        >
          + Create Content
        </a>
      </div>

      {/* Week View */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)", gap: "8px" }}>
        {Object.entries(dayGroups).map(([date, items], i) => (
          <div
            key={date}
            style={{
              backgroundColor: "#111",
              border: "1px solid #222",
              borderRadius: "8px",
              minHeight: "200px",
              padding: "12px",
            }}
          >
            {/* Day Header */}
            <div style={{ marginBottom: "12px", textAlign: "center" }}>
              <div style={{ fontSize: "12px", color: "#666" }}>{dayNames[i]}</div>
              <div style={{ fontSize: "16px", fontWeight: "bold" }}>{date.split("-")[2]}</div>
            </div>

            {/* Items */}
            {items.map((item) => (
              <div
                key={item.id}
                style={{
                  padding: "8px",
                  marginBottom: "6px",
                  backgroundColor: "#1a1a1a",
                  borderRadius: "4px",
                  borderLeft: `3px solid ${statusColors[item.status]}`,
                  fontSize: "12px",
                  cursor: "pointer",
                }}
              >
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "4px" }}>
                  <span style={{ color: "#888" }}>{item.time}</span>
                  <span style={{ color: "#666", fontSize: "10px", backgroundColor: "#222", padding: "1px 4px", borderRadius: "2px" }}>
                    {platformIcons[item.platform]}
                  </span>
                </div>
                <div style={{ color: "#ccc", lineHeight: "1.3" }}>
                  {item.title}
                </div>
              </div>
            ))}

            {items.length === 0 && (
              <div style={{ textAlign: "center", color: "#333", fontSize: "12px", marginTop: "60px" }}>
                No content
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Legend */}
      <div style={{ display: "flex", gap: "16px", marginTop: "16px", justifyContent: "center" }}>
        {Object.entries(statusColors).map(([status, color]) => (
          <div key={status} style={{ display: "flex", alignItems: "center", gap: "6px", fontSize: "12px", color: "#888" }}>
            <div style={{ width: "8px", height: "8px", borderRadius: "50%", backgroundColor: color }} />
            {status}
          </div>
        ))}
      </div>
    </div>
  );
}
