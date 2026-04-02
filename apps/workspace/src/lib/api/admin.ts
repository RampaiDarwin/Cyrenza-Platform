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

import { get, post, put, patch, del, upload } from './client';
import { ApiError } from './errors';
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

export interface AdminOrganization {
  id: string;
  name: string;
  slug: string;
  logo_url?: string;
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
  primary_color?: string;
  secondary_color?: string;
  accent_color?: string;
  logo_url?: string;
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
// ADMIN WORKSPACES API (/v1/admin/workspaces)
// =============================================================================

export const adminWorkspacesApi = {
  // ===========================================================================
  // WORKSPACE CRUD
  // ===========================================================================

  /**
   * List ALL org workspaces
   * GET /admin/workspaces
   */
  async list(options?: { shared?: boolean }): Promise<AdminWorkspaceListResponse> {
    const params = new URLSearchParams();
    if (options?.shared !== undefined) {
      params.append('shared', String(options.shared));
    }
    const queryString = params.toString();
    return get(`/admin/workspaces${queryString ? `?${queryString}` : ''}`);
  },

  /**
   * Get workspace details
   * GET /admin/workspaces/{id}
   */
  async get(workspaceId: string): Promise<AdminWorkspaceDetail> {
    return get<AdminWorkspaceDetail>(`/admin/workspaces/${workspaceId}`);
  },

  /**
   * Create workspace (for any user)
   * POST /admin/workspaces
   */
  async create(data: AdminCreateWorkspaceRequest): Promise<AdminWorkspaceDetail> {
    return post<AdminWorkspaceDetail>('/admin/workspaces', data);
  },

  /**
   * Update workspace
   * PATCH /admin/workspaces/{id}
   */
  async update(workspaceId: string, updates: AdminUpdateWorkspaceRequest): Promise<AdminWorkspaceDetail> {
    return patch<AdminWorkspaceDetail>(`/admin/workspaces/${workspaceId}`, updates);
  },

  /**
   * Archive workspace (soft delete)
   * DELETE /admin/workspaces/{id}
   */
  async archive(workspaceId: string): Promise<void> {
    return del(`/admin/workspaces/${workspaceId}`);
  },

  /**
   * Suspend workspace
   * POST /admin/workspaces/{id}/suspend
   */
  async suspend(workspaceId: string, reason?: string): Promise<void> {
    return post(`/admin/workspaces/${workspaceId}/suspend`, { reason });
  },

  /**
   * Restore suspended workspace
   * POST /admin/workspaces/{id}/restore
   */
  async restore(workspaceId: string): Promise<void> {
    return post(`/admin/workspaces/${workspaceId}/restore`, {});
  },

  // ===========================================================================
  // MEMBER MANAGEMENT
  // ===========================================================================

  /**
   * List members
   * GET /admin/workspaces/{id}/members
   */
  async listMembers(workspaceId: string): Promise<{ members: AdminWorkspaceMember[]; total: number }> {
    return get(`/admin/workspaces/${workspaceId}/members`);
  },

  /**
   * Add member
   * POST /admin/workspaces/{id}/members
   */
  async addMember(workspaceId: string, data: AdminAddMemberRequest): Promise<AdminWorkspaceMember> {
    return post<AdminWorkspaceMember>(`/admin/workspaces/${workspaceId}/members`, data);
  },

  /**
   * Update member role
   * PATCH /admin/workspaces/{id}/members/{user_id}
   */
  async updateMemberRole(
    workspaceId: string,
    userId: string,
    data: AdminUpdateMemberRequest
  ): Promise<AdminWorkspaceMember> {
    return patch<AdminWorkspaceMember>(`/admin/workspaces/${workspaceId}/members/${userId}`, data);
  },

  /**
   * Remove member
   * DELETE /admin/workspaces/{id}/members/{user_id}
   */
  async removeMember(workspaceId: string, userId: string): Promise<void> {
    return del(`/admin/workspaces/${workspaceId}/members/${userId}`);
  },
};

// =============================================================================
// ADMIN USERS API (/v1/admin/users)
// =============================================================================

export const adminUsersApi = {
  /**
   * List all users in organization
   * GET /admin/users
   */
  async list(
    page = 1,
    pageSize = 20,
    filters?: { role?: string; status?: string; search?: string }
  ): Promise<UsersListResponse> {
    return get('/admin/users', { page, page_size: pageSize, ...filters });
  },

  /**
   * Get user details
   * GET /admin/users/{id}
   */
  async get(userId: string): Promise<AdminUser> {
    return get<AdminUser>(`/admin/users/${userId}`);
  },

  /**
   * Invite a new user
   * POST /admin/users/invite
   */
  async invite(request: InviteUserRequest): Promise<AdminUser> {
    return post<AdminUser>('/admin/users/invite', request);
  },

  /**
   * Update user role
   * PATCH /admin/users/{user_id}/role
   */
  async updateRole(userId: string, role: AdminUser['role']): Promise<AdminUser> {
    return patch<AdminUser>(`/admin/users/${userId}/role`, { role });
  },

  /**
   * Remove user from organization
   * DELETE /admin/users/{id}
   */
  async remove(userId: string): Promise<void> {
    return del(`/admin/users/${userId}`);
  },

  /**
   * Bulk invite users
   * POST /admin/users/bulk-invite
   */
  async bulkInvite(request: BulkInviteRequest): Promise<BulkInviteResponse> {
    return post('/admin/users/bulk-invite', request);
  },

  /**
   * List pending invitations
   * GET /admin/users/invitations
   */
  async listInvitations(status?: string): Promise<{ invitations: AdminInvitation[] }> {
    return get('/admin/users/invitations', status ? { status } : undefined);
  },

  /**
   * Cancel a pending invitation
   * DELETE /admin/users/invitations/{id}
   */
  async cancelInvitation(invitationId: string): Promise<void> {
    return del(`/admin/users/invitations/${invitationId}`);
  },

  /**
   * Resend an invitation
   * POST /admin/users/invitations/{id}/resend
   */
  async resendInvitation(invitationId: string): Promise<void> {
    return post(`/admin/users/invitations/${invitationId}/resend`, {});
  },
};

// =============================================================================
// ADMIN AGENTS API (/v1/admin/agents)
// =============================================================================

export const adminAgentsApi = {
  /**
   * List managed agents
   * GET /admin/agents
   */
  async list(
    page = 1,
    pageSize = 50,
    filters?: { industry?: string; status?: string }
  ): Promise<AgentsListResponse> {
    return get('/admin/agents', { page, page_size: pageSize, ...filters });
  },

  /**
   * Get agent details
   * GET /admin/agents/{agent_id}
   */
  async get(agentId: string): Promise<AdminAgent> {
    return get<AdminAgent>(`/admin/agents/${agentId}`);
  },

  /**
   * Toggle agent enabled/disabled
   * PUT /admin/agents/{agent_id}/toggle
   */
  async toggle(agentId: string, enabled: boolean): Promise<AdminAgent> {
    return put<AdminAgent>(`/admin/agents/${agentId}/toggle`, { enabled });
  },
};

// =============================================================================
// ADMIN MODELS API (/v1/admin/models)
// =============================================================================

export const adminModelsApi = {
  /**
   * List managed models
   * GET /admin/models
   */
  async list(): Promise<ModelsListResponse> {
    return get('/admin/models');
  },

  /**
   * Toggle model enabled/disabled
   * PUT /admin/models/{model_id}/toggle
   */
  async toggle(modelId: string, enabled: boolean): Promise<AdminModel> {
    return put<AdminModel>(`/admin/models/${modelId}/toggle`, { enabled });
  },

  /**
   * Set default model
   * PUT /admin/models/default
   */
  async setDefault(modelId: string): Promise<AdminModel> {
    return put<AdminModel>('/admin/models/default', { model_id: modelId });
  },
};

// =============================================================================
// ADMIN POLICIES API (/v1/admin/policies)
// =============================================================================

export const adminPoliciesApi = {
  /**
   * List policies
   * GET /admin/policies
   */
  async list(
    page = 1,
    pageSize = 20,
    filters?: { type?: string; status?: string }
  ): Promise<PoliciesListResponse> {
    return get('/admin/policies', { page, page_size: pageSize, ...filters });
  },

  /**
   * Get policy details
   * GET /admin/policies/{policy_id}
   */
  async get(policyId: string): Promise<AdminPolicy> {
    return get<AdminPolicy>(`/admin/policies/${policyId}`);
  },

  /**
   * Create policy
   * POST /admin/policies
   */
  async create(request: CreatePolicyRequest): Promise<AdminPolicy> {
    return post<AdminPolicy>('/admin/policies', request);
  },

  /**
   * Update policy
   * PUT /admin/policies/{policy_id}
   */
  async update(policyId: string, request: UpdatePolicyRequest): Promise<AdminPolicy> {
    return put<AdminPolicy>(`/admin/policies/${policyId}`, request);
  },

  /**
   * Delete policy
   * DELETE /admin/policies/{policy_id}
   */
  async delete(policyId: string): Promise<void> {
    return del(`/admin/policies/${policyId}`);
  },

  /**
   * Toggle policy active/inactive
   * PUT /admin/policies/{policy_id}/toggle
   */
  async toggle(policyId: string, active: boolean): Promise<AdminPolicy> {
    return put<AdminPolicy>(`/admin/policies/${policyId}/toggle`, { active });
  },

  /**
   * Upload policy document (PDF/DOCX → auto text extraction)
   * POST /admin/policies/upload
   */
  async upload(
    file: File,
    name: string,
    policyType: string,
    appliesTo?: string[],
  ): Promise<{ policy: AdminPolicy; extracted_chars: number; source_filename: string }> {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('name', name);
    formData.append('policy_type', policyType);
    if (appliesTo) formData.append('applies_to', JSON.stringify(appliesTo));
    return upload(`/admin/policies/upload`, formData);
  },
};

// =============================================================================
// ADMIN ROLES API (/v1/admin/roles)
// =============================================================================

export const adminRolesApi = {
  /**
   * List roles
   * GET /admin/roles
   */
  async list(): Promise<RolesListResponse> {
    return get('/admin/roles');
  },

  /**
   * Create role
   * POST /admin/roles
   */
  async create(request: CreateRoleRequest): Promise<AdminRole> {
    return post<AdminRole>('/admin/roles', request);
  },

  /**
   * Update role
   * PUT /admin/roles/{role_id}
   */
  async update(roleId: string, request: UpdateRoleRequest): Promise<AdminRole> {
    return put<AdminRole>(`/admin/roles/${roleId}`, request);
  },

  /**
   * Delete role
   * DELETE /admin/roles/{role_id}
   */
  async delete(roleId: string): Promise<void> {
    return del(`/admin/roles/${roleId}`);
  },
};

// =============================================================================
// ADMIN CONNECTIONS API (/v1/admin/connections)
// =============================================================================

export const adminConnectionsApi = {
  /**
   * List all connections in org
   * GET /admin/connections
   */
  async list(): Promise<ConnectionsListResponse> {
    return get('/admin/connections');
  },

  /**
   * Get connection details
   * GET /admin/connections/{connection_id}
   */
  async get(connectionId: string): Promise<AdminConnection> {
    return get<AdminConnection>(`/admin/connections/${connectionId}`);
  },

  /**
   * Delete connection
   * DELETE /admin/connections/{connection_id}
   */
  async delete(connectionId: string): Promise<void> {
    return del(`/admin/connections/${connectionId}`);
  },

  /**
   * Trigger sync for connection
   * POST /admin/connections/{connection_id}/sync
   */
  async sync(connectionId: string): Promise<{ status: string }> {
    return post(`/admin/connections/${connectionId}/sync`, {});
  },
};

// =============================================================================
// ADMIN SSO API (/v1/admin/sso)
// =============================================================================

export const adminSSOApi = {
  /**
   * Get SSO configuration
   * GET /admin/sso
   */
  async get(): Promise<AdminSSOConfig | null> {
    return get('/admin/sso');
  },

  /**
   * Update SSO configuration
   * PUT /admin/sso
   */
  async update(config: UpdateSSOConfigRequest): Promise<AdminSSOConfig> {
    return put<AdminSSOConfig>('/admin/sso', config);
  },

  /**
   * Delete SSO configuration
   * DELETE /admin/sso
   */
  async delete(): Promise<void> {
    return del('/admin/sso');
  },

  /**
   * Test SSO configuration
   * POST /admin/sso/test
   */
  async test(): Promise<{ success: boolean; message: string }> {
    return post('/admin/sso/test', {});
  },
};

// =============================================================================
// ADMIN SHARING API (/v1/admin/sharing)
// =============================================================================

export const adminSharingApi = {
  /**
   * Get sharing settings
   * GET /admin/sharing
   */
  async get(): Promise<AdminSharingSettings> {
    return get<AdminSharingSettings>('/admin/sharing');
  },

  /**
   * Update sharing settings
   * PUT /admin/sharing
   */
  async update(settings: Partial<AdminSharingSettings>): Promise<AdminSharingSettings> {
    return put<AdminSharingSettings>('/admin/sharing', settings);
  },
};

// =============================================================================
// ADMIN EXPORTS API (/v1/admin/exports)
// =============================================================================

export const adminExportsApi = {
  /**
   * Get export settings
   * GET /admin/exports
   */
  async get(): Promise<AdminExportSettings> {
    return get<AdminExportSettings>('/admin/exports');
  },

  /**
   * Update export settings
   * PUT /admin/exports
   */
  async update(settings: Partial<AdminExportSettings>): Promise<AdminExportSettings> {
    return put<AdminExportSettings>('/admin/exports', settings);
  },

  /**
   * Toggle export format
   * PUT /admin/exports/formats/{format_id}/toggle
   */
  async toggleFormat(formatId: string, enabled: boolean): Promise<AdminExportFormat> {
    return put<AdminExportFormat>(`/admin/exports/formats/${formatId}/toggle`, { enabled });
  },
};

// =============================================================================
// ADMIN ACTIVITY API (/v1/admin/activity)
// =============================================================================

export const adminActivityApi = {
  /**
   * Get activity logs
   * GET /admin/activity
   */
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
    return get('/admin/activity', { page, page_size: pageSize, ...filters });
  },
};

