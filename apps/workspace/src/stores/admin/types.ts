/**
 * Cyrenza Admin Store Types
 * Admin settings and organization management
 */

// =============================================================================
// ORGANIZATION
// =============================================================================

export interface OrganizationSettings {
  /** If true, members can create shared/project workspaces. If false, only admins can. */
  allow_member_workspace_creation: boolean;
}

export interface OrganizationProfile {
  id: string;
  name: string;
  logo_url?: string;
  branding: OrganizationBranding;
  settings: OrganizationSettings;
  custom_domain?: string;
  created_at: string;
  updated_at: string;
}

export interface OrganizationBranding {
  primary_color: string;
  secondary_color: string;
  accent_color: string;
  favicon_url?: string;
}

// =============================================================================
// USERS
// =============================================================================

export type UserRole = 'owner' | 'admin' | 'member' | 'viewer';

export type UserStatus = 'active' | 'pending' | 'suspended';

export interface AdminUser {
  id: string;
  email: string;
  name: string;
  avatar_url?: string;
  role: UserRole;
  status: UserStatus;
  last_active?: string;
  created_at: string;
  invited_by?: string;
}

export interface UserInvite {
  email: string;
  role: UserRole;
  message?: string;
}

// =============================================================================
// ROLES
// =============================================================================

export interface Permission {
  id: string;
  name: string;
  description: string;
  category: 'workspace' | 'vault' | 'records' | 'agents' | 'settings' | 'billing';
}

export interface Role {
  id: string;
  name: string;
  description: string;
  permissions: string[]; // Permission IDs
  is_system: boolean; // System roles can't be deleted
  user_count: number;
  created_at: string;
  updated_at: string;
}

// =============================================================================
// SSO (Single Sign-On)
// =============================================================================

export type SSOProviderType = 'saml' | 'oidc' | 'google' | 'microsoft' | 'okta';

export type SSOStatus = 'active' | 'inactive' | 'pending';

export interface SSOProvider {
  id: string;
  name: string;
  type: SSOProviderType;
  status: SSOStatus;
  domain: string; // e.g., "acmecorp.com"
  metadata_url?: string; // For SAML
  client_id?: string; // For OIDC
  issuer_url?: string; // For OIDC
  auto_provision: boolean; // Auto-create users on first login
  default_role: 'admin' | 'member' | 'viewer';
  user_count: number;
  last_login?: string;
  created_at: string;
  updated_at: string;
}

// =============================================================================
// ADMIN WORKSPACES (/v1/admin/workspaces)
// =============================================================================

export type WorkspaceStatus = 'active' | 'archived' | 'suspended';

// Admin API Request Types
export interface AdminCreateWorkspaceRequest {
  name: string;
  shared: boolean;
  description?: string;
  owner_id: string;
}

export interface AdminUpdateWorkspaceRequest {
  name?: string;
  description?: string;
  shared?: boolean;
}

// Admin API Response Types
export interface AdminWorkspaceMember {
  user_id: string;
  email: string;
  name: string;
  role: 'owner' | 'editor' | 'viewer';
  joined_at: string;
}

export interface AdminWorkspaceSummary {
  workspace_id: string;
  name: string;
  shared: boolean;
  owner_id: string;
  owner_email: string;
  member_count: number;
  created_at: string;
  last_activity?: string;
}

export interface AdminWorkspaceDetail {
  workspace_id: string;
  name: string;
  shared: boolean;
  description?: string;
  owner_id: string;
  members: AdminWorkspaceMember[];
  document_count: number;
  artifact_count: number;
  created_at: string;
  last_activity?: string;
}

export interface AdminWorkspaceListResponse {
  workspaces: AdminWorkspaceSummary[];
  total: number;
  personal_count: number;
  shared_count: number;
}

export interface AdminAddMemberRequest {
  user_id: string;
  role: 'owner' | 'editor' | 'viewer';
}

export interface AdminUpdateMemberRequest {
  role: 'owner' | 'editor' | 'viewer';
}

