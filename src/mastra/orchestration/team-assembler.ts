// ============================================
// Chapter 62: Dynamic Team Formation
// File: src/mastra/orchestration/team-assembler.ts
// ============================================
//
// Auto-assemble agent teams from a capability registry based on
// task requirements. No hardcoded teams — new agents are immediately
// available for tasks matching their capabilities.
//
// KEY CONCEPTS:
// 1. Capability registry — agents declare what they can do
// 2. Task requirements — what capabilities are needed
// 3. Match scoring — rank agents by capability relevance
// 4. Team assembly — select the best N agents for the task

export interface AgentProfile {
  agentId: string;
  capabilities: string[];
  specialties: string[];
  costTier: "fast" | "quality" | "reasoning";
  description: string;
}

export interface TaskRequirement {
  requiredCapabilities: string[];
  optionalCapabilities?: string[];
  maxTeamSize?: number; // default 4
  preferCostTier?: string;
}

export interface TeamAssembly {
  team: AgentProfile[];
  matchScores: Map<string, number>;
  coverage: string[]; // capabilities covered
  gaps: string[]; // required capabilities not covered
}

/** Pre-defined profiles for the project's existing agents. */
export const DEFAULT_AGENT_PROFILES: AgentProfile[] = [
  {
    agentId: "ask-agent",
    capabilities: ["general_qa", "greeting"],
    specialties: ["onboarding"],
    costTier: "fast",
    description: "General Q&A and greeting agent",
  },
  {
    agentId: "research-agent",
    capabilities: ["trend_research", "market_analysis", "hashtag_research"],
    specialties: ["competitor_analysis", "audience_insights"],
    costTier: "reasoning",
    description: "Trend and market research specialist",
  },
  {
    agentId: "copywriter-agent",
    capabilities: ["content_writing", "caption_creation", "copy_editing"],
    specialties: ["viral_hooks", "storytelling"],
    costTier: "quality",
    description: "Social media copywriting specialist",
  },
  {
    agentId: "hashtag-agent",
    capabilities: ["hashtag_research", "hashtag_optimization"],
    specialties: ["trending_tags", "niche_hashtags"],
    costTier: "fast",
    description: "Hashtag research and optimization specialist",
  },
  {
    agentId: "review-agent",
    capabilities: ["content_review", "quality_assurance", "brand_compliance"],
    specialties: ["tone_checking", "fact_verification"],
    costTier: "quality",
    description: "Content review and brand compliance specialist",
  },
  {
    agentId: "engagement-analyzer",
    capabilities: ["analytics", "engagement_metrics", "reporting"],
    specialties: ["performance_benchmarks", "growth_tracking"],
    costTier: "reasoning",
    description: "Engagement analytics and reporting specialist",
  },
  {
    agentId: "community-agent",
    capabilities: ["comment_management", "escalation", "customer_service"],
    specialties: ["crisis_response", "sentiment_analysis"],
    costTier: "quality",
    description: "Community management and customer service specialist",
  },
  {
    agentId: "influencer-agent",
    capabilities: ["influencer_discovery", "partnership_evaluation"],
    specialties: ["roi_estimation", "audience_overlap"],
    costTier: "reasoning",
    description: "Influencer discovery and partnership evaluation specialist",
  },
  {
    agentId: "content-supervisor",
    capabilities: ["team_coordination", "content_strategy"],
    specialties: ["workflow_management", "deadline_tracking"],
    costTier: "reasoning",
    description: "Team coordination and content strategy supervisor",
  },
];

/**
 * Assembles optimal agent teams from a capability registry.
 */
export class TeamAssembler {
  private registry: AgentProfile[] = [];

  /** Register a single agent profile. */
  registerAgent(profile: AgentProfile): void {
    // Replace if already registered
    this.registry = this.registry.filter(
      (p) => p.agentId !== profile.agentId,
    );
    this.registry.push(profile);
  }

  /** Register multiple agent profiles at once. */
  registerAll(profiles: AgentProfile[]): void {
    for (const p of profiles) this.registerAgent(p);
  }

  /** Get all registered agent profiles. */
  getRegistry(): AgentProfile[] {
    return [...this.registry];
  }

  /** Assemble the best team for the given task requirements. */
  assembleTeam(requirements: TaskRequirement): TeamAssembly {
    const maxTeam = requirements.maxTeamSize ?? 4;
    const optional = requirements.optionalCapabilities ?? [];

    // Score each agent
    const scores = new Map<string, number>();
    for (const agent of this.registry) {
      let score = 0;
      for (const cap of agent.capabilities) {
        if (requirements.requiredCapabilities.includes(cap)) score += 2;
        if (optional.includes(cap)) score += 1;
      }
      // Bonus for cost tier preference
      if (
        requirements.preferCostTier &&
        agent.costTier === requirements.preferCostTier
      ) {
        score += 0.5;
      }
      scores.set(agent.agentId, score);
    }

    // Greedy selection: pick agents that cover the most uncovered required capabilities
    const team: AgentProfile[] = [];
    const covered = new Set<string>();

    while (team.length < maxTeam) {
      let bestAgent: AgentProfile | null = null;
      let bestValue = 0;

      for (const agent of this.registry) {
        if (team.some((t) => t.agentId === agent.agentId)) continue;

        // Count new required capabilities this agent covers
        const newCaps = agent.capabilities.filter(
          (c) =>
            !covered.has(c) && requirements.requiredCapabilities.includes(c),
        ).length;

        // Use overall score as tiebreaker
        const value = newCaps * 100 + (scores.get(agent.agentId) ?? 0);

        if (value > bestValue) {
          bestValue = value;
          bestAgent = agent;
        }
      }

      if (!bestAgent || bestValue === 0) break;

      team.push(bestAgent);
      for (const cap of bestAgent.capabilities) {
        if (
          requirements.requiredCapabilities.includes(cap) ||
          optional.includes(cap)
        ) {
          covered.add(cap);
        }
      }
    }

    const allRequired = new Set(requirements.requiredCapabilities);
    const coverageArr = [...covered];
    const gaps = [...allRequired].filter((c) => !covered.has(c));

    return {
      team,
      matchScores: scores,
      coverage: coverageArr,
      gaps,
    };
  }
}
