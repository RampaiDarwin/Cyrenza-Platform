// ─────────────────────────────────────────────────────────────
// Cyrenza Admin – API Type Definitions
// All types for the /v1/platform/* endpoints
// ─────────────────────────────────────────────────────────────

// ── Tenants ──────────────────────────────────────────────────

export type TenantStatus = 'active' | 'suspended' | 'pending' | 'deactivated';

export interface Tenant {
  id: string;
  name: string;
  slug: string;
  status: TenantStatus;
  plan: string;
  created_at: string;
  updated_at: string;
  owner_email: string;
  member_count: number;
  workspace_count: number;
  metadata?: Record<string, unknown>;
}

export interface TenantDetail extends Tenant {
  settings: Record<string, unknown>;
  usage: TenantUsage;
  billing: {
    plan: string;
    status: string;
    current_period_end: string;
  };
}

export interface CreateTenantPayload {
  name: string;
  slug: string;
  owner_email: string;
  plan?: string;
  metadata?: Record<string, unknown>;
}

export interface TenantUsage {
  tenant_id: string;
  period_start: string;
  period_end: string;
  api_calls: number;
  tokens_used: number;
  storage_mb: number;
  active_users: number;
  conversations: number;
}

// ── Dashboard ────────────────────────────────────────────────

export interface DashboardStats {
  total_tenants: number;
  active_tenants: number;
  suspended_tenants: number;
  total_users: number;
  total_api_calls: number;
  total_tokens_used: number;
  total_conversations: number;
  revenue_mtd: number;
  growth_rate: number;
  uptime_percentage: number;
}

// ── System Health ────────────────────────────────────────────

export type ServiceStatus = 'healthy' | 'degraded' | 'down' | 'unknown';

export interface ServiceHealth {
  name: string;
  status: ServiceStatus;
  latency_ms: number;
  last_checked: string;
  details?: Record<string, unknown>;
}

export interface SystemHealth {
  status: ServiceStatus;
  version: string;
  uptime_seconds: number;
  services: ServiceHealth[];
  timestamp: string;
}

// ── Agents ───────────────────────────────────────────────────

export interface Agent {
  id: string;
  name: string;
  type: string;
  industry: string;
  status: 'active' | 'inactive';
  description: string;
  capabilities: string[];
  model: string;
  created_at: string;
}

// ── Models ───────────────────────────────────────────────────

export interface Model {
  id: string;
  name: string;
  provider: string;
  type: string;
  context_window: number;
  max_tokens: number;
  status: 'active' | 'deprecated' | 'beta';
  cost_per_1k_input: number;
  cost_per_1k_output: number;
}

// ── Billing ──────────────────────────────────────────────────

export interface BillingOverview {
  total_revenue: number;
  mrr: number;
  arr: number;
  active_subscriptions: number;
  churn_rate: number;
  average_revenue_per_tenant: number;
  revenue_by_plan: Record<string, number>;
  period: {
    start: string;
    end: string;
  };
}

// ── Compliance ───────────────────────────────────────────────

export interface ComplianceStatus {
  overall_status: 'compliant' | 'non-compliant' | 'partial';
  frameworks: ComplianceFramework[];
  last_audit: string;
  next_audit: string;
}

export interface ComplianceFramework {
  name: string;
  status: 'compliant' | 'non-compliant' | 'partial';
  coverage_percentage: number;
  last_reviewed: string;
  issues: number;
}

// ── Onboarding ───────────────────────────────────────────────

export interface OnboardingPipeline {
  total_in_pipeline: number;
  stages: OnboardingStage[];
}

export interface OnboardingStage {
  name: string;
  count: number;
  avg_days_in_stage: number;
  conversion_rate: number;
}

// ── Audit Logs ───────────────────────────────────────────────

export interface AuditLog {
  id: string;
  timestamp: string;
  actor: string;
  actor_type: 'user' | 'system' | 'api';
  action: string;
  resource_type: string;
  resource_id: string;
  details: Record<string, unknown>;
  ip_address: string;
}

export interface AuditLogParams {
  page?: number;
  limit?: number;
  actor?: string;
  action?: string;
  resource_type?: string;
  start_date?: string;
  end_date?: string;
}

// ── Feature Flags ────────────────────────────────────────────

export interface FeatureFlag {
  name: string;
  enabled: boolean;
  description: string;
  created_at: string;
  updated_at: string;
  rollout_percentage?: number;
  conditions?: Record<string, unknown>;
}

export interface CreateFeatureFlagPayload {
  name: string;
  enabled: boolean;
  description: string;
  rollout_percentage?: number;
  conditions?: Record<string, unknown>;
}

export interface ToggleFeatureFlagPayload {
  enabled: boolean;
  rollout_percentage?: number;
}

// ── Maintenance ──────────────────────────────────────────────

export interface MaintenanceModePayload {
  enabled: boolean;
  message?: string;
  estimated_duration_minutes?: number;
  allowed_ips?: string[];
}

export interface MaintenanceModeStatus {
  enabled: boolean;
  message: string;
  started_at: string | null;
  estimated_end: string | null;
}

// ── Generic API Response ─────────────────────────────────────

export interface ApiResponse<T> {
  data: T;
  status: number;
  message?: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  total_pages: number;
}

export interface ApiError {
  status: number;
  code: string;
  message: string;
  details?: Record<string, unknown>;
}
