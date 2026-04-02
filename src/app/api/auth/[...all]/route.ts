// ============================================
// Chapter 18: Authentication with Better Auth
// File: src/app/api/auth/[...all]/route.ts
// ============================================
//
// Catch-all route handler for Better Auth.
// Better Auth handles all auth endpoints:
// POST /api/auth/sign-up
// POST /api/auth/sign-in
// GET  /api/auth/session
// POST /api/auth/sign-out
// etc.

import { auth } from "@/lib/auth";
import { toNextJsHandler } from "better-auth/next-js";

export const { GET, POST } = toNextJsHandler(auth);
