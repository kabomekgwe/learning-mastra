// ============================================
// Chapter 18: Authentication with Better Auth
// File: src/app/auth/sign-up/page.tsx
// ============================================

"use client";

import { useState } from "react";
import { authClient } from "@/lib/auth-client";

export default function SignUpPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      await authClient.signUp.email({ name, email, password });
      window.location.href = "/";
    } catch (err) {
      setError(err instanceof Error ? err.message : "Sign up failed");
    } finally {
      setLoading(false);
    }
  }

  const inputStyle = {
    width: "100%",
    padding: "10px 14px",
    backgroundColor: "#1a1a1a",
    color: "#ededed",
    border: "1px solid #333",
    borderRadius: "6px",
    fontSize: "14px",
    marginBottom: "12px",
    boxSizing: "border-box" as const,
  };

  return (
    <div style={{ maxWidth: "400px", margin: "60px auto" }}>
      <h1 style={{ fontSize: "24px", marginBottom: "24px" }}>Create Account</h1>

      {error && (
        <div style={{ color: "#ef4444", marginBottom: "16px", fontSize: "14px" }}>
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit}>
        <input
          type="text"
          placeholder="Full Name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          style={inputStyle}
          required
        />
        <input
          type="email"
          placeholder="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          style={inputStyle}
          required
        />
        <input
          type="password"
          placeholder="Password (min 8 characters)"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          style={inputStyle}
          minLength={8}
          required
        />
        <button
          type="submit"
          disabled={loading}
          style={{
            width: "100%",
            padding: "10px",
            backgroundColor: loading ? "#333" : "#2563eb",
            color: "#fff",
            border: "none",
            borderRadius: "6px",
            fontSize: "14px",
            cursor: loading ? "not-allowed" : "pointer",
          }}
        >
          {loading ? "Creating account..." : "Create Account"}
        </button>
      </form>

      <p style={{ marginTop: "16px", color: "#666", fontSize: "14px" }}>
        Already have an account?{" "}
        <a href="/auth/sign-in" style={{ color: "#2563eb" }}>Sign in</a>
      </p>
    </div>
  );
}