// Legacy AdminWorkspace for backward compatibility with UI
export interface AdminWorkspace {
  id: string;
  name: string;
  description: string;
  slug: string;
  status: WorkspaceStatus;
  owner_id: string;
  owner_email?: string;
  shared?: boolean;
  member_count: number;
  document_count?: number;
  artifact_count?: number;
  storage_used: number;
  storage_limit: number;
  created_at: string;
  updated_at: string;
  last_activity?: string;
}

// =============================================================================
// AGENTS
// =============================================================================

export type AgentStatus = 'active' | 'inactive' | 'maintenance';

export type AgentIndustry = 
  | 'Business'
  | 'Consulting'
  | 'Finance'
  | 'Insurance'
  | 'Residential Real Estate'
  | 'Commercial Real Estate'
  | 'Legal'
  | 'Marketing';

export interface AdminAgent {
  id: number;
  name: string;
  industry: AgentIndustry;
  description: string;
  status: AgentStatus;
  usage_count: number;
  last_used?: string;
  created_at: string;
  updated_at: string;
}

// =============================================================================
// MODELS
// =============================================================================

export type ModelProvider = 'OpenAI' | 'Anthropic' | 'Google' | 'xAI' | 'Mistral' | 'Cohere';

export type ModelStatus = 'enabled' | 'disabled' | 'rate_limited';

export interface AdminModel {
  id: string;
  name: string;
  display_name: string;
  provider: ModelProvider;
  model_id: string; // e.g., "claude-sonnet-4-6", "gpt-5.4"
  status: ModelStatus;
  context_window: number;
  max_output_tokens: number;
  cost_per_1k_input: number; // in USD
  cost_per_1k_output: number; // in USD
  usage_count: number;
  total_tokens_used: number;
  is_default: boolean;
  capabilities: string[]; // e.g., ['chat', 'vision', 'function_calling']
  created_at: string;
  updated_at: string;
}

// =============================================================================
// CONNECTIONS
// =============================================================================

export type ConnectionCategory = 'storage' | 'productivity' | 'crm' | 'communication';
export type ConnectionStatus = 'connected' | 'disconnected' | 'error' | 'pending';

export interface AdminConnection {
  id: string;
  name: string;
  description: string;
  category: ConnectionCategory;
  logo: string; // Path to logo in /Logos/
  status: ConnectionStatus;
  connected_by?: string;
  connected_at?: string;
  last_sync?: string;
  permissions: string[];
  config?: Record<string, string | boolean>;
}

// =============================================================================
// SHARING
// =============================================================================

export type SharingVisibility = 'private' | 'team' | 'organization' | 'public';
export type SharingResourceType = 'workspace' | 'conversation' | 'artifact' | 'policy' | 'template';

export interface SharingRule {
  id: string;
  name: string;
  description: string;
  resource_type: SharingResourceType;
  visibility: SharingVisibility;
  allow_external: boolean;
  require_approval: boolean;
  expire_after_days?: number;
  enabled: boolean;
  created_at: string;
  updated_at: string;
}

export interface SharedLink {
  id: string;
  resource_id: string;
  resource_type: SharingResourceType;
  resource_name: string;
  visibility: SharingVisibility;
  created_by: string;
  created_at: string;
  expires_at?: string;
  access_count: number;
  last_accessed?: string;
  is_active: boolean;
}

// =============================================================================
// EXPORTS
// =============================================================================

export type ExportFormat = 'csv' | 'json' | 'xlsx' | 'pdf';
export type ExportDataType = 'conversations' | 'artifacts' | 'users' | 'agents' | 'activity' | 'analytics';
export type ExportStatus = 'pending' | 'processing' | 'completed' | 'failed';
export type ExportScheduleFrequency = 'daily' | 'weekly' | 'monthly';

export interface ExportJob {
  id: string;
  name: string;
  data_type: ExportDataType;
  format: ExportFormat;
  status: ExportStatus;
  file_url?: string;
  file_size?: number; // in bytes
  created_by: string;
  created_at: string;
  completed_at?: string;
  error_message?: string;
  filters?: Record<string, string>;
}