// =============================================================================
// ADMIN ANALYTICS API (/v1/admin/analytics)
// =============================================================================

// Guard: backend returns { status: "error", error_code: "E7010" } as 200 OK
// when the analytics service is unavailable. Convert to a thrown error.
function assertNotAnalyticsError(data: unknown): void {
  const obj = data as Record<string, unknown> | null;
  if (obj && obj.status === 'error') {
    throw new ApiError(
      (obj.message as string) || 'Analytics service unavailable',
      (obj.error_code as string) || 'ANALYTICS_ERROR',
      503,
    );
  }
}

export const adminAnalyticsApi = {
  /**
   * Get analytics overview
   * GET /admin/analytics
   */
  async getOverview(period?: { start: string; end: string }): Promise<AdminAnalytics> {
    const data = await get<AdminAnalytics>('/admin/analytics', period);
    assertNotAnalyticsError(data);
    return data;
  },

  /**
   * Get agent analytics
   * GET /admin/analytics/agents
   */
  async getAgentAnalytics(
    period?: { start: string; end: string }
  ): Promise<AdminAgentAnalytics[]> {
    const data = await get<{ agents?: AdminAgentAnalytics[] }>('/admin/analytics/agents', period);
    assertNotAnalyticsError(data);
    return data.agents ?? [];
  },

  /**
   * Get user analytics
   * GET /admin/analytics/users
   */
  async getUserAnalytics(
    period?: { start: string; end: string }
  ): Promise<AdminUserAnalytics[]> {
    const data = await get<{ users?: AdminUserAnalytics[] }>('/admin/analytics/users', period);
    assertNotAnalyticsError(data);
    return data.users ?? [];
  },
};

