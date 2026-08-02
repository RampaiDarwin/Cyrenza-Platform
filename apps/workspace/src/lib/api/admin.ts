/**
 * Cyrenza Admin API
 * 
 * Admin API (/v1/admin) - For org admins managing ALL resources across the organization.
 * 
 * This module provides comprehensive organization management capabilities including:
 * - User & group management
 * - Workspace administration
 * - AI agent & model configuration
 * - Policies & governance
 * - Integrations & connections
 * - Analytics & activity logs
 * - SSO configuration
 * - Export settings
 * - Billing management
 */

import { get, post, put, del } from './client';
import { orgApi } from './org';
import type { OrgUser, OrgBilling, OrgSettings, ActivityLogEntry, Invitation } from './org';
import type {
  AdminCreateWorkspaceRequest,
  AdminUpdateWorkspaceRequest,
  AdminWorkspaceDetail,
  AdminWorkspaceListResponse,
  AdminWorkspaceMember,
  AdminAddMemberRequest,
  AdminUpdateMemberRequest,
} from '@/stores/admin/types';

// =============================================================================
// ADMIN TYPES
// =============================================================================

export interface AdminUser {
  id: string;
  user_id?: string;
  email: string;
  first_name?: string;
  last_name?: string;
  full_name?: string;
  name?: string;
  avatar_url?: string;
  role: 'owner' | 'admin' | 'member' | 'viewer';
  status: 'active' | 'invited' | 'suspended' | 'deactivated';
  last_active_at?: string;
  last_active?: string;
  joined_at?: string;
  created_at: string;
  updated_at?: string;
  groups?: string[];
  workspace_count?: number;
}

export interface AdminAgent {
  id: string;
  agent_id?: string;
  name: string;
  description: string;
  industry?: string;
  vertical?: string;
  category?: string;
  status?: 'enabled' | 'disabled';
  enabled?: boolean;
  usage_count: number;
  last_used_at?: string;
  created_at: string;
}

export interface AdminModel {
  id: string;
  model_id?: string;
  name: string;
  provider: string;
  description?: string;
  capabilities?: string[];
  status?: 'enabled' | 'disabled';
  enabled?: boolean;
  is_default: boolean;
  cost_per_1k_tokens?: number;
  context_window: number;
  created_at?: string;
}

export interface AdminPolicy {
  id: string;
  policy_id?: string;
  name: string;
  description: string;
  type: 'security' | 'data' | 'access' | 'usage' | 'custom' | 'procedure' | 'guideline' | 'rule' | 'standard';
  content?: string;
  status?: 'active' | 'inactive';
  enabled?: boolean;
  applies_to?: string[];
  priority?: number;
  rules?: AdminPolicyRule[];
  created_by?: string;
  created_at: string;
  updated_at: string;
}

export interface AdminPolicyRule {
  id: string;
  condition: Record<string, unknown>;
  action: string;
  enabled: boolean;
}

export interface AdminConnection {
  id: string;
  name: string;
  type: string;
  status: 'connected' | 'disconnected' | 'error';
  connected_by: string;
  connected_at: string;
  last_sync_at?: string;
  error_message?: string;
}

export interface AdminRole {
  id: string;
  name: string;
  description?: string;
  permissions: string[];
  user_count: number;
  is_system: boolean;
  created_at: string;
}

export interface AdminSSOConfig {
  id: string;
  provider: 'okta' | 'azure_ad' | 'google' | 'saml' | 'oidc';
  status: 'enabled' | 'disabled' | 'testing';
  domain?: string;
  client_id?: string;
  metadata_url?: string;
  created_at: string;
  updated_at: string;
}

export interface AdminSharingSettings {
  allow_external_sharing: boolean;
  allow_public_links: boolean;
  default_link_expiry_days: number | null;
  require_password: boolean;
  allowed_domains: string[];
}

export interface AdminExportSettings {
  enabled_formats: AdminExportFormat[];
  default_format: string;
  include_metadata: boolean;
  retention_days: number;
}

export interface AdminExportFormat {
  id: string;
  name: string;
  extension: string;
  mime_type: string;
  enabled: boolean;
}

export interface AdminActivityLog {
  id: string;
  entry_id?: string;
  event_type?: string;
  actor_id: string;
  actor_name?: string;
  actor_email: string;
  resource_type: string;
  resource_id: string;
  action: string;
  details?: Record<string, unknown>;
  ip_address?: string;
  timestamp?: string;
  created_at: string;
}

export interface AdminAnalytics {
  period: { start: string; end: string };
  users: {
    total: number;
    active: number;
    new: number;
  };
  workspaces: {
    total: number;
    active: number;
    new: number;
  };
  agents: {
    total_runs: number;
    unique_agents_used: number;
    avg_run_time_ms: number;
  };
  storage: {
    used_bytes: number;
    limit_bytes: number | null;
  };
}

