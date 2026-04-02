// ============================================
// Chapter 16: Next.js Integration
// File: src/app/layout.tsx
// ============================================
//
// Root layout for the Next.js app. This wraps every page.
// Uses basic inline styles — Tailwind CSS will be added in later chapters.

import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Social Media AI Agency",
  description: "AI-powered social media content creation platform built with Mastra",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body
        style={{
          margin: 0,
          fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
          backgroundColor: "#0a0a0a",
          color: "#ededed",
          minHeight: "100vh",
        }}
      >
        {/* Header */}
        <header
          style={{
            padding: "16px 24px",
            borderBottom: "1px solid #222",
            display: "flex",
            alignItems: "center",
            gap: "12px",
          }}
        >
          <a href="/" style={{ fontSize: "20px", color: "inherit", textDecoration: "none" }}>Social Media AI Agency</a>
          <nav style={{ display: "flex", gap: "16px", marginLeft: "auto", fontSize: "14px" }}>
            <a href="/" style={{ color: "#888", textDecoration: "none" }}>Chat</a>
            <a href="/content/create" style={{ color: "#888", textDecoration: "none" }}>Create Content</a>
            <a href="/dashboard" style={{ color: "#888", textDecoration: "none" }}>Dashboard</a>
            <a href="/analytics" style={{ color: "#888", textDecoration: "none" }}>Analytics</a>
            <a href="/community" style={{ color: "#888", textDecoration: "none" }}>Community</a>
            <a href="/influencers" style={{ color: "#888", textDecoration: "none" }}>Influencers</a>
            <a href="/calendar" style={{ color: "#888", textDecoration: "none" }}>Calendar</a>
            <a href="/brands" style={{ color: "#888", textDecoration: "none" }}>Brands</a>
          </nav>
        </header>

        {/* Main content */}
        <main style={{ padding: "24px", maxWidth: "900px", margin: "0 auto" }}>
          {children}
        </main>
      </body>
    </html>
  );
}
