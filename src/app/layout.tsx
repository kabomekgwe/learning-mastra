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
          <span style={{ fontSize: "20px" }}>Social Media AI Agency</span>
          <span style={{ fontSize: "12px", color: "#666" }}>
            Powered by Mastra
          </span>
        </header>

        {/* Main content */}
        <main style={{ padding: "24px", maxWidth: "900px", margin: "0 auto" }}>
          {children}
        </main>
      </body>
    </html>
  );
}