export interface AdminAgentAnalytics {
  agent_id: string;
  agent_name: string;
  run_count: number;
  success_rate: number;
  avg_duration_ms: number;
  total_tokens: number;
  unique_users: number;
}

export interface AdminUserAnalytics {
  user_id: string;
  user_name: string;
  user_email: string;
  sessions: number;
  agent_runs: number;
  documents_created: number;
  last_active_at: string;
}

export interface AdminOrgBranding {
  primary_color?: string;
  secondary_color?: string;
  accent_color?: string;
}

export interface AdminOrganization {
  id: string;
  name: string;
  slug: string;
  logo_url?: string;
  // 2026-05-11 — extracted from Admin.tsx (was accessed via `as any`).
  // These fields are returned by the backend organization endpoint
  // and consumed by the admin org settings panel; making them part
  // of the type contract removes the need for the type-erasure cast.
  custom_domain?: string;
  branding?: AdminOrgBranding;
  settings: AdminOrgSettings;
  created_at: string;
  updated_at: string;
}

export interface AdminOrgSettings {
  default_workspace_id?: string;
  allowed_email_domains?: string[];
  require_2fa: boolean;
  session_timeout_minutes: number;
  allow_member_workspace_creation?: boolean;
  password_policy: {
    min_length: number;
    require_uppercase: boolean;
    require_numbers: boolean;
    require_symbols: boolean;
  };
}

export interface AdminBilling {
  plan_id: string;
  plan_name: string;
  status: 'active' | 'cancelled' | 'past_due' | 'trialing';
  seats: { used: number; total: number };
  current_period_end: string;
  amount: number;
  currency: string;
}

// Response types — match actual backend shapes
interface UsersListResponse {
  users: AdminUser[];
  total: number;
}

interface AgentsListResponse {
  verticals: { vertical_id: string; name: string; agent_count: number; enabled_count: number }[];
  agents: AdminAgent[];
}

interface ModelsListResponse {
  models: AdminModel[];
  default_model: string;
}

interface PoliciesListResponse {
  policies: AdminPolicy[];
  total: number;
}

interface ConnectionsListResponse {
  connections: AdminConnection[];
  total: number;
}

interface RolesListResponse {
  roles: AdminRole[];
  total: number;
}

interface ActivityListResponse {
  entries: AdminActivityLog[];
  total: number;
  has_more: boolean;
}

export interface InviteUserRequest {
  email: string;
  role: 'admin' | 'member' | 'viewer';
  message?: string;
}

export interface BulkInviteRequest {
  invitations: { email: string; role: string }[];
  message?: string;
}

export interface BulkInviteResponse {
  total: number;
  created: number;
  skipped: number;
  results: BulkInviteResult[];
}

export interface BulkInviteResult {
  email: string;
  status: 'created' | 'skipped_exists' | 'skipped_invalid';
  invitation_id?: string;
  reason?: string;
}

export interface AdminInvitation {
  id: string;
  email: string;
  role: string;
  status: 'pending' | 'accepted' | 'expired';
  created_at: string;
  expires_at: string;
  invited_by?: string;
}

export interface AdminBranding {
  company_name?: string;
  primary_color?: string;
  secondary_color?: string;
  accent_color?: string;
  header_text?: string;
  footer_text?: string;
  logo_url?: string;
  logo_file_id?: string;
  font_family?: string;
}

export interface AdminTemplate {
  id: string;
  name: string;
  format: string;
  created_at: string;
}

export interface DataExportStatus {
  export_id: string;
  status: 'processing' | 'completed' | 'failed';
  progress?: string;
  download_url?: string;
  total_records?: number;
}

export interface AdminSection {
  id: string;
  label: string;
  icon: string;
  modules: string[];
}

export interface CreatePolicyRequest {
  name: string;
  description?: string;
  type: AdminPolicy['type'];
  rules: Omit<AdminPolicyRule, 'id'>[];
  priority?: number;
}

export interface UpdatePolicyRequest {
  name?: string;
  description?: string;
  content?: string;
  applies_to?: { agents?: string[]; industries?: string[] };
  rules?: AdminPolicyRule[];
  priority?: number;
}

export interface CreateRoleRequest {
  name: string;
  description?: string;
  permissions: string[];
}

export interface UpdateRoleRequest {
  name?: string;
  description?: string;
  permissions?: string[];
}

export interface UpdateSSOConfigRequest {
  provider: AdminSSOConfig['provider'];
  client_id?: string;
  client_secret?: string;
  metadata_url?: string;
  domain?: string;
}

// =============================================================================
// V4 ADMIN API — Only 4 endpoints
// =============================================================================

function v4AdminStub(name: string): never {
  console.warn(`[v4] admin.${name} is not available in Cyrenza v4`);
  throw new Error(`[v4] admin.${name} endpoint removed`);
}

