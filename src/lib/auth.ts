// ============================================
// Chapter 18: Authentication with Better Auth
// File: src/lib/auth.ts
// ============================================
//
// Server-side Better Auth configuration.
// Better Auth provides authentication (sign up, sign in, sessions)
// and organization-based authorization.
//
// KEY CONCEPTS:
// 1. betterAuth() — Creates the auth instance with providers and plugins
// 2. Database adapter — Stores users, sessions, accounts in PostgreSQL
// 3. Organization plugin — Multi-tenant support with memberships
// 4. Email+password provider — Basic authentication flow

import { betterAuth } from "better-auth";
import { organization } from "better-auth/plugins";

/**
 * Better Auth server instance.
 *
 * Configured with:
 * - PostgreSQL database (same as Drizzle)
 * - Email + password authentication
 * - Organization plugin for multi-tenancy
 *
 * Usage in API routes:
 * ```typescript
 * const session = await auth.api.getSession({ headers: request.headers });
 * ```
 */
export const auth = betterAuth({
  // Database connection — Better Auth manages its own tables
  database: {
    type: "postgres",
    url: process.env.POSTGRES_URL ?? "postgresql://postgres:postgres@localhost:5432/mastra",
  },

  // Authentication providers
  emailAndPassword: {
    enabled: true,
  },

  // Plugins
  plugins: [
    // Organization plugin adds multi-tenant support:
    // - Users can create/join organizations
    // - Each org has members with roles
    // - Data can be scoped by organization
    organization(),
  ],

  // Session configuration
  session: {
    // Expire after 7 days of inactivity
    expiresIn: 60 * 60 * 24 * 7, // 7 days
    updateAge: 60 * 60 * 24, // Update session every 24 hours
  },
});
