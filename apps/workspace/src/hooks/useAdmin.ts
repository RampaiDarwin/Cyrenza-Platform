/**
 * Admin React Query Hooks
 * 
 * Data fetching hooks for organization administration.
 */

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {

  adminUsersApi,
  adminWorkspacesApi,
  adminAgentsApi,
  adminBrandingApi,
  adminDataExportApi,
  adminSectionsApi,
  adminModelsApi,
  adminPoliciesApi,
  adminRolesApi,
  adminConnectionsApi,
  adminSSOApi,
  adminSharingApi,
  adminExportsApi,
  adminActivityApi,
  adminAnalyticsApi,
  adminBillingApi,
  adminOrganizationApi,
} from '@/lib/api/admin';
import type {
  AdminUser,
  AdminSharingSettings,
  AdminExportSettings,
  AdminOrganization,
  InviteUserRequest,
  BulkInviteRequest,
  CreatePolicyRequest,
  UpdatePolicyRequest,
  CreateRoleRequest,
  UpdateRoleRequest,
  UpdateSSOConfigRequest,
} from '@/lib/api/admin';

// =============================================================================
// QUERY KEYS
// =============================================================================

export const adminKeys = {
  all: ['admin'] as const,
  // Users
  users: () => [...adminKeys.all, 'users'] as const,
  userList: (filters?: Record<string, unknown>) => [...adminKeys.users(), 'list', filters] as const,
  user: (id: string) => [...adminKeys.users(), 'detail', id] as const,
  // Workspaces
  workspaces: () => [...adminKeys.all, 'workspaces'] as const,
  workspaceList: (filters?: Record<string, unknown>) => [...adminKeys.workspaces(), 'list', filters] as const,
  workspace: (id: string) => [...adminKeys.workspaces(), 'detail', id] as const,
  workspaceMembers: (id: string) => [...adminKeys.workspaces(), 'members', id] as const,
  // Agents
  agents: () => [...adminKeys.all, 'agents'] as const,
  agentList: (filters?: Record<string, unknown>) => [...adminKeys.agents(), 'list', filters] as const,
  agent: (id: string) => [...adminKeys.agents(), 'detail', id] as const,
  // Models
  models: () => [...adminKeys.all, 'models'] as const,
  modelList: () => [...adminKeys.models(), 'list'] as const,
  // Policies
  policies: () => [...adminKeys.all, 'policies'] as const,
  policyList: (filters?: Record<string, unknown>) => [...adminKeys.policies(), 'list', filters] as const,
  policy: (id: string) => [...adminKeys.policies(), 'detail', id] as const,
  // Roles
  roles: () => [...adminKeys.all, 'roles'] as const,
  roleList: () => [...adminKeys.roles(), 'list'] as const,
  // Connections
  connections: () => [...adminKeys.all, 'connections'] as const,
  connectionList: () => [...adminKeys.connections(), 'list'] as const,
  connection: (id: string) => [...adminKeys.connections(), 'detail', id] as const,
  // SSO
  sso: () => [...adminKeys.all, 'sso'] as const,
  // Sharing
  sharing: () => [...adminKeys.all, 'sharing'] as const,
  // Exports
  exports: () => [...adminKeys.all, 'exports'] as const,
  // Activity
  activity: () => [...adminKeys.all, 'activity'] as const,
  activityList: (filters?: Record<string, unknown>) => [...adminKeys.activity(), 'list', filters] as const,
  // Analytics
  analytics: () => [...adminKeys.all, 'analytics'] as const,
  analyticsOverview: (period?: Record<string, unknown>) => [...adminKeys.analytics(), 'overview', period] as const,
  analyticsAgents: (period?: Record<string, unknown>) => [...adminKeys.analytics(), 'agents', period] as const,
  analyticsUsers: (period?: Record<string, unknown>) => [...adminKeys.analytics(), 'users', period] as const,
  // Billing
  billing: () => [...adminKeys.all, 'billing'] as const,
  // Organization
  organization: () => [...adminKeys.all, 'organization'] as const,
  // Invitations
  invitations: () => [...adminKeys.all, 'invitations'] as const,
  invitationList: (status?: string) => [...adminKeys.invitations(), 'list', status] as const,
  // Branding
  branding: () => [...adminKeys.all, 'branding'] as const,
  templates: () => [...adminKeys.branding(), 'templates'] as const,
  templateList: (format?: string) => [...adminKeys.templates(), 'list', format] as const,
  // Data Export (GDPR)
  dataExports: () => [...adminKeys.all, 'data-exports'] as const,
  dataExportStatus: (id: string) => [...adminKeys.dataExports(), 'status', id] as const,
  // Sections (navigation)
  sections: () => [...adminKeys.all, 'sections'] as const,
};

