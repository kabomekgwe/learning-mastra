// ============================================
// Chapter 27: Role-Based Access Control
// File: src/lib/permissions.ts
// ============================================
//
// RBAC system with 4 roles and granular permissions.
// Each role inherits permissions from lower roles.

/**
 * User roles in order of increasing privilege.
 */
export const ROLES = ["viewer", "editor", "admin", "owner"] as const;
export type Role = (typeof ROLES)[number];

/**
 * Permission definitions — what each action requires.
 */
export const PERMISSIONS = {
  // Content
  "content:read": ["viewer", "editor", "admin", "owner"],
  "content:create": ["editor", "admin", "owner"],
  "content:edit": ["editor", "admin", "owner"],
  "content:delete": ["admin", "owner"],
  "content:approve": ["admin", "owner"],
  "content:publish": ["admin", "owner"],

  // Brands
  "brand:read": ["viewer", "editor", "admin", "owner"],
  "brand:create": ["admin", "owner"],
  "brand:edit": ["admin", "owner"],
  "brand:delete": ["owner"],

  // Analytics
  "analytics:read": ["viewer", "editor", "admin", "owner"],
  "analytics:export": ["admin", "owner"],

  // Community
  "community:read": ["viewer", "editor", "admin", "owner"],
  "community:reply": ["editor", "admin", "owner"],
  "community:escalate": ["admin", "owner"],

  // Organization
  "org:manage": ["admin", "owner"],
  "org:invite": ["admin", "owner"],
  "org:remove-member": ["owner"],
  "org:delete": ["owner"],

  // Agents
  "agent:chat": ["editor", "admin", "owner"],
  "agent:configure": ["admin", "owner"],
} as const;

export type Permission = keyof typeof PERMISSIONS;

/**
 * Check if a role has a specific permission.
 */
export function hasPermission(role: Role, permission: Permission): boolean {
  const allowedRoles = PERMISSIONS[permission];
  return (allowedRoles as readonly string[]).includes(role);
}

/**
 * Get all permissions for a role.
 */
export function getPermissions(role: Role): Permission[] {
  return (Object.keys(PERMISSIONS) as Permission[]).filter((perm) =>
    hasPermission(role, perm)
  );
}

/**
 * Check if a role is at least a certain level.
 */
export function isAtLeast(role: Role, minimumRole: Role): boolean {
  return ROLES.indexOf(role) >= ROLES.indexOf(minimumRole);
}
