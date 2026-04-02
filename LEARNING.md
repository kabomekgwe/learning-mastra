# Chapter 101: Grand Capstone — Full 10-Step Agency Pipeline

## Mastra Server (Standalone)

Hono-based HTTP server separate from Next.js. Auto-generates REST API for agents/workflows/tools. Custom routes, auth middleware, CORS. Deploy as microservice, serverless (Vercel/Cloudflare/Netlify), or Docker container.

## Mastra Cloud

Zero-config deployment: push to GitHub → auto-deploy. Managed PostgreSQL, REST API exposure, monitoring dashboard, Studio access, environment variables, branch-based deployments.

## Mastra Client SDK

Type-safe browser client: `MastraClient({ url })` with `client.agents.generate()`, `client.workflows.start()`.

## Complete Feature Reference (101 Chapters)

| # | Feature | Key API |
|---|---------|---------|
| 1 | Agent basics | `Agent`, `generate()` |
| 2 | Streaming | `stream()`, `textStream` |
| 3 | Tools | `createTool()`, Zod schemas |
| 4 | Structured output | `structuredOutput` |
| 5 | Workflows | `createWorkflow()`, `.then()` |
| 6 | Memory L1-2 | `Memory`, message history, observations |
| 7 | Memory L3-4 | Working memory, semantic recall |
| 8 | RAG | `PgVector`, `MDocument`, `createVectorQueryTool()` |
| 9 | Multi-agent | Supervisor pattern, delegation |
| 10 | Evals | Prebuilt scorers |
| 11 | MCP | `MCPServer`, `MCPClient` |
| 12 | Human-in-loop | `suspend()`, `resume()` |
| 13 | Guardrails | Injection, PII, moderation |
| 14 | Providers | Model tiers, failover |
| 15 | Advanced workflows | `.dountil()`, loops |
| 16 | Next.js | Web app, API routes |
| 17 | Database | Drizzle ORM, PostgreSQL |
| 18 | Auth | Better Auth, sessions |
| 19 | Brands | CRUD, knowledge base |
| 20 | Content engine | Generation UI |
| 21 | Calendar | Scheduling |
| 22 | Analytics | Engagement agents |
| 23 | Community | Auto-reply, escalation |
| 24 | Influencers | Discovery agent |
| 25 | Dashboard | KPIs, AI reports |
| 26 | Multi-tenant | Org isolation |
| 27 | RBAC | 4 roles, 32 permissions |
| 28 | Production | Logging, rate limiting |
| 29 | Deployment | Docker, CI/CD |
| 30 | Capstone | Full integration |
| 31 | Voice | STT, TTS, CompositeVoice |
| 32 | Processors | Built-in I/O pipeline |
| 33 | RequestContext | Dynamic agents |
| 34 | GraphRAG | Knowledge graphs |
| 35 | Observability | OTLP tracing |
| 36 | Datasets | Experiments, comparison |
| 37 | Workspaces | Persistent environments |
| 38 | Skills | Reusable instructions |
| 39 | Studio | Interactive playground |
| 40 | Server/Cloud | Standalone API, deployment |
| 41 | Semantic Caching | `SemanticCache`, embedding-based cache keys |
| 42 | Agent Reflection | Self-critique loop, `.dountil()` quality gate |
| 43 | Hybrid Search | Keyword + vector, Reciprocal Rank Fusion |
| 44 | Intent Router | Classification, confidence routing, fallback |
| 45 | Cost-Aware Routing | `analyzeComplexity()`, `TokenBudget`, model tiers |
| 46 | Confidence Calibration | `createConfidenceGatedTool()`, meta-cognition |
| 47 | Persona Consistency | `BrandPersona`, drift detection, anti-drift |
| 48 | Multi-Agent Debate | `runDebate()`, cross-critique, judge consensus |
| 49 | Blackboard Workspace | `Blackboard`, shared state, reactive controller |
| 50 | Proactive Event Loop | `ProactiveLoop`, perception-action, autonomy |
| 51 | Swarm Handoffs | `SwarmCoordinator`, peer-to-peer routing |
| 52 | Checkpoint & Rollback | `CheckpointManager`, `runWithCheckpoints()` |
| 53 | Episodic Consolidation | `EpisodicMemory`, pattern extraction, rules |
| 54 | A/B Experiment Loop | `ABExperiment`, t-test, winner promotion |
| 55 | Agent Contracts | `defineContract()`, behavioral regression testing |
| 56 | Circuit Breaker | `CircuitBreaker`, CLOSED/OPEN/HALF_OPEN states |
| 57 | Graceful Degradation | `DegradationPolicy`, partial results, fallbacks |
| 58 | Verification Chain | `verifyOutput()`, claim extraction, CoVe pipeline |
| 59 | Action Reversal | `ActionLog`, `revert()`, undo system |
| 60 | Agent Voting | `voteOnResponse()`, score-based consensus |
| 61 | Hierarchical Planning | `HierarchicalPlanner`, plan-execute-replan cycle |
| 62 | Dynamic Teams | `TeamAssembler`, capability registry, auto-assembly |
| 63 | Memory Pruning | `MemoryPruner`, relevance scoring, pin/archive |
| 64 | Shared Memory | `SharedMemory`, namespaces, access control, pub/sub |
| 65 | Sandboxed Tools | `ToolSandbox`, permission manifests, tenant scoping |
| 66 | Constitutional AI | `ConstitutionEnforcer`, absolute/default principles |
| 67 | Context Engineering | `ContextEngine`, priority budgets, compression |
| 68 | Ambient Agents | `AmbientAgent`, event-driven always-on architecture |
| 69 | Implicit Preferences | `PreferenceLearner`, edit tracking, adaptive prompts |
| 70 | Auto Workflow Gen | `WorkflowGenerator`, capability catalog, validation |
| 71 | Agent FinOps | `FinOpsTracker`, cost attribution, tenant budgets |
| 72 | Tool Poisoning Defense | `ToolPoisoningDefense`, trust boundaries, sanitization |
| 73 | Agentic UX Patterns | `AgentUXController`, autonomy dials, thought logs |
| 74 | Platform API Adapter | `PlatformAPIManager`, unified social media interface |
| 75 | Persona Simulation | `PersonaSimulator`, virtual focus groups, predictions |
| 76 | Outcome-Based Pricing | `OutcomePricingEngine`, metering, idempotent billing |
| 77 | Compliance Publishing | `ComplianceEngine`, FTC/GDPR rules, auto-disclosure |
| 78 | Multimodal Review | `MultimodalReviewer`, format validation, platform reqs |
| 79 | Social Listening | `SocialListener`, event pipeline, dedup, fan-out |
| 80 | Agent-as-a-Service | `AgentCatalog`, subscriptions, SLAs, usage metering |
| 81 | Custom Eval Scorers | `createCustomScorer()`, composite scoring, LLM-as-judge |
| 82 | Decision Debugger | `DecisionDebugger`, reasoning trace, counterfactual |
| 83 | Integration Tests | `AgentTestRunner`, fixtures, assertion helpers |
| 84 | Error Taxonomy | `ErrorTaxonomist`, classification, recovery strategies |
| 85 | Few-Shot Bank | `FewShotBank`, relevance selection, dynamic injection |
| 86 | CoT Steering | `CoTSteerer`, reasoning templates, step-by-step |
| 87 | Output Parsing | `OutputParser`, fallback chain, malformed recovery |
| 88 | Long Conversations | `ConversationManager`, sliding window, compression |
| 89 | Tenant Isolation | `TenantIsolator`, scope validation, leak detection |
| 90 | Agent Versioning | `AgentVersionManager`, traffic splitting, rollback |
| 91 | A2A Protocol | `A2ARegistry`, agent cards, task envelopes |
| 92 | Agent Composition | `pipe()`, `parallel()`, `conditional()`, `fallback()` |
| 93 | Agentic RAG | Agent-controlled retrieval, query formulation |
| 94 | Multi-Index Router | `MultiIndexRouter`, query routing, result fusion |
| 95 | RAG Evaluation | Context relevance, faithfulness, answer coverage |
| 96 | Job Queue | `JobQueue`, priority, retry with backoff |
| 97 | Persistent State | `PersistentState`, file-backed, TTL, namespaces |
| 98 | Webhook Receiver | HMAC validation, normalization, idempotency |
| 99 | Shadow Deployment | `ShadowDeployment`, fork, compare, promote/rollback |
| 100 | Advanced Composition | `mapReduce()`, `decorateAgent()`, `circuit()` |
| 101 | Grand Capstone | Full 10-step agency pipeline, end-to-end integration |
