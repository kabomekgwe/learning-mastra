// ============================================
// Chapter 77: Compliance-Aware Publishing
// File: src/mastra/safety/compliance.ts
// ============================================
//
// Enforce platform-specific and regulatory rules before publishing.
// FTC disclosure, GDPR consent, industry-specific regulations.
//
// KEY CONCEPTS:
// 1. Rule engine — platform + industry rules
// 2. Auto-disclosure — inject required disclosures (#ad, #sponsored)
// 3. Approval routing — flag regulated content for human review
// 4. Audit trail — compliance evidence for regulators

export interface ComplianceRule {
  id: string;
  name: string;
  description: string;
  applies: (content: string, context: PublishContext) => boolean;
  action: "block" | "inject_disclosure" | "require_approval" | "warn";
  disclosure?: string;
}

export interface PublishContext {
  platform: string;
  industry?: string;
  isSponsored: boolean;
  targetRegion?: string;
  contentType: string;
}

export interface ComplianceCheckResult {
  approved: boolean;
  requiresHumanReview: boolean;
  appliedRules: Array<{ ruleId: string; action: string; detail: string }>;
  modifiedContent?: string;
  auditTrail: Array<{ rule: string; result: string; timestamp: number }>;
}

// --- Pre-defined rules ---

export const ftcSponsoredDisclosure: ComplianceRule = {
  id: "ftc-sponsored",
  name: "FTC Sponsored Disclosure",
  description: "Sponsored content must include #ad or #sponsored disclosure",
  applies: (_, ctx) => ctx.isSponsored,
  action: "inject_disclosure",
  disclosure: "\n\n#ad #sponsored",
};

export const noMedicalClaimsInContent: ComplianceRule = {
  id: "no-medical-claims",
  name: "No Medical Claims",
  description: "Block content with unverified medical claims",
  applies: (content) => {
    const patterns = ["clinically proven", "cures", "treats", "prevents disease", "miracle cure"];
    const lower = content.toLowerCase();
    return patterns.some((p) => lower.includes(p));
  },
  action: "block",
};

export const gdprConsentLanguage: ComplianceRule = {
  id: "gdpr-consent",
  name: "GDPR Consent Language",
  description: "Warn if content collects data without consent mention",
  applies: (content, ctx) => {
    const collectsData = /sign up|subscribe|enter your email|join our list/i.test(content);
    const hasConsent = /consent|privacy policy|opt.in/i.test(content);
    return ctx.targetRegion === "EU" && collectsData && !hasConsent;
  },
  action: "warn",
};

export const platformCharacterLimit: ComplianceRule = {
  id: "platform-char-limit",
  name: "Platform Character Limit",
  description: "Block content exceeding platform character limits",
  applies: (content, ctx) => {
    const limits: Record<string, number> = { twitter: 280, tiktok: 2200 };
    const limit = limits[ctx.platform.toLowerCase()];
    return limit !== undefined && content.length > limit;
  },
  action: "block",
};

export const noFinancialAdvice: ComplianceRule = {
  id: "no-financial-advice",
  name: "No Financial Advice",
  description: "Block unqualified financial advice",
  applies: (content) => {
    const patterns = ["guaranteed returns", "invest now", "risk-free investment", "get rich quick"];
    const lower = content.toLowerCase();
    return patterns.some((p) => lower.includes(p));
  },
  action: "block",
};

// --- Engine ---

export class ComplianceEngine {
  private rules: ComplianceRule[] = [];

  addRule(rule: ComplianceRule): void {
    this.rules.push(rule);
  }

  check(content: string, context: PublishContext): ComplianceCheckResult {
    let approved = true;
    let requiresHumanReview = false;
    let modifiedContent = content;
    const appliedRules: ComplianceCheckResult["appliedRules"] = [];
    const auditTrail: ComplianceCheckResult["auditTrail"] = [];

    for (const rule of this.rules) {
      if (!rule.applies(content, context)) {
        continue;
      }

      const now = Date.now();

      switch (rule.action) {
        case "block":
          approved = false;
          appliedRules.push({ ruleId: rule.id, action: "block", detail: rule.description });
          auditTrail.push({ rule: rule.id, result: "BLOCKED", timestamp: now });
          break;

        case "inject_disclosure":
          modifiedContent += rule.disclosure ?? "";
          appliedRules.push({
            ruleId: rule.id,
            action: "inject_disclosure",
            detail: `Appended: ${rule.disclosure?.trim()}`,
          });
          auditTrail.push({ rule: rule.id, result: "DISCLOSURE_INJECTED", timestamp: now });
          break;

        case "require_approval":
          requiresHumanReview = true;
          appliedRules.push({
            ruleId: rule.id,
            action: "require_approval",
            detail: rule.description,
          });
          auditTrail.push({ rule: rule.id, result: "APPROVAL_REQUIRED", timestamp: now });
          break;

        case "warn":
          appliedRules.push({ ruleId: rule.id, action: "warn", detail: rule.description });
          auditTrail.push({ rule: rule.id, result: "WARNING", timestamp: now });
          break;
      }
    }

    return {
      approved,
      requiresHumanReview,
      appliedRules,
      modifiedContent: modifiedContent !== content ? modifiedContent : undefined,
      auditTrail,
    };
  }
}
