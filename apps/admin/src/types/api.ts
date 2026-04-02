// ─────────────────────────────────────────────────────────────
// Cyrenza Admin – API Type Definitions
// All types for the /v1/platform/* endpoints
// ─────────────────────────────────────────────────────────────

// ── Customers (formerly Tenants) ────────────────────────────

export type CustomerStatus = 'active' | 'suspended' | 'deleted';

export interface Customer {
  org_id: string;
  tenant_id: string;
  name: string;
  slug: string;
  plan_id: string;
  status: CustomerStatus;
  enabled_industries: string[];
  member_count: number;
  workspace_count: number;
  created_at: string;
}

export interface CustomerMember {
  user_id: string;
  role: string;
  status: string;
  joined_at: string;
  email: string;
  name: string;
  last_login: string | null;
}

export interface CustomerWorkspace {
  workspace_id: string;
  name: string;
  type: string;
  status: string;
  owner_user_id: string;
  member_count: number;
  document_count: number;
  created_at: string;
}

export interface CustomerUsage {
  period_start: string;
  period_end: string;
  runs: number;
  tokens: number;
  documents: number;
  active_users: number;
}

export interface CustomerActivityLog {
  log_id: string;
  actor_id: string;
  action: string;
  resource_type: string;
  resource_id: string;
  details: Record<string, unknown>;
  timestamp: string;
}

export interface CustomerDetail {
  org_id: string;
  tenant_id: string;
  name: string;
  slug: string;
  plan_id: string;
  billing_account_id: string;
  status: CustomerStatus;
  enabled_industries: string[];
  settings: Record<string, unknown>;
  created_at: string;
  members: CustomerMember[];
  member_count: number;
  workspaces: CustomerWorkspace[];
  workspace_count: number;
  usage: CustomerUsage;
  recent_activity: CustomerActivityLog[];
  feature_overrides: Record<string, unknown>;
}

export interface CustomerCreateRequest {
  name: string;
  slug: string;
  admin_email: string;
  admin_name: string;
  plan_id: string;
  enabled_industries?: string[];
  region?: string;
  billing_email?: string;
}

export interface CustomerUpdateRequest {
  name?: string;
  plan_id?: string;
  enabled_industries?: string[];
  settings?: Record<string, unknown>;
}

export interface CustomerSuspendRequest {
  reason: string;
}

export interface CustomerCreditRequest {
  credits: number;
  reason: string;
}

export interface CustomerCreditResponse {
  org_id: string;
  credits_issued: number;
  total_bonus_credits: number;
  reason: string;
}

export interface CustomerListResponse {
  customers: Customer[];
  total: number;
  page: number;
  page_size: number;
}

export interface CustomerListParams {
  q?: string;
  status?: CustomerStatus;
  plan?: string;
  industry?: string;
  page?: number;
  page_size?: number;
  sort?: string;
  order?: 'asc' | 'desc';
}

// ── Dashboard ────────────────────────────────────────────────

export interface PlatformDashboardResponse {
  total_customers: number;
  active_customers: number;
  suspended_customers: number;
  tier_distribution: Record<string, number>;
  total_users: number;
  active_users_30d: number;
  total_workspaces: number;
  total_operators: number;
  total_runs_30d: number;
  total_tokens_30d: number;
  feature_flags: number;
  health: 'healthy' | 'degraded' | 'unhealthy';
  maintenance_mode: boolean;
  generated_at: string;
}

// ── System Health ────────────────────────────────────────────

export type ServiceStatus = 'healthy' | 'degraded' | 'unhealthy' | 'unavailable';

export interface ServiceCheck {
  status: ServiceStatus;
  latency_ms?: number;
  error?: string;
}

export interface SystemHealthResponse {
  status: ServiceStatus;
  maintenance_mode: boolean;
  checks: Record<string, ServiceCheck>;
  timestamp: string;
}

// ── Agents ───────────────────────────────────────────────────

export interface Agent {
  agent_id: string;
  name: string;
  description: string;
  industry: string;
  archetype: string;
  is_valid: boolean;
}

export interface AgentListResponse {
  agents: Agent[];
  total: number;
  by_industry: Record<string, number>;
}

// ── Models ───────────────────────────────────────────────────

export interface Model {
  id: string;
  provider: string;
  status: 'active' | 'deprecated' | 'beta';
  is_default: boolean;
}

export interface ModelListResponse {
  models: Model[];
  total: number;
  by_provider: Record<string, number>;
  generated_at: string;
}

// ── Billing / Revenue ───────────────────────────────────────

export interface TopCustomerUsage {
  tenant_id: string;
  name: string;
  plan: string;
  runs: number;
  tokens: number;
}

