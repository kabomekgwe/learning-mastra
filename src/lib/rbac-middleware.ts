// ============================================
// Chapter 27: Role-Based Access Control
// File: src/lib/rbac-middleware.ts
// ============================================
//
// API route middleware for permission enforcement.
// Checks user's role against required permission before proceeding.

import { NextRequest, NextResponse } from "next/server";
import { hasPermission, type Permission, type Role } from "./permissions.js";

/**
 * Creates a permission-checking wrapper for API route handlers.
 *
 * Usage:
 * ```typescript
 * export const POST = withPermission("content:create", async (req, context) => {
 *   // Only editors, admins, and owners reach here
 *   return NextResponse.json({ success: true });
 * });
 * ```
 */
export function withPermission(
  permission: Permission,
  handler: (request: NextRequest, context: { userRole: Role }) => Promise<NextResponse>
) {
  return async (request: NextRequest) => {
    // In production, extract role from session/auth.
    // For now, read from header (set by auth middleware).
    const userRole = (request.headers.get("x-user-role") ?? "viewer") as Role;

    if (!hasPermission(userRole, permission)) {
      return NextResponse.json(
        {
          error: "Forbidden",
          message: `Permission "${permission}" requires role: ${
            // Show minimum required role
            ["viewer", "editor", "admin", "owner"].find((r) =>
              hasPermission(r as Role, permission)
            ) ?? "owner"
          } or higher`,
        },
        { status: 403 }
      );
    }

    return handler(request, { userRole });
  };
}