export interface ScheduledExport {
  id: string;
  name: string;
  data_type: ExportDataType;
  format: ExportFormat;
  frequency: ExportScheduleFrequency;
  enabled: boolean;
  recipients: string[]; // email addresses
  last_run?: string;
  next_run: string;
  created_by: string;
  created_at: string;
}

// =============================================================================
// ANALYTICS
// =============================================================================

export type AnalyticsPeriod = '7d' | '30d' | '90d' | '12m';
export type AnalyticsMetricType = 'conversations' | 'tokens' | 'users' | 'agents' | 'artifacts' | 'cost';

export interface AnalyticsOverview {
  total_conversations: number;
  conversations_change: number; // percentage change from previous period
  total_tokens: number;
  tokens_change: number;
  active_users: number;
  users_change: number;
  total_cost: number;
  cost_change: number;
  avg_response_time: number; // in seconds
  response_time_change: number;
  artifacts_created: number;
  artifacts_change: number;
}

export interface AnalyticsDataPoint {
  date: string;
  value: number;
}

export interface AnalyticsAgentUsage {
  agent_id: number;
  agent_name: string;
  industry: string;
  conversations: number;
  tokens_used: number;
  avg_rating: number;
}

export interface AnalyticsModelUsage {
  model_id: string;
  model_name: string;
  provider: string;
  requests: number;
  tokens_input: number;
  tokens_output: number;
  cost: number;
}

export interface AnalyticsUserActivity {
  user_id: string;
  user_name: string;
  conversations: number;
  tokens_used: number;
  last_active: string;
}

// =============================================================================
// ACTIVITY LOG
// =============================================================================

export type ActivityCategory = 'user' | 'system' | 'security' | 'billing' | 'integration';
export type ActivitySeverity = 'info' | 'warning' | 'error' | 'critical';

export interface ActivityLogEntry {
  id: string;
  category: ActivityCategory;
  severity: ActivitySeverity;
  action: string;
  description: string;
  user_id?: string;
  user_name?: string;
  user_email?: string;
  ip_address?: string;
  user_agent?: string;
  resource_type?: string;
  resource_id?: string;
  metadata?: Record<string, string | number | boolean>;
  created_at: string;
}

// =============================================================================
// POLICIES
// =============================================================================

export type PolicyType = 'procedure' | 'guideline' | 'rule' | 'standard';

export interface PolicyScope {
  agents: string[]; // Agent IDs or 'all'
  industries: string[]; // Industry/vertical names or 'all'
}

export interface AdminPolicy {
  id: string;
  name: string;
  description: string;
  type: PolicyType;
  content: string; // The actual policy text/instructions
  scope: PolicyScope;
  enabled: boolean;
  created_by: string;
  created_at: string;
  updated_at: string;
}

// =============================================================================
// ADMIN TABS
// =============================================================================

/**
 * v4 Admin tabs — 6 focused areas matching the org API surface.
 * Legacy tab IDs kept as union members for backward compat with store persistence.
 */
export type AdminTab =
  // v4 active tabs
  | 'people'         // Users + Invitations (GET/POST /org/users, /org/invitations)
  | 'settings'       // Org config + industries + agent control (GET/PATCH /org/settings, POST/DELETE /org/industries)
  | 'branding'       // Company branding for docs (PATCH /org/settings → branding key)
  | 'usage'          // Billing dashboard (GET /org/billing)
  | 'activity'       // Audit log (GET /org/activity)
  | 'templates'      // v4 April 2026 — artifact templates (GET/POST/DELETE /vault/templates)
  | 'learning'       // v4 April 2026 — Phase 6 human-in-the-loop refinement review
  | 'flags'          // v4 April 2026 — Phase 4 tenant feature flag overrides
  | 'document-types' // v4 April 2026 — Phase 7 Stage 4 per-tenant template overrides + house style
  | 'ingestion-dlq'  // v4 April 2026 — Vault Tranche 3 ingestion dead-letter queue + embedding budget
  // Legacy tab IDs (kept for store persistence compat — map to v4 tabs)
  | 'organization'
  | 'billing'
  | 'users'
  | 'roles'
  | 'sso'
  | 'workspaces'
  | 'agents'
  | 'models'
  | 'policies'
  | 'connections'
  | 'sharing'
  | 'exports'
  | 'analytics';