// =============================================================================
// USER HOOKS
// =============================================================================

export function useAdminUsers(filters?: { role?: string; status?: string; search?: string }, page = 1, pageSize = 20) {
  return useQuery({
    queryKey: adminKeys.userList(filters),
    queryFn: () => adminUsersApi.list(page, pageSize, filters),
  });
}

export function useAdminUser(userId: string) {
  return useQuery({
    queryKey: adminKeys.user(userId),
    queryFn: () => adminUsersApi.get(userId),
    enabled: !!userId,
  });
}

export function useInviteUser() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (request: InviteUserRequest) => adminUsersApi.invite(request),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: adminKeys.users() });
    },
  });
}

export function useUpdateUserRole() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ userId, role }: { userId: string; role: AdminUser['role'] }) =>
      adminUsersApi.updateRole(userId, role),
    onSuccess: (_, { userId }) => {
      queryClient.invalidateQueries({ queryKey: adminKeys.user(userId) });
      queryClient.invalidateQueries({ queryKey: adminKeys.users() });
    },
  });
}

export function useRemoveUser() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (userId: string) => adminUsersApi.remove(userId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: adminKeys.users() });
    },
  });
}

// =============================================================================
// AGENT HOOKS
// =============================================================================

export function useAdminAgents(filters?: { industry?: string; status?: string }, page = 1, pageSize = 50) {
  return useQuery({
    queryKey: adminKeys.agentList(filters),
    queryFn: () => adminAgentsApi.list(page, pageSize, filters),
  });
}

export function useAdminAgent(agentId: string) {
  return useQuery({
    queryKey: adminKeys.agent(agentId),
    queryFn: () => adminAgentsApi.get(agentId),
    enabled: !!agentId,
  });
}

export function useToggleAgent() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ agentId, enabled }: { agentId: string; enabled: boolean }) =>
      adminAgentsApi.toggle(agentId, enabled),
    onSuccess: (_, { agentId }) => {
      queryClient.invalidateQueries({ queryKey: adminKeys.agent(agentId) });
      queryClient.invalidateQueries({ queryKey: adminKeys.agents() });
    },
  });
}

// =============================================================================
// MODEL HOOKS
// =============================================================================

export function useAdminModels() {
  return useQuery({
    queryKey: adminKeys.modelList(),
    queryFn: () => adminModelsApi.list(),
  });
}

export function useToggleModel() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ modelId, enabled }: { modelId: string; enabled: boolean }) =>
      adminModelsApi.toggle(modelId, enabled),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: adminKeys.models() });
    },
  });
}

export function useSetDefaultModel() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (modelId: string) => adminModelsApi.setDefault(modelId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: adminKeys.models() });
    },
  });
}

// =============================================================================
// POLICY HOOKS
// =============================================================================

export function useAdminPolicies(filters?: { type?: string; status?: string }, page = 1, pageSize = 20) {
  return useQuery({
    queryKey: adminKeys.policyList(filters),
    queryFn: () => adminPoliciesApi.list(page, pageSize, filters),
  });
}

export function useAdminPolicy(policyId: string) {
  return useQuery({
    queryKey: adminKeys.policy(policyId),
    queryFn: () => adminPoliciesApi.get(policyId),
    enabled: !!policyId,
  });
}

export function useCreateAdminPolicy() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (request: CreatePolicyRequest) => adminPoliciesApi.create(request),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: adminKeys.policies() });
    },
  });
}

export function useUpdateAdminPolicy() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ policyId, request }: { policyId: string; request: UpdatePolicyRequest }) =>
      adminPoliciesApi.update(policyId, request),
    onSuccess: (_, { policyId }) => {
      queryClient.invalidateQueries({ queryKey: adminKeys.policy(policyId) });
      queryClient.invalidateQueries({ queryKey: adminKeys.policies() });
    },
  });
}

export function useDeleteAdminPolicy() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (policyId: string) => adminPoliciesApi.delete(policyId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: adminKeys.policies() });
    },
  });
}

export function useToggleAdminPolicy() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ policyId, active }: { policyId: string; active: boolean }) =>
      adminPoliciesApi.toggle(policyId, active),
    onSuccess: (_, { policyId }) => {
      queryClient.invalidateQueries({ queryKey: adminKeys.policy(policyId) });
      queryClient.invalidateQueries({ queryKey: adminKeys.policies() });
    },
  });
}

// =============================================================================
// ROLE HOOKS
// =============================================================================