/**
 * v4 Admin API: GET /admin/tenants, GET /admin/tenants/{id}/usage,
 * POST /admin/tenants/{id}/quota, GET /admin/agents/health
 */
export const adminV4Api = {
  async listTenants(): Promise<Record<string, unknown>[]> {
    return get<Record<string, unknown>[]>('/admin/tenants');
  },

  async getTenantUsage(tenantId: string): Promise<Record<string, unknown>> {
    return get<Record<string, unknown>>(`/admin/tenants/${tenantId}/usage`);
  },

  async setTenantQuota(tenantId: string, monthlyTokenLimit: number): Promise<Record<string, unknown>> {
    return post<Record<string, unknown>>(`/admin/tenants/${tenantId}/quota`, {
      monthly_token_limit: monthlyTokenLimit,
    });
  },

  async getAgentsHealth(): Promise<Record<string, unknown>[]> {
    return get<Record<string, unknown>[]>('/admin/agents/health');
  },

  /**
   * Trigger vault re-indexing.
   * POST /admin/reindex
   */
  async reindex(): Promise<Record<string, unknown>> {
    return post<Record<string, unknown>>('/admin/reindex', {});
  },
};

// =============================================================================
// V4 APRIL 2026 — LEARNING REVIEW (Phase 6 human-in-the-loop gate)
// =============================================================================

/**
 * A pending agent refinement awaiting approval. Produced by the learning
 * pipeline from observed edits, then shadow-tested against the baseline
 * before the backend exposes it here.
 */
export interface LearningRevision {
  id: string;
  agent_id: string;
  agent_name: string;
  /** Number of edits that contributed to this refinement */
  source_edit_count: number;
  /** Short preview (for the table row) */
  delta_preview: string;
  /** Full delta text (for the detail modal) */
  delta_full: string;
  /** Shadow test wins — numerator for the shadow column */
  shadow_wins?: number;
  /** Shadow test total runs */
  shadow_total?: number;
  /** Average judge score delta (shadow - baseline), range roughly -1..1 */
  avg_score_delta?: number;
  judge_rationales?: Array<{ model: string; score: number; rationale: string }>;
  shadow_pairs?: Array<{ baseline: string; shadow: string; winner: 'baseline' | 'shadow' | 'tie' }>;
  source_edits?: Array<{ id: string; user_id: string; edited_at: string; snippet: string }>;
  created_at: string;
  status: 'pending' | 'approved' | 'rejected' | 'rolled_back';
}

/**
 * A learned routing threshold currently active in production. Expires after
 * its `expires_at` or can be rolled back manually.
 */
export interface RoutingThreshold {
  id: string;
  from_model: string;
  to_model: string;
  industry?: string;
  overrides?: Record<string, unknown>;
  /** Delta applied vs. baseline routing */
  delta: number;
  expires_at?: string;
  created_at: string;
}

/**
 * Admin Learning API — gates the human-in-the-loop pipeline.
 *  - GET  /admin/learning/pending
 *  - GET  /admin/learning/routing-thresholds
 *  - POST /admin/learning/revisions/{id}/approve|reject|rollback
 *  - POST /admin/learning/routing-thresholds/{id}/rollback
 */
export const adminLearningApi = {
  async listPending(): Promise<LearningRevision[]> {
    const raw = await get<unknown>('/admin/learning/pending');
    if (Array.isArray(raw)) return raw as LearningRevision[];
    const obj = raw as { items?: LearningRevision[]; revisions?: LearningRevision[] };
    return obj.items ?? obj.revisions ?? [];
  },

  async listRoutingThresholds(): Promise<RoutingThreshold[]> {
    const raw = await get<unknown>('/admin/learning/routing-thresholds');
    if (Array.isArray(raw)) return raw as RoutingThreshold[];
    const obj = raw as { items?: RoutingThreshold[]; thresholds?: RoutingThreshold[] };
    return obj.items ?? obj.thresholds ?? [];
  },

  async approveRevision(id: string): Promise<LearningRevision> {
    return post<LearningRevision>(`/admin/learning/revisions/${id}/approve`, {});
  },

  async rejectRevision(id: string, reason?: string): Promise<LearningRevision> {
    return post<LearningRevision>(
      `/admin/learning/revisions/${id}/reject`,
      reason ? { reason } : {},
    );
  },

  async rollbackRevision(id: string): Promise<LearningRevision> {
    return post<LearningRevision>(`/admin/learning/revisions/${id}/rollback`, {});
  },

  async rollbackRoutingThreshold(id: string): Promise<RoutingThreshold> {
    return post<RoutingThreshold>(`/admin/learning/routing-thresholds/${id}/rollback`, {});
  },
};

// =============================================================================
// V4 APRIL 2026 — TENANT FEATURE FLAGS (Phase 4)
// =============================================================================