// =============================================================================
// STORE STATE & ACTIONS
// =============================================================================

export interface AdminState {
  // Organization
  organization: OrganizationProfile | null;
  
  // Users
  users: AdminUser[];
  usersLoading: boolean;
  
  // Roles
  roles: Role[];
  permissions: Permission[];
  rolesLoading: boolean;
  
  // SSO
  ssoProviders: SSOProvider[];
  ssoLoading: boolean;
  
  // Workspaces
  workspaces: AdminWorkspace[];
  workspacesLoading: boolean;
  
  // Agents
  agents: AdminAgent[];
  agentsLoading: boolean;
  
  // Models
  models: AdminModel[];
  modelsLoading: boolean;
  
  // Policies
  policies: AdminPolicy[];
  policiesLoading: boolean;
  
  // Connections
  connections: AdminConnection[];
  connectionsLoading: boolean;
  
  // Sharing
  sharingRules: SharingRule[];
  sharedLinks: SharedLink[];
  sharingLoading: boolean;
  
  // Exports
  exportJobs: ExportJob[];
  scheduledExports: ScheduledExport[];
  exportsLoading: boolean;
  
  // Analytics
  analyticsOverview: AnalyticsOverview | null;
  analyticsTimeSeries: AnalyticsDataPoint[];
  analyticsAgentUsage: AnalyticsAgentUsage[];
  analyticsModelUsage: AnalyticsModelUsage[];
  analyticsUserActivity: AnalyticsUserActivity[];
  analyticsPeriod: AnalyticsPeriod;
  analyticsLoading: boolean;
  
  // Activity Log
  activityLog: ActivityLogEntry[];
  activityLoading: boolean;
  
  // UI State
  activeTab: AdminTab;
  isLoading: boolean;
  isSaving: boolean;
  error: string | null;
}

export interface AdminActions {
  // Tab navigation
  setActiveTab: (tab: AdminTab) => void;
  
  // Organization
  fetchOrganization: () => Promise<void>;
  updateOrganization: (updates: Partial<OrganizationProfile>) => Promise<boolean>;
  uploadLogo: (file: File) => Promise<string | null>;
  removeLogo: () => Promise<boolean>;
  toggleMemberWorkspaceCreation: (enabled: boolean) => Promise<boolean>;
  
  // Users
  fetchUsers: () => Promise<void>;
  inviteUser: (invite: UserInvite) => Promise<boolean>;
  updateUserRole: (userId: string, role: UserRole) => Promise<boolean>;
  removeUser: (userId: string) => Promise<boolean>;
  resendInvite: (userId: string) => Promise<boolean>;
  
  // Roles
  fetchRoles: () => Promise<void>;
  createRole: (role: Omit<Role, 'id' | 'user_count' | 'created_at' | 'updated_at'>) => Promise<boolean>;
  updateRole: (roleId: string, updates: Partial<Role>) => Promise<boolean>;
  deleteRole: (roleId: string) => Promise<boolean>;
  
  // SSO
  fetchSSOProviders: () => Promise<void>;
  createSSOProvider: (provider: Omit<SSOProvider, 'id' | 'user_count' | 'last_login' | 'created_at' | 'updated_at'>) => Promise<boolean>;
  updateSSOProvider: (providerId: string, updates: Partial<SSOProvider>) => Promise<boolean>;
  deleteSSOProvider: (providerId: string) => Promise<boolean>;
  toggleSSOProvider: (providerId: string, enabled: boolean) => Promise<boolean>;
  
