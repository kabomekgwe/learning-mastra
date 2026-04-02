// ============================================
// Chapter 26: Multi-Tenant Architecture
// File: src/lib/tenant-context.ts
// ============================================
//
// Tenant context propagation — ensures all operations are scoped
// to the current organization. This is the multi-tenant boundary.
//
// KEY CONCEPT: Every database query, RAG query, and memory operation
// must be filtered by organizationId. This utility provides a consistent
// way to pass the org context through all layers.

/**
 * Tenant context — carries organization info through the request lifecycle.
 */
export interface TenantContext {
  organizationId: string;
  userId: string;
  userRole: string;
}

/**
 * Creates a tenant-scoped resource ID for Mastra memory.
 * Prefixes the resource with the org ID to ensure memory isolation.
 *
 * Example: "org_abc123:user_xyz789"
 * This means user xyz789's memory in org abc123 is completely
 * isolated from the same user in a different org.
 */
export function scopedResourceId(
  organizationId: string,
  userId: string
): string {
  return `${organizationId}:${userId}`;
}

/**
 * Creates metadata filter for RAG queries scoped to an organization.
 * Ensures vector search only returns documents belonging to this org.
 */
export function orgMetadataFilter(organizationId: string) {
  return { organizationId };
}

/**
 * Validates that a resource belongs to the current tenant.
 * Use before any cross-reference operation.
 */
export function assertTenantAccess(
  resourceOrgId: string | null,
  currentOrgId: string
): void {
  if (resourceOrgId !== currentOrgId) {
    throw new Error("Access denied: resource belongs to a different organization");
  }
}