// =============================================================================
// ADMIN BILLING API (/v1/admin/billing)
// =============================================================================

export const adminBillingApi = {
  /**
   * Get billing info
   * GET /admin/billing
   */
  async get(): Promise<AdminBilling> {
    return get<AdminBilling>('/admin/billing');
  },
};

// =============================================================================
// ADMIN ORGANIZATION API (/v1/admin/organization)
// =============================================================================

export const adminOrganizationApi = {
  /**
   * Get organization settings
   * GET /admin/organization
   */
  async get(): Promise<AdminOrganization> {
    return get<AdminOrganization>('/admin/organization');
  },

  /**
   * Update organization settings
   * PUT /admin/organization
   */
  async update(updates: Partial<AdminOrganization>): Promise<AdminOrganization> {
    return put<AdminOrganization>('/admin/organization', updates);
  },
};

// =============================================================================
// ADMIN BRANDING API (/v1/admin/branding)
// =============================================================================

export const adminBrandingApi = {
  async get(): Promise<AdminBranding> {
    return get<AdminBranding>('/admin/branding');
  },

  async update(settings: Partial<AdminBranding>): Promise<AdminBranding> {
    return put<AdminBranding>('/admin/branding', settings);
  },

  async uploadLogo(file: File): Promise<{ logo_url: string }> {
    const formData = new FormData();
    formData.append('file', file);
    return upload('/admin/branding/logo', formData);
  },

  async deleteLogo(): Promise<void> {
    return del('/admin/branding/logo');
  },

  async listTemplates(format?: string): Promise<{ templates: AdminTemplate[] }> {
    return get('/admin/branding/templates', format ? { format } : undefined);
  },

  async uploadTemplate(file: File, metadata: { name: string; format: string }): Promise<AdminTemplate> {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('name', metadata.name);
    formData.append('format', metadata.format);
    return upload('/admin/branding/templates', formData);
  },

  async getTemplate(templateId: string): Promise<AdminTemplate> {
    return get<AdminTemplate>(`/admin/branding/templates/${templateId}`);
  },

  async deleteTemplate(templateId: string): Promise<void> {
    return del(`/admin/branding/templates/${templateId}`);
  },
};

// =============================================================================
// ADMIN DATA EXPORT API (/v1/admin/exports/data-export) — GDPR
// =============================================================================

export const adminDataExportApi = {
  async request(): Promise<DataExportStatus> {
    return post<DataExportStatus>('/admin/exports/data-export', {});
  },

  async getStatus(exportId: string): Promise<DataExportStatus> {
    return get<DataExportStatus>(`/admin/exports/data-export/${exportId}`);
  },

  async list(): Promise<{ exports: DataExportStatus[] }> {
    return get('/admin/exports/data-export');
  },
};

// =============================================================================
// ADMIN SECTIONS API (/v1/admin/sections) — Navigation
// =============================================================================

export const adminSectionsApi = {
  async get(): Promise<{ sections: AdminSection[] }> {
    return get('/admin/sections');
  },
};

// =============================================================================
// EXPORTS
// =============================================================================

export default {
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