export function useAdminRoles() {
  return useQuery({
    queryKey: adminKeys.roleList(),
    queryFn: () => adminRolesApi.list(),
  });
}

export function useCreateRole() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (request: CreateRoleRequest) => adminRolesApi.create(request),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: adminKeys.roles() });
    },
  });
}

export function useUpdateRole() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ roleId, request }: { roleId: string; request: UpdateRoleRequest }) =>
      adminRolesApi.update(roleId, request),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: adminKeys.roles() });
    },
  });
}

export function useDeleteRole() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (roleId: string) => adminRolesApi.delete(roleId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: adminKeys.roles() });
    },
  });
}

// =============================================================================
// CONNECTION HOOKS
// =============================================================================

export function useAdminConnections() {
  return useQuery({
    queryKey: adminKeys.connectionList(),
    queryFn: () => adminConnectionsApi.list(),
  });
}

export function useAdminConnection(connectionId: string) {
  return useQuery({
    queryKey: adminKeys.connection(connectionId),
    queryFn: () => adminConnectionsApi.get(connectionId),
    enabled: !!connectionId,
  });
}

export function useDeleteAdminConnection() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (connectionId: string) => adminConnectionsApi.delete(connectionId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: adminKeys.connections() });
    },
  });
}

export function useSyncAdminConnection() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (connectionId: string) => adminConnectionsApi.sync(connectionId),
    onSuccess: (_, connectionId) => {
      queryClient.invalidateQueries({ queryKey: adminKeys.connection(connectionId) });
    },
  });
}

// =============================================================================
// SSO HOOKS
// =============================================================================

export function useAdminSSO() {
  return useQuery({
    queryKey: adminKeys.sso(),
    queryFn: () => adminSSOApi.get(),
  });
}

export function useUpdateSSO() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (config: UpdateSSOConfigRequest) => adminSSOApi.update(config),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: adminKeys.sso() });
    },
  });
}

export function useDeleteSSO() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () => adminSSOApi.delete(),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: adminKeys.sso() });
    },
  });
}

export function useTestSSO() {
  return useMutation({
    mutationFn: () => adminSSOApi.test(),
  });
}

// =============================================================================
// SHARING HOOKS
// =============================================================================

export function useAdminSharing() {
  return useQuery({
    queryKey: adminKeys.sharing(),
    queryFn: () => adminSharingApi.get(),
  });
}

export function useUpdateSharing() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (settings: Partial<AdminSharingSettings>) => adminSharingApi.update(settings),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: adminKeys.sharing() });
    },
  });
}

// =============================================================================
// EXPORT HOOKS
// =============================================================================

export function useAdminExports() {
  return useQuery({
    queryKey: adminKeys.exports(),
    queryFn: () => adminExportsApi.get(),
  });
}

export function useUpdateExports() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (settings: Partial<AdminExportSettings>) => adminExportsApi.update(settings),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: adminKeys.exports() });
    },
  });
}

export function useToggleExportFormat() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ formatId, enabled }: { formatId: string; enabled: boolean }) =>
      adminExportsApi.toggleFormat(formatId, enabled),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: adminKeys.exports() });
    },
  });
}

// =============================================================================
// ACTIVITY HOOKS
// =============================================================================

export function useAdminActivity(
  filters?: { event_type?: string; actor_id?: string; resource_type?: string; start_date?: string; end_date?: string },
  page = 1,
  pageSize = 50
) {
  return useQuery({
    queryKey: adminKeys.activityList(filters),
    queryFn: () => adminActivityApi.list(page, pageSize, filters),
  });
}

// =============================================================================
// ANALYTICS HOOKS
// =============================================================================

export function useAdminAnalytics(period?: { start: string; end: string }) {
  return useQuery({
    queryKey: adminKeys.analyticsOverview(period),
    queryFn: () => adminAnalyticsApi.getOverview(period),
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
}

export function useAdminAgentAnalytics(period?: { start: string; end: string }) {
  return useQuery({
    queryKey: adminKeys.analyticsAgents(period),
    queryFn: () => adminAnalyticsApi.getAgentAnalytics(period),
    staleTime: 5 * 60 * 1000,
  });
}

export function useAdminUserAnalytics(period?: { start: string; end: string }) {
  return useQuery({
    queryKey: adminKeys.analyticsUsers(period),
    queryFn: () => adminAnalyticsApi.getUserAnalytics(period),
    staleTime: 5 * 60 * 1000,
  });
}

// =============================================================================
// BILLING HOOKS
// =============================================================================

export function useAdminBilling() {
  return useQuery({
    queryKey: adminKeys.billing(),
    queryFn: () => adminBillingApi.get(),
  });
}

// =============================================================================
// ORGANIZATION HOOKS
// =============================================================================

export function useAdminOrganization() {
  return useQuery({
    queryKey: adminKeys.organization(),
    queryFn: () => adminOrganizationApi.get(),
  });
}

export function useUpdateOrganization() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (updates: Partial<AdminOrganization>) => adminOrganizationApi.update(updates),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: adminKeys.organization() });
    },
  });
}