export interface RevenueOverviewResponse {
  total_customers: number;
  paying_customers: number;
  tier_breakdown: Record<string, number>;
  total_runs_this_month: number;
  total_tokens_this_month: number;
  top_customers_by_usage: TopCustomerUsage[];
  generated_at: string;
}

// ── Compliance ───────────────────────────────────────────────

export type ComplianceLevel = 'compliant' | 'not_applicable' | 'non_compliant';
export type ControlStatus = 'implemented' | 'in_progress' | 'not_started';

export interface ComplianceStatusResponse {
  soc2_status: ComplianceLevel;
  iso27001_status: ComplianceLevel;
  hipaa_status: ComplianceLevel;
  tenants_with_issues: number;
  last_audit_date: string | null;
  next_audit_date: string | null;
  controls_summary: Record<string, ControlStatus>;
  generated_at: string;
}

// ── Onboarding ───────────────────────────────────────────────

export interface OnboardingPipelineResponse {
  signups_total: number;
  signups_30d: number;
  signups_7d: number;
  verified_emails: number;
  created_workspace: number;
  ran_first_agent: number;
  became_paying: number;
  conversion_rate: number;
  pending_activations: number;
  generated_at: string;
}

// ── Audit Logs ───────────────────────────────────────────────

export interface AuditLog {
  log_id: string;
  timestamp: string;
  tenant_id: string;
  actor_id: string;
  action: string;
  resource_type: string;
  resource_id: string;
  details: Record<string, unknown>;
}

export interface AuditLogsResponse {
  logs: AuditLog[];
  total: number;
  page: number;
  page_size: number;
}

export interface AuditLogParams {
  page?: number;
  page_size?: number;
  action?: string;
  actor_id?: string;
  tenant_id?: string;
  resource_type?: string;
  since?: string;
  q?: string;
}

// ── Feature Flags ────────────────────────────────────────────

export type FeatureFlagStatus = 'disabled' | 'enabled' | 'rollout' | 'ab_test';
export type RolloutStrategy =
  | 'all'
  | 'percentage'
  | 'user_list'
  | 'tenant_list'
  | 'tier_based'
  | 'region_based';

export interface FeatureFlag {
  flag_id: string;
  name: string;
  description: string;
  status: FeatureFlagStatus;
  rollout_strategy: RolloutStrategy;
  rollout_percentage: number | null;
  tenant_overrides: Record<string, unknown>;
  created_at: string;
  updated_at: string;
}

export interface FeatureFlagListResponse {
  flags: FeatureFlag[];
  total: number;
}

export interface FeatureFlagCreateRequest {
  name: string;
  description: string;
  status?: FeatureFlagStatus;
}

export interface FeatureFlagUpdateRequest {
  status?: FeatureFlagStatus;
  rollout_strategy?: RolloutStrategy;
  rollout_percentage?: number;
}

// ── Maintenance ──────────────────────────────────────────────

export interface MaintenanceResponse {
  is_active: boolean;
  message: string;
  started_at: string | null;
  expected_end: string | null;
}

export interface MaintenanceRequest {
  message: string;
  expected_duration_minutes: number;
}

// ── Operators ────────────────────────────────────────────────

export type OperatorRole = 'SUPER_ADMIN' | 'PLATFORM_ADMIN' | 'PLATFORM_SUPPORT';

export interface Operator {
  operator_id: string;
  email: string;
  name: string;
  role: OperatorRole;
  is_active: boolean;
  last_login: string | null;
  created_at: string;
}

export interface OperatorListResponse {
  operators: Operator[];
  total: number;
}

export interface OperatorCreateRequest {
  user_id: string;
  email: string;
  name: string;
  role: OperatorRole;
}

export interface OperatorUpdateRequest {
  role?: OperatorRole;
  is_active?: boolean;
}

// ── Impersonation ────────────────────────────────────────────

export interface ImpersonateRequest {
  target_user_id: string;
  target_tenant_id: string;
  reason: string;
  duration_minutes: number;
}

export interface ImpersonateResponse {
  session_id: string;
  access_token: string;
  impersonator_id: string;
  target_user_id: string;
  target_tenant_id: string;
  expires_at: string;
  audit_log_id: string;
}

export interface ImpersonationSession {
  session_id: string;
  impersonator_id: string;
  target_user_id: string;
  target_tenant_id: string;
  reason: string;
  created_at: string;
  expires_at: string;
}

export interface ImpersonationListResponse {
  sessions: ImpersonationSession[];
  total: number;
}

// ── Generic API Types ────────────────────────────────────────

export interface ApiError {
  status: number;
  code: string;
  message: string;
  details?: Record<string, unknown>;
}