/**
 * A tenant-scoped feature flag override. Per the April backend update, six
 * well-known flags plus eight `phase7_<industry>_enabled` flags can be
 * toggled per-tenant; the backend also accepts arbitrary flag names.
 */
export interface TenantFeatureFlag {
  flag_name: string;
  enabled: boolean;
  /** Optional list of agent IDs the flag is scoped to. Empty = all agents. */
  scoped_agent_ids?: string[];
  updated_at?: string;
  updated_by?: string;
}

export interface UpsertFlagRequest {
  enabled: boolean;
  scoped_agent_ids?: string[];
}

export const adminFlagsApi = {
  async list(): Promise<TenantFeatureFlag[]> {
    const raw = await get<unknown>('/admin/flags');
    if (Array.isArray(raw)) return raw as TenantFeatureFlag[];
    const obj = raw as { items?: TenantFeatureFlag[]; flags?: TenantFeatureFlag[] };
    return obj.items ?? obj.flags ?? [];
  },

  async upsert(flagName: string, body: UpsertFlagRequest): Promise<TenantFeatureFlag> {
    return post<TenantFeatureFlag>(`/admin/flags/${encodeURIComponent(flagName)}`, body);
  },

  async remove(flagName: string): Promise<void> {
    return del(`/admin/flags/${encodeURIComponent(flagName)}`);
  },
};

// =============================================================================
// V4 APRIL 2026 — TEMPLATE OVERRIDES + HOUSE STYLE (Phase 7 Stage 4)
// =============================================================================

/**
 * Citation conventions available for per-type overrides.
 */
export type CitationConvention =
  | 'bluebook'
  | 'oscola'
  | 'aglc'
  | 'apa'
  | 'chicago'
  | 'firm_custom';

/**
 * Preferred voice for drafting conventions in house style.
 */
export type HouseStyleVoice =
  | 'first_person_plural'
  | 'third_person'
  | 'formal'
  | 'active';

export interface TemplateSection {
  name: string;
  /** Minimum word count the synthesizer should target for this section. */
  min_words?: number;
}

export interface TemplateOverride {
  artifact_type: string;
  enabled: boolean;
  /** If true, `sections` REPLACES the base template list; otherwise APPENDS. */
  replace_sections?: boolean;
  sections?: TemplateSection[];
  /** Free-form guidance that augments the type's base guidance. */
  guidance?: string;
  citation_convention?: CitationConvention;
  /** Fixed disclaimer text the LLM must emit verbatim. */
  boilerplate_disclaimer?: string;
  updated_at?: string;
}

export interface UpsertTemplateOverrideRequest {
  enabled?: boolean;
  replace_sections?: boolean;
  sections?: TemplateSection[];
  guidance?: string;
  citation_convention?: CitationConvention;
  boilerplate_disclaimer?: string;
}

export interface HouseStyle {
  /** "Risk Factors" → "Key Considerations", etc. */
  section_label_aliases?: Record<string, string>;
  /** Per-type boilerplate disclaimers that apply to every generated doc. */
  boilerplate_disclaimers?: Record<string, string>;
  /** Free-form dict of drafting conventions (numeric format, defined terms, …). */
  drafting_conventions?: Record<string, unknown>;
  /** 1..6 — heading depth the synthesizer should prefer. */
  preferred_heading_depth?: number;
  preferred_voice?: HouseStyleVoice;
  updated_at?: string;
}

export const adminTemplatesApi = {
  async listOverrides(): Promise<TemplateOverride[]> {
    const raw = await get<unknown>('/admin/templates/overrides');
    if (Array.isArray(raw)) return raw as TemplateOverride[];
    const obj = raw as { items?: TemplateOverride[]; overrides?: TemplateOverride[] };
    return obj.items ?? obj.overrides ?? [];
  },

  async upsertOverride(
    artifactType: string,
    body: UpsertTemplateOverrideRequest,
  ): Promise<TemplateOverride> {
    return post<TemplateOverride>(
      `/admin/templates/overrides/${encodeURIComponent(artifactType)}`,
      body,
    );
  },

  async removeOverride(artifactType: string): Promise<void> {
    return del(`/admin/templates/overrides/${encodeURIComponent(artifactType)}`);
  },

  async getHouseStyle(): Promise<HouseStyle> {
    const raw = await get<unknown>('/admin/templates/house-style');
    return (raw as HouseStyle) ?? {};
  },

  async putHouseStyle(body: HouseStyle): Promise<HouseStyle> {
    return put<HouseStyle>('/admin/templates/house-style', body);
  },
};

// =============================================================================
// V4 APRIL 2026 — INGESTION DLQ + EMBEDDING BUDGET (Vault Tranche 2 + 3)
// =============================================================================

/**
 * A single dead-letter ingestion row — a file whose indexing retries have
 * been exhausted. Surfaced via the admin DLQ endpoint.
 */