// =============================================================================
// INVITATION HOOKS
// =============================================================================

export function useBulkInviteUsers() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (request: BulkInviteRequest) => adminUsersApi.bulkInvite(request),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: adminKeys.users() });
      queryClient.invalidateQueries({ queryKey: adminKeys.invitations() });
    },
  });
}

export function useAdminInvitations(status?: string) {
  return useQuery({
    queryKey: adminKeys.invitationList(status),
    queryFn: () => adminUsersApi.listInvitations(status),
  });
}

export function useCancelInvitation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (invitationId: string) => adminUsersApi.cancelInvitation(invitationId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: adminKeys.invitations() });
    },
  });
}

export function useResendInvitation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (invitationId: string) => adminUsersApi.resendInvitation(invitationId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: adminKeys.invitations() });
    },
  });
}

// =============================================================================
// POLICY UPLOAD HOOK
// =============================================================================

export function useUploadPolicy() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ file, name, policyType, appliesTo }: { file: File; name: string; policyType: string; appliesTo?: string[] }) =>
      adminPoliciesApi.upload(file, name, policyType, appliesTo),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: adminKeys.policies() });
    },
  });
}

// =============================================================================
// BRANDING HOOKS
// =============================================================================

export function useAdminBranding() {
  return useQuery({
    queryKey: adminKeys.branding(),
    queryFn: () => adminBrandingApi.get(),
    staleTime: 5 * 60 * 1000,
  });
}

export function useUpdateBranding() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (settings: Record<string, unknown>) => adminBrandingApi.update(settings),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: adminKeys.branding() });
    },
  });
}

export function useUploadBrandingLogo() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (file: File) => adminBrandingApi.uploadLogo(file),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: adminKeys.branding() });
    },
  });
}

export function useDeleteBrandingLogo() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () => adminBrandingApi.deleteLogo(),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: adminKeys.branding() });
    },
  });
}

export function useAdminTemplates(format?: string) {
  return useQuery({
    queryKey: adminKeys.templateList(format),
    queryFn: () => adminBrandingApi.listTemplates(format),
  });
}

export function useUploadTemplate() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ file, metadata }: { file: File; metadata: { name: string; format: string } }) =>
      adminBrandingApi.uploadTemplate(file, metadata),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: adminKeys.templates() });
    },
  });
}

export function useDeleteTemplate() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (templateId: string) => adminBrandingApi.deleteTemplate(templateId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: adminKeys.templates() });
    },
  });
}

// =============================================================================
// DATA EXPORT HOOKS (GDPR)
// =============================================================================

export function useRequestDataExport() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () => adminDataExportApi.request(),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: adminKeys.dataExports() });
    },
  });
}

export function useDataExportStatus(exportId: string) {
  return useQuery({
    queryKey: adminKeys.dataExportStatus(exportId),
    queryFn: () => adminDataExportApi.getStatus(exportId),
    enabled: !!exportId,
    refetchInterval: (query) => {
      const data = query.state.data as { status?: string } | undefined;
      // Poll every 3s while processing
      return data?.status === 'processing' ? 3000 : false;
    },
  });
}

export function useDataExports() {
  return useQuery({
    queryKey: adminKeys.dataExports(),
    queryFn: () => adminDataExportApi.list(),
  });
}

// =============================================================================
// WORKSPACE LIFECYCLE HOOKS
// =============================================================================

export function useSuspendWorkspace() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ workspaceId, reason }: { workspaceId: string; reason?: string }) =>
      adminWorkspacesApi.suspend(workspaceId, reason),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: adminKeys.workspaces() });
    },
  });
}

export function useRestoreWorkspace() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (workspaceId: string) => adminWorkspacesApi.restore(workspaceId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: adminKeys.workspaces() });
    },
  });
}

// =============================================================================
// NAVIGATION HOOKS
// =============================================================================

export function useAdminSections() {
  return useQuery({
    queryKey: adminKeys.sections(),
    queryFn: () => adminSectionsApi.get(),
    staleTime: 30 * 60 * 1000, // Sections rarely change
  });
}