  // Workspaces
  fetchWorkspaces: () => Promise<void>;
  createWorkspace: (workspace: Omit<AdminWorkspace, 'id' | 'member_count' | 'storage_used' | 'created_at' | 'updated_at'>) => Promise<boolean>;
  updateWorkspace: (workspaceId: string, updates: Partial<AdminWorkspace>) => Promise<boolean>;
  deleteWorkspace: (workspaceId: string) => Promise<boolean>;
  archiveWorkspace: (workspaceId: string) => Promise<boolean>;
  
  // Agents
  fetchAgents: () => Promise<void>;
  updateAgent: (agentId: number, updates: Partial<AdminAgent>) => Promise<boolean>;
  toggleAgentStatus: (agentId: number, status: 'active' | 'inactive' | 'maintenance') => Promise<boolean>;
  
  // Models
  fetchModels: () => Promise<void>;
  updateModel: (modelId: string, updates: Partial<AdminModel>) => Promise<boolean>;
  toggleModelStatus: (modelId: string, status: 'enabled' | 'disabled') => Promise<boolean>;
  setDefaultModel: (modelId: string) => Promise<boolean>;
  
  // Policies
  fetchPolicies: () => Promise<void>;
  createPolicy: (policy: Omit<AdminPolicy, 'id' | 'created_at' | 'updated_at'>) => Promise<boolean>;
  updatePolicy: (policyId: string, updates: Partial<AdminPolicy>) => Promise<boolean>;
  deletePolicy: (policyId: string) => Promise<boolean>;
  togglePolicyStatus: (policyId: string, enabled: boolean) => Promise<boolean>;
  
  // Connections
  fetchConnections: () => Promise<void>;
  connectIntegration: (connectionId: string) => Promise<boolean>;
  disconnectIntegration: (connectionId: string) => Promise<boolean>;
  updateConnectionConfig: (connectionId: string, config: Record<string, string | boolean>) => Promise<boolean>;
  
  // Sharing
  fetchSharing: () => Promise<void>;
  updateSharing: (settings: { allow_external_sharing?: boolean; allow_public_links?: boolean; require_approval?: boolean; allowed_domains?: string[] }) => Promise<boolean>;
  createSharingRule: (rule: Omit<SharingRule, 'id' | 'created_at' | 'updated_at'>) => Promise<boolean>;
  updateSharingRule: (ruleId: string, updates: Partial<SharingRule>) => Promise<boolean>;
  deleteSharingRule: (ruleId: string) => Promise<boolean>;
  toggleSharingRule: (ruleId: string, enabled: boolean) => Promise<boolean>;
  revokeSharedLink: (linkId: string) => Promise<boolean>;
  
  // Exports
  fetchExports: () => Promise<void>;
  createExport: (exportConfig: Omit<ExportJob, 'id' | 'status' | 'file_url' | 'file_size' | 'created_at' | 'completed_at' | 'error_message'>) => Promise<boolean>;
  deleteExport: (exportId: string) => Promise<boolean>;
  retryExport: (exportId: string) => Promise<boolean>;
  createScheduledExport: (schedule: Omit<ScheduledExport, 'id' | 'last_run' | 'next_run' | 'created_at'>) => Promise<boolean>;
  updateScheduledExport: (scheduleId: string, updates: Partial<ScheduledExport>) => Promise<boolean>;
  deleteScheduledExport: (scheduleId: string) => Promise<boolean>;
  toggleScheduledExport: (scheduleId: string, enabled: boolean) => Promise<boolean>;
  
  // Analytics
  fetchAnalytics: (period?: AnalyticsPeriod) => Promise<void>;
  setAnalyticsPeriod: (period: AnalyticsPeriod) => void;
  
  // Activity Log
  fetchActivityLog: (filters?: { category?: ActivityCategory; severity?: ActivitySeverity }) => Promise<void>;
  
  // Reset
  reset: () => void;
}

export type AdminStore = AdminState & AdminActions;