export interface IngestionDLQRow {
  pending_id: string;
  file_id: string;
  filename: string;
  document_type?: string;
  attempts: number;
  retry_count: number;
  last_error?: string;
  completed_at?: string;
  created_at: string;
  status: 'dead_letter' | 'failed' | 'processing';
}

export interface IngestionDLQPage {
  items: IngestionDLQRow[];
  next_cursor?: string | null;
  has_more: boolean;
}

/**
 * Per-tenant embedding budget state. Ships in observe-only mode until the
 * `vault_embedding_budget_enforced` flag flips on.
 */
export interface EmbeddingBudget {
  used_tokens: number;
  cap_tokens: number;
  remaining_tokens: number;
  resets_at: string;                    // ISO 8601
  enforced: boolean;
  window: 'daily' | 'hourly';
}

export const adminVaultApi = {
  async listIngestionDLQ(cursor?: string): Promise<IngestionDLQPage> {
    const params: Record<string, unknown> | undefined = cursor ? { cursor } : undefined;
    const raw = await get<unknown>('/admin/vault/ingestion-dlq', params);
    if (Array.isArray(raw)) {
      return { items: raw as IngestionDLQRow[], next_cursor: null, has_more: false };
    }
    const obj = raw as Partial<IngestionDLQPage> & { items?: IngestionDLQRow[]; rows?: IngestionDLQRow[] };
    return {
      items: obj.items ?? obj.rows ?? [],
      next_cursor: obj.next_cursor ?? null,
      has_more: obj.has_more ?? false,
    };
  },

  async retryIngestion(pendingId: string): Promise<{ pending_id: string; status: string }> {
    return post(`/admin/vault/ingestion-retry/${encodeURIComponent(pendingId)}`, {});
  },

  async getEmbeddingBudget(): Promise<EmbeddingBudget> {
    return get<EmbeddingBudget>('/admin/vault/embedding-budget');
  },
};

// =============================================================================
// STUBBED ADMIN SUB-APIS (preserve exports for backward compat)
// =============================================================================

export const adminWorkspacesApi = {
  async list(_options?: { shared?: boolean }): Promise<AdminWorkspaceListResponse> {
    return { workspaces: [], total: 0 } as unknown as AdminWorkspaceListResponse;
  },
  async get(_workspaceId: string): Promise<AdminWorkspaceDetail> {
    return v4AdminStub('workspaces.get');
  },
  async create(_data: AdminCreateWorkspaceRequest): Promise<AdminWorkspaceDetail> {
    return v4AdminStub('workspaces.create');
  },
  async update(_workspaceId: string, _updates: AdminUpdateWorkspaceRequest): Promise<AdminWorkspaceDetail> {
    return v4AdminStub('workspaces.update');
  },
  async archive(_workspaceId: string): Promise<void> {
    return v4AdminStub('workspaces.archive');
  },
  async suspend(_workspaceId: string, _reason?: string): Promise<void> {
    return v4AdminStub('workspaces.suspend');
  },
  async restore(_workspaceId: string): Promise<void> {
    return v4AdminStub('workspaces.restore');
  },
  async listMembers(_workspaceId: string): Promise<{ members: AdminWorkspaceMember[]; total: number }> {
    return { members: [], total: 0 };
  },
  async addMember(_workspaceId: string, _data: AdminAddMemberRequest): Promise<AdminWorkspaceMember> {
    return v4AdminStub('workspaces.addMember');
  },
  async updateMemberRole(
    _workspaceId: string,
    _userId: string,
    _data: AdminUpdateMemberRequest
  ): Promise<AdminWorkspaceMember> {
    return v4AdminStub('workspaces.updateMemberRole');
  },
  async removeMember(_workspaceId: string, _userId: string): Promise<void> {
    return v4AdminStub('workspaces.removeMember');
  },
};

// =============================================================================
// ADMIN USERS API (/v1/admin/users)
// =============================================================================

