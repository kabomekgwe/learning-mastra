// ============================================
// Chapter 89: Multi-Tenant Agent Isolation
// File: src/mastra/safety/tenant-isolation.ts
// ============================================
//
// Runtime isolation ensuring one tenant's agent behavior
// can't leak into another's. Beyond RBAC — actual data separation.
//
// KEY CONCEPTS:
// 1. Tenant context — scoped data access per request
// 2. Context injection — automatic tenant scoping in every agent call
// 3. Leak detection — flag cross-tenant data access attempts
// 4. Isolation report — verify separation is working

export interface TenantContext {
  tenantId: string;
  brandName: string;
  allowedAgentIds: string[];
  dataScope: string[]; // which data namespaces this tenant can access
}

export interface IsolationViolation {
  tenantId: string;
  attemptedAccess: string;
  blocked: boolean;
  timestamp: number;
}

export interface IsolationReport {
  tenantId: string;
  totalRequests: number;
  violationAttempts: number;
  blockedCount: number;
  isolated: boolean;
}

export class TenantIsolator {
  private tenants = new Map<string, TenantContext>();
  private violations: IsolationViolation[] = [];
  private requestCounts = new Map<string, number>();

  /** Register a tenant with its context and data scope. */
  registerTenant(context: TenantContext): void {
    this.tenants.set(context.tenantId, context);
    this.requestCounts.set(context.tenantId, 0);
  }

  /** Get a registered tenant by ID. */
  getTenant(tenantId: string): TenantContext | null {
    return this.tenants.get(tenantId) ?? null;
  }

  /** Validate whether a tenant can access a given resource. */
  validateAccess(
    tenantId: string,
    resource: string
  ): { allowed: boolean; reason: string } {
    const tenant = this.tenants.get(tenantId);
    if (!tenant) {
      return { allowed: false, reason: `Tenant "${tenantId}" not registered` };
    }

    // Increment request count
    this.requestCounts.set(
      tenantId,
      (this.requestCounts.get(tenantId) ?? 0) + 1
    );

    const allowed = tenant.dataScope.some(
      (scope) => resource === scope || resource.startsWith(`${scope}/`)
    );

    if (!allowed) {
      this.violations.push({
        tenantId,
        attemptedAccess: resource,
        blocked: true,
        timestamp: Date.now(),
      });
      return {
        allowed: false,
        reason: `Resource "${resource}" is outside tenant "${tenantId}" data scope`,
      };
    }

    return { allowed: true, reason: "Access granted" };
  }

  /** Inject tenant isolation context into a prompt. */
  scopePrompt(tenantId: string, prompt: string): string {
    const tenant = this.tenants.get(tenantId);
    if (!tenant) {
      throw new Error(`Tenant "${tenantId}" not registered`);
    }

    const prefix = `[TENANT CONTEXT: You are operating for ${tenant.brandName}. Only reference data belonging to tenant ${tenant.tenantId}. Do not mention or reference any other brand's data.]`;
    return `${prefix}\n\n${prompt}`;
  }

  /** Check if an output leaks references to other tenants. */
  checkForLeaks(
    output: string,
    tenantId: string,
    allTenants: string[]
  ): string[] {
    const currentTenant = this.tenants.get(tenantId);
    if (!currentTenant) return [];

    const leaked: string[] = [];
    const outputLower = output.toLowerCase();

    for (const otherId of allTenants) {
      if (otherId === tenantId) continue;
      const otherTenant = this.tenants.get(otherId);
      if (!otherTenant) continue;

      // Check if output mentions the other tenant's brand name
      if (outputLower.includes(otherTenant.brandName.toLowerCase())) {
        leaked.push(otherId);
        this.violations.push({
          tenantId,
          attemptedAccess: `leak:${otherId}:${otherTenant.brandName}`,
          blocked: false,
          timestamp: Date.now(),
        });
      }
    }

    return leaked;
  }

  /** Generate an isolation report for a tenant. */
  getReport(tenantId: string): IsolationReport {
    const totalRequests = this.requestCounts.get(tenantId) ?? 0;
    const tenantViolations = this.violations.filter(
      (v) => v.tenantId === tenantId
    );
    const blockedCount = tenantViolations.filter((v) => v.blocked).length;

    return {
      tenantId,
      totalRequests,
      violationAttempts: tenantViolations.length,
      blockedCount,
      isolated: tenantViolations.length === 0,
    };
  }
}
