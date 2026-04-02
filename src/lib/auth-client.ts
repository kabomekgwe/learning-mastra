// ============================================
// Chapter 18: Authentication with Better Auth
// File: src/lib/auth-client.ts
// ============================================
//
// Client-side Better Auth configuration.
// Used in React components for sign-in, sign-up, session management.

import { createAuthClient } from "better-auth/react";
import { organizationClient } from "better-auth/client/plugins";

/**
 * Better Auth client instance.
 *
 * Used in client components:
 * ```typescript
 * const { data: session } = authClient.useSession();
 * await authClient.signIn.email({ email, password });
 * ```
 */
export const authClient = createAuthClient({
  plugins: [organizationClient()],
});