export const adminUsersApi = {
  /** List org users — delegates to GET /org/users */
  async list(
    _page = 1,
    _pageSize = 20,
    _filters?: { role?: string; status?: string; search?: string }
  ): Promise<UsersListResponse> {
    const orgUsers: OrgUser[] = await orgApi.listUsers();
    const users: AdminUser[] = orgUsers.map((u) => ({
      id: u.user_id,
      user_id: u.user_id,
      email: u.email,
      name: u.username ?? u.email.split('@')[0],
      role: u.role as AdminUser['role'],
      status: u.status === 'active' ? 'active' as const : 'deactivated' as const,
      created_at: u.created_at,
      last_active_at: u.last_login_at,
    }));
    return { users, total: users.length };
  },
  async get(_userId: string): Promise<AdminUser> {
    // No single-user endpoint in v4 org API — filter from list
    const { users } = await this.list();
    const user = users.find(u => u.id === _userId || u.user_id === _userId);
    if (!user) throw new Error(`User ${_userId} not found`);
    return user;
  },
  /** Invite user — delegates to POST /org/invitations */
  async invite(request: InviteUserRequest): Promise<AdminUser> {
    const result = await orgApi.createInvitation({
      email: request.email,
      role: (request.role === 'admin' ? 'admin' : 'member') as 'admin' | 'member',
    });
    return {
      id: result.invitation_id,
      email: request.email,
      role: request.role,
      status: 'invited',
      created_at: new Date().toISOString(),
    };
  },
  /** Change role — delegates to PATCH /org/users/{id}/role */
  async updateRole(userId: string, role: AdminUser['role']): Promise<AdminUser> {
    await orgApi.updateUserRole(userId, role === 'owner' ? 'admin' : role as 'admin' | 'member');
    return this.get(userId);
  },
  /** Remove user — delegates to DELETE /org/users/{id} */
  async remove(userId: string): Promise<void> {
    return orgApi.removeUser(userId);
  },
  /** Bulk invite — delegates to POST /org/invitations/bulk */
  async bulkInvite(request: BulkInviteRequest): Promise<BulkInviteResponse> {
    const result = await orgApi.bulkInvite({
      emails: request.invitations.map(i => i.email),
      role: (request.invitations[0]?.role as 'admin' | 'member') ?? 'member',
    });
    return {
      total: result.total_invited,
      created: result.total_invited,
      skipped: result.results.filter(r => r.status !== 'invited' && r.status !== 'pending').length,
      results: result.results.map(r => ({
        email: r.email,
        status: r.status === 'invited' || r.token ? 'created' as const : 'skipped_exists' as const,
        invitation_id: r.token,
      })),
    };
  },
  /** List invitations — delegates to GET /org/invitations */
  async listInvitations(status?: string): Promise<{ invitations: AdminInvitation[] }> {
    const invitations: Invitation[] = await orgApi.listInvitations(status);
    return {
      invitations: invitations.map((inv) => ({
        id: inv.id,
        email: inv.email,
        role: inv.role as AdminInvitation['role'],
        status: inv.status as AdminInvitation['status'],
        expires_at: inv.expires_at,
        created_at: inv.created_at,
      })),
    };
  },
  /** Cancel invitation — delegates to DELETE /org/invitations/{id} */
  async cancelInvitation(invitationId: string): Promise<void> {
    return orgApi.cancelInvitation(invitationId);
  },
  async resendInvitation(_invitationId: string): Promise<void> {
    // v4 has no resend — re-invite by creating a new invitation
    console.warn('[v4] resendInvitation not directly supported — cancel and re-invite instead');
    throw new Error('[v4] resendInvitation not available');
  },
};

// =============================================================================
// ADMIN AGENTS API (/v1/admin/agents)
// =============================================================================

export const adminAgentsApi = {
  async list(
    _page = 1,
    _pageSize = 50,
    _filters?: { industry?: string; status?: string }
  ): Promise<AgentsListResponse> {
    return { verticals: [], agents: [] };
  },
  async get(_agentId: string): Promise<AdminAgent> {
    return v4AdminStub('agents.get');
  },
  async toggle(_agentId: string, _enabled: boolean): Promise<AdminAgent> {
    return v4AdminStub('agents.toggle');
  },
};

// =============================================================================
// ADMIN MODELS API (/v1/admin/models)
// =============================================================================

export const adminModelsApi = {
  async list(): Promise<ModelsListResponse> {
    return { models: [], default_model: '' };
  },
  async toggle(_modelId: string, _enabled: boolean): Promise<AdminModel> {
    return v4AdminStub('models.toggle');
  },
  async setDefault(_modelId: string): Promise<AdminModel> {
    return v4AdminStub('models.setDefault');
  },
};

// =============================================================================
// ADMIN POLICIES API (/v1/admin/policies)
// =============================================================================

export const adminPoliciesApi = {
  async list(
    _page = 1,
    _pageSize = 20,
    _filters?: { type?: string; status?: string }
  ): Promise<PoliciesListResponse> {
    return { policies: [], total: 0 };
  },
  async get(_policyId: string): Promise<AdminPolicy> {
    return v4AdminStub('policies.get');
  },
  async create(_request: CreatePolicyRequest): Promise<AdminPolicy> {
    return v4AdminStub('policies.create');
  },
  async update(_policyId: string, _request: UpdatePolicyRequest): Promise<AdminPolicy> {
    return v4AdminStub('policies.update');
  },
  async delete(_policyId: string): Promise<void> {
    return v4AdminStub('policies.delete');
  },
  async toggle(_policyId: string, _active: boolean): Promise<AdminPolicy> {
    return v4AdminStub('policies.toggle');
  },
  async upload(
    _file: File,
    _name: string,
    _policyType: string,
    _appliesTo?: string[],
  ): Promise<{ policy: AdminPolicy; extracted_chars: number; source_filename: string }> {
    return v4AdminStub('policies.upload');
  },
};

