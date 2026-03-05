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
  // Tenants
  tenants: '/v1/platform/tenants',
  tenantDetail: (id: string) => `/v1/platform/tenants/${id}`,
  tenantSuspend: (id: string) => `/v1/platform/tenants/${id}/suspend`,
  tenantActivate: (id: string) => `/v1/platform/tenants/${id}/activate`,
  tenantUsage: (id: string) => `/v1/platform/tenants/${id}/usage`,

  // Dashboard
  dashboard: '/v1/platform/dashboard',

  // System
  systemHealth: '/v1/platform/system/health',

  // Agents & Models
  agents: '/v1/platform/agents',
  models: '/v1/platform/models',

  // Billing
  billingOverview: '/v1/platform/billing/overview',

  // Compliance
  complianceStatus: '/v1/platform/compliance/status',

  // Onboarding
  onboardingPipeline: '/v1/platform/onboarding/pipeline',

  // Audit
  auditLogs: '/v1/platform/audit/logs',

  // Feature Flags
  features: '/v1/platform/features',
  featureToggle: (name: string) => `/v1/platform/features/${name}`,

  // Maintenance
  maintenance: '/v1/platform/maintenance',
} as const;
