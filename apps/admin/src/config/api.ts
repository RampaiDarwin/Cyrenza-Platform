// ─────────────────────────────────────────────────────────────
// Cyrenza Admin – API Configuration
// ─────────────────────────────────────────────────────────────

export const API_CONFIG = {
  /** In the browser requests go through Next.js rewrites → /api/proxy/… */
  baseURL:
    typeof window !== 'undefined'
      ? '/api/proxy'
      : process.env.NEXT_PUBLIC_API_URL || 'https://api.cyrenza.com',
  apiKey: process.env.NEXT_PUBLIC_API_KEY || '',
  timeout: 30_000,
  retryAttempts: 2,
  retryDelay: 1_000,
} as const;

export const ENDPOINTS = {
  // Dashboard
  dashboard: '/v1/platform/dashboard',

  // Customers (formerly Tenants)
  customers: '/v1/platform/customers',
  customerDetail: (orgId: string) => `/v1/platform/customers/${orgId}`,
  customerSuspend: (orgId: string) => `/v1/platform/customers/${orgId}/suspend`,
  customerActivate: (orgId: string) => `/v1/platform/customers/${orgId}/activate`,
  customerCredits: (orgId: string) => `/v1/platform/customers/${orgId}/credits`,
  customerDelete: (orgId: string) => `/v1/platform/customers/${orgId}`,

  // System Health
  systemHealth: '/v1/platform/system/health',

  // Agents & Models
  agents: '/v1/platform/agents',
  models: '/v1/platform/models',

  // Billing / Revenue
  billingOverview: '/v1/platform/billing/overview',

  // Compliance
  complianceStatus: '/v1/platform/compliance/status',

  // Onboarding
  onboardingPipeline: '/v1/platform/onboarding/pipeline',

  // Audit
  auditLogs: '/v1/platform/audit/logs',

  // Feature Flags
  features: '/v1/platform/features',
  featureDetail: (name: string) => `/v1/platform/features/${name}`,

  // Maintenance
  maintenance: '/v1/platform/maintenance',

  // Operators
  operators: '/v1/platform/operators',
  operatorDetail: (operatorId: string) => `/v1/platform/operators/${operatorId}`,

  // Impersonation
  impersonate: '/v1/platform/impersonate',
  impersonateSessions: '/v1/platform/impersonate/sessions',
  impersonateSession: (sessionId: string) =>
    `/v1/platform/impersonate/sessions/${sessionId}`,

  // Firm POV Review Queue
  firmPov: '/v1/admin/firm-pov',
  firmPovDetail: (povId: string) => `/v1/admin/firm-pov/${povId}`,
  firmPovApprove: (povId: string) => `/v1/admin/firm-pov/${povId}/approve`,
  firmPovReject: (povId: string) => `/v1/admin/firm-pov/${povId}/reject`,
  firmPovSupersede: (povId: string) => `/v1/admin/firm-pov/${povId}/supersede`,

  // Runtime Connectors (CapIQ / Westlaw / CoStar) — Cap 4, 2026-04-20
  connectors: '/v1/admin/connectors',
  connectorDetail: (connectorId: string) =>
    `/v1/admin/connectors/${connectorId}`,

  // Measurable Excellence (Cap 2, 2026-04-20)
  learningEffectiveness: '/v1/admin/learning/effectiveness',
  benchmarkRuns: '/v1/admin/benchmarks/runs',
  benchmarkRun: (runId: string) => `/v1/admin/benchmarks/runs/${runId}`,
} as const;