// =============================================================================
// ADMIN ROLES API (/v1/admin/roles)
// =============================================================================

export const adminRolesApi = {
  async list(): Promise<RolesListResponse> {
    return { roles: [], total: 0 };
  },
  async create(_request: CreateRoleRequest): Promise<AdminRole> {
    return v4AdminStub('roles.create');
  },
  async update(_roleId: string, _request: UpdateRoleRequest): Promise<AdminRole> {
    return v4AdminStub('roles.update');
  },
  async delete(_roleId: string): Promise<void> {
    return v4AdminStub('roles.delete');
  },
};

// =============================================================================
// ADMIN CONNECTIONS API (/v1/admin/connections)
// =============================================================================

export const adminConnectionsApi = {
  async list(): Promise<ConnectionsListResponse> {
    return { connections: [], total: 0 };
  },
  async get(_connectionId: string): Promise<AdminConnection> {
    return v4AdminStub('connections.get');
  },
  async delete(_connectionId: string): Promise<void> {
    return v4AdminStub('connections.delete');
  },
  async sync(_connectionId: string): Promise<{ status: string }> {
    return v4AdminStub('connections.sync');
  },
};

// =============================================================================
// ADMIN SSO API (/v1/admin/sso)
// =============================================================================

export const adminSSOApi = {
  async get(): Promise<AdminSSOConfig | null> {
    return null;
  },
  async update(_config: UpdateSSOConfigRequest): Promise<AdminSSOConfig> {
    return v4AdminStub('sso.update');
  },
  async delete(): Promise<void> {
    return v4AdminStub('sso.delete');
  },
  async test(): Promise<{ success: boolean; message: string }> {
    return v4AdminStub('sso.test');
  },
};

// =============================================================================
// ADMIN SHARING API (/v1/admin/sharing)
// =============================================================================

export const adminSharingApi = {
  async get(): Promise<AdminSharingSettings> {
    return v4AdminStub('sharing.get');
  },
  async update(_settings: Partial<AdminSharingSettings>): Promise<AdminSharingSettings> {
    return v4AdminStub('sharing.update');
  },
};

// =============================================================================
// ADMIN EXPORTS API (/v1/admin/exports)
// =============================================================================

export const adminExportsApi = {
  async get(): Promise<AdminExportSettings> {
    return v4AdminStub('exports.get');
  },
  async update(_settings: Partial<AdminExportSettings>): Promise<AdminExportSettings> {
    return v4AdminStub('exports.update');
  },
  async toggleFormat(_formatId: string, _enabled: boolean): Promise<AdminExportFormat> {
    return v4AdminStub('exports.toggleFormat');
  },
};

// =============================================================================
// ADMIN ACTIVITY API (/v1/admin/activity)
// =============================================================================

export const adminActivityApi = {
  /** Activity log — delegates to GET /org/activity */
  async list(
    page = 1,
    pageSize = 50,
    filters?: {
      event_type?: string;
      actor_id?: string;
      resource_type?: string;
      start_date?: string;
      end_date?: string;
    }
  ): Promise<ActivityListResponse> {
    const entries: ActivityLogEntry[] = await orgApi.getActivityLog({
      action: filters?.event_type,
      resource_type: filters?.resource_type,
      page,
      page_size: pageSize,
    });
    const mapped: AdminActivityLog[] = entries.map((e) => ({
      id: e.id,
      actor_id: e.actor_id,
      actor_email: e.actor_email,
      resource_type: e.resource_type,
      resource_id: e.resource_id,
      action: e.action,
      details: e.details,
      created_at: e.created_at,
    }));
    return { entries: mapped, total: mapped.length, has_more: mapped.length >= pageSize };
  },
};

// =============================================================================
// ADMIN ANALYTICS API (/v1/admin/analytics)
// =============================================================================

export const adminAnalyticsApi = {
  async getOverview(_period?: { start: string; end: string }): Promise<AdminAnalytics> {
    return v4AdminStub('analytics.getOverview');
  },
  async getAgentAnalytics(
    _period?: { start: string; end: string }
  ): Promise<AdminAgentAnalytics[]> {
    return [];
  },
  async getUserAnalytics(
    _period?: { start: string; end: string }
  ): Promise<AdminUserAnalytics[]> {
    return [];
  },
};

// =============================================================================
// ADMIN BILLING API (/v1/admin/billing)
// =============================================================================

export const adminBillingApi = {
  /** Org billing — delegates to GET /org/billing */
  async get(): Promise<AdminBilling> {
    const billing: OrgBilling = await orgApi.getBilling();
    return {
      plan_id: billing.plan,
      plan_name: billing.plan,
      status: 'active',
      seats: { used: billing.by_user?.length ?? 0, total: 0 },
      current_period_end: billing.billing_period?.end ?? '',
      amount: billing.cost_usd ?? 0,
      currency: 'USD',
    };
  },
};

