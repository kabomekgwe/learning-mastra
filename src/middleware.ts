// ============================================
// Chapter 18: Authentication with Better Auth
// File: src/middleware.ts
// ============================================
//
// Next.js middleware for route protection.
// Redirects unauthenticated users to the sign-in page.
// Public routes (auth pages, API auth) are excluded.

import { NextRequest, NextResponse } from "next/server";

// Routes that don't require authentication
const publicPaths = [
  "/auth/sign-in",
  "/auth/sign-up",
  "/api/auth",
];

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Allow public routes
  if (publicPaths.some((path) => pathname.startsWith(path))) {
    return NextResponse.next();
  }

  // Check for session cookie (Better Auth uses 'better-auth.session_token')
  const sessionToken =
    request.cookies.get("better-auth.session_token")?.value;

  if (!sessionToken && !pathname.startsWith("/api/")) {
    // Redirect to sign-in for page requests
    return NextResponse.redirect(new URL("/auth/sign-in", request.url));
  }

  return NextResponse.next();
}

export const config = {
  // Apply middleware to all routes except static files and _next
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};