// =============================================================================
// ADMIN ORGANIZATION API (/v1/admin/organization)
// =============================================================================

export const adminOrganizationApi = {
  /** Get org profile — delegates to GET /org/settings */
  async get(): Promise<AdminOrganization> {
    const settings: OrgSettings = await orgApi.getSettings();
    const branding = settings.settings?.branding ?? {};
    return {
      id: settings.slug,
      name: settings.name,
      slug: settings.slug,
      logo_url:
        branding.logo_url ||
        (branding.logo_file_id
          ? `/api/backend/v1/vault/files/${branding.logo_file_id}/download`
          : undefined),
      settings: {
        default_workspace_id: undefined,
        allowed_email_domains: [],
        require_2fa: false,
        session_timeout_minutes: 60,
        password_policy: {
          min_length: 8,
          require_uppercase: true,
          require_numbers: true,
          require_symbols: false,
        },
      },
      created_at: '',
      updated_at: '',
    };
  },
  /** Update org — delegates to PATCH /org/settings */
  async update(updates: Partial<AdminOrganization>): Promise<AdminOrganization> {
    await orgApi.updateSettings({
      name: updates.name,
    });
    return this.get();
  },
};

// =============================================================================
// ADMIN BRANDING API (/v1/admin/branding)
// =============================================================================

export const adminBrandingApi = {
  /** Get branding — delegates to GET /org/settings → settings.branding */
  async get(): Promise<AdminBranding> {
    const settings: OrgSettings = await orgApi.getSettings();
    const b = settings.settings?.branding ?? {};
    return {
      company_name: b.company_name ?? settings.name ?? '',
      primary_color: b.primary_color ?? '#1a365d',
      secondary_color: b.secondary_color ?? '#2b6cb0',
      header_text: b.header_text ?? '',
      footer_text: b.footer_text ?? '',
      logo_url: b.logo_file_id,
    } as AdminBranding;
  },
  /** Update branding — delegates to PATCH /org/settings with branding key */
  async update(brandingUpdates: Partial<AdminBranding>): Promise<AdminBranding> {
    await orgApi.updateSettings({
      branding: {
        company_name: brandingUpdates.company_name,
        primary_color: brandingUpdates.primary_color,
        secondary_color: brandingUpdates.secondary_color,
        header_text: brandingUpdates.header_text,
        footer_text: brandingUpdates.footer_text,
      },
    });
    return this.get();
  },
  async uploadLogo(_file: File): Promise<{ logo_url: string }> {
    return v4AdminStub('branding.uploadLogo');
  },
  async deleteLogo(): Promise<void> {
    return v4AdminStub('branding.deleteLogo');
  },
  async listTemplates(_format?: string): Promise<{ templates: AdminTemplate[] }> {
    return { templates: [] };
  },
  async uploadTemplate(_file: File, _metadata: { name: string; format: string }): Promise<AdminTemplate> {
    return v4AdminStub('branding.uploadTemplate');
  },
  async getTemplate(_templateId: string): Promise<AdminTemplate> {
    return v4AdminStub('branding.getTemplate');
  },
  async deleteTemplate(_templateId: string): Promise<void> {
    return v4AdminStub('branding.deleteTemplate');
  },
};

// =============================================================================
// ADMIN DATA EXPORT API (/v1/admin/exports/data-export) — GDPR
// =============================================================================

export const adminDataExportApi = {
  async request(): Promise<DataExportStatus> {
    return v4AdminStub('dataExport.request');
  },
  async getStatus(_exportId: string): Promise<DataExportStatus> {
    return v4AdminStub('dataExport.getStatus');
  },
  async list(): Promise<{ exports: DataExportStatus[] }> {
    return { exports: [] };
  },
};

// =============================================================================
// ADMIN SECTIONS API (/v1/admin/sections) — Navigation
// =============================================================================

export const adminSectionsApi = {
  async get(): Promise<{ sections: AdminSection[] }> {
    return { sections: [] };
  },
};

// =============================================================================
// EXPORTS
// =============================================================================

export default {
  v4: adminV4Api,
  workspaces: adminWorkspacesApi,
  users: adminUsersApi,
  agents: adminAgentsApi,
  models: adminModelsApi,
  policies: adminPoliciesApi,
  roles: adminRolesApi,
  connections: adminConnectionsApi,
  sso: adminSSOApi,
  sharing: adminSharingApi,
  exports: adminExportsApi,
  activity: adminActivityApi,
  analytics: adminAnalyticsApi,
  billing: adminBillingApi,
  organization: adminOrganizationApi,
  branding: adminBrandingApi,
  dataExport: adminDataExportApi,
  sections: adminSectionsApi,
};
