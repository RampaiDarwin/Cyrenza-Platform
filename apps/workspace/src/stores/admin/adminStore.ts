/**
 * Cyrenza Admin Store
 * Zustand store for admin settings management
 * 
 * Admin API (/v1/admin) - For org admins managing ALL resources across the organization.
 */

import { create } from 'zustand';
import { devtools } from 'zustand/middleware';
import {
  adminWorkspacesApi,
  adminUsersApi,
  adminGroupsApi,
  adminAgentsApi,
  adminModelsApi,
  adminPoliciesApi,
  adminRolesApi,
  adminConnectionsApi,
  adminSSOApi,
  adminSharingApi,
  adminExportsApi,
  adminActivityApi,
  adminAnalyticsApi,
  adminOrganizationApi,
} from '@/lib/api/admin';
import type { AdminStore, AdminTab, OrganizationProfile, AdminUser, UserInvite, UserRole, Role, Permission, Group, SSOProvider, AdminWorkspace, AdminAgent, AgentStatus, AdminModel, AdminPolicy, AdminConnection, SharingRule, SharedLink, ExportJob, ScheduledExport, AnalyticsOverview, AnalyticsDataPoint, AnalyticsAgentUsage, AnalyticsModelUsage, AnalyticsUserActivity, AnalyticsPeriod, ActivityLogEntry, ActivityCategory, ActivitySeverity, AdminCreateWorkspaceRequest, AdminUpdateWorkspaceRequest } from './types';
import { isSilentError } from '@/lib/api/errors';
import { isMockMode } from '@/mocks';

// =============================================================================
// INITIAL STATE
// =============================================================================

const initialState = {
  organization: null as OrganizationProfile | null,
  users: [] as AdminUser[],
  usersLoading: false,
  roles: [] as Role[],
  permissions: [] as Permission[],
  rolesLoading: false,
  groups: [] as Group[],
  groupsLoading: false,
  ssoProviders: [] as SSOProvider[],
  ssoLoading: false,
  workspaces: [] as AdminWorkspace[],
  workspacesLoading: false,
  agents: [] as AdminAgent[],
  agentsLoading: false,
  models: [] as AdminModel[],
  modelsLoading: false,
  policies: [] as AdminPolicy[],
  policiesLoading: false,
  connections: [] as AdminConnection[],
  connectionsLoading: false,
  sharingRules: [] as SharingRule[],
  sharedLinks: [] as SharedLink[],
  sharingLoading: false,
  exportJobs: [] as ExportJob[],
  scheduledExports: [] as ScheduledExport[],
  exportsLoading: false,
  analyticsOverview: null as AnalyticsOverview | null,
  analyticsTimeSeries: [] as AnalyticsDataPoint[],
  analyticsAgentUsage: [] as AnalyticsAgentUsage[],
  analyticsModelUsage: [] as AnalyticsModelUsage[],
  analyticsUserActivity: [] as AnalyticsUserActivity[],
  analyticsPeriod: '30d' as AnalyticsPeriod,
  analyticsLoading: false,
  activityLog: [] as ActivityLogEntry[],
  activityLoading: false,
  activeTab: 'organization' as AdminTab,
  isLoading: false,
  isSaving: false,
  error: null as string | null,
};

// =============================================================================
// STORE
// =============================================================================

export const useAdminStore = create<AdminStore>()(
  devtools(
    (set, get) => ({
      ...initialState,

      // =========================================================================
      // TAB NAVIGATION
      // =========================================================================

      setActiveTab: (tab: AdminTab) => {
        set({ activeTab: tab }, false, 'setActiveTab');
      },

      // =========================================================================
      // ORGANIZATION
      // =========================================================================

      fetchOrganization: async () => {
        if (isMockMode()) return; // Mock data already seeded
        set({ isLoading: true, error: null }, false, 'fetchOrganization/start');
        
        try {
          const response = await adminOrganizationApi.get();
          
          // Map API response to OrganizationProfile
          const organization: OrganizationProfile = {
            id: response.id,
            name: response.name,
            logo_url: response.logo_url,
            branding: {
              primary_color: '#000000',
              secondary_color: '#ffffff',
              accent_color: '#666666',
            },
            settings: {
              allow_member_workspace_creation: true,
            },
            created_at: response.created_at,
            updated_at: response.updated_at,
          };
          
          set({ 
            organization,
            isLoading: false 
          }, false, 'fetchOrganization/success');
        } catch (error) {
          if (!isSilentError(error)) console.error('Failed to fetch organization:', error);
          set({ 
            organization: null,
            isLoading: false 
          }, false, 'fetchOrganization/fallback');
        }
      },

      updateOrganization: async (updates: Partial<OrganizationProfile>) => {
        const { organization } = get();
        if (!organization) return false;

        set({ isSaving: true, error: null }, false, 'updateOrganization/start');
        
        try {
          await adminOrganizationApi.update({
            name: updates.name,
            logo_url: updates.logo_url,
          });
          
          const updatedOrg: OrganizationProfile = {
            ...organization,
            ...updates,
            updated_at: new Date().toISOString(),
          };
          
          set({ 
            organization: updatedOrg,
            isSaving: false 
          }, false, 'updateOrganization/success');
          
          return true;
        } catch (error) {
          if (!isSilentError(error)) console.error('Failed to update organization:', error);
          set({ 
            error: 'Failed to update organization', 
            isSaving: false 
          }, false, 'updateOrganization/error');
          return false;
        }
      },

      uploadLogo: async (file: File) => {
        set({ isSaving: true, error: null }, false, 'uploadLogo/start');
        
        try {
          // TODO: Replace with actual upload
          await new Promise(resolve => setTimeout(resolve, 800));
          
          // Create a fake URL for demo
          const fakeUrl = URL.createObjectURL(file);
          
          const { organization } = get();
          if (organization) {
            set({ 
              organization: { ...organization, logo_url: fakeUrl },
              isSaving: false 
            }, false, 'uploadLogo/success');
          }
          
          return fakeUrl;
        } catch (error) {
          set({ 
            error: 'Failed to upload logo', 
            isSaving: false 
          }, false, 'uploadLogo/error');
          return null;
        }
      },

      removeLogo: async () => {
        const { organization } = get();
        if (!organization) return false;

        set({ isSaving: true, error: null }, false, 'removeLogo/start');
        
        try {
          // TODO: Replace with actual API call
          await new Promise(resolve => setTimeout(resolve, 300));
          
          set({ 
            organization: { ...organization, logo_url: undefined },
            isSaving: false 
          }, false, 'removeLogo/success');
          
          return true;
        } catch (error) {
          set({ 
            error: 'Failed to remove logo', 
            isSaving: false 
          }, false, 'removeLogo/error');
          return false;
        }
      },

      toggleMemberWorkspaceCreation: async (enabled: boolean) => {
        const { organization } = get();
        if (!organization) return false;

        set({ isSaving: true, error: null }, false, 'toggleMemberWorkspaceCreation/start');
        
        try {
          // TODO: Replace with actual API call
          await new Promise(resolve => setTimeout(resolve, 300));
          
          const updatedOrg: OrganizationProfile = {
            ...organization,
            settings: {
              ...organization.settings,
              allow_member_workspace_creation: enabled,
            },
            updated_at: new Date().toISOString(),
          };
          
          set({ 
            organization: updatedOrg,
            isSaving: false 
          }, false, 'toggleMemberWorkspaceCreation/success');
          
          return true;
        } catch (error) {
          set({ 
            error: 'Failed to update workspace policy', 
            isSaving: false 
          }, false, 'toggleMemberWorkspaceCreation/error');
          return false;
        }
      },

      // =========================================================================
      // USERS
      // =========================================================================

      fetchUsers: async () => {
        if (isMockMode()) return; // Mock data already seeded
        set({ usersLoading: true, error: null }, false, 'fetchUsers/start');
        
        try {
          const response = await adminUsersApi.list();
          
          // Map API response to AdminUser format
          const users: AdminUser[] = response.items.map((user) => ({
            id: user.id,
            email: user.email,
            name: user.full_name || `${user.first_name} ${user.last_name}`.trim(),
            avatar_url: user.avatar_url,
            role: user.role as UserRole,
            status: user.status as 'active' | 'pending' | 'suspended',
            created_at: user.created_at,
            last_active: user.last_active_at,
            workspace_count: user.workspace_count,
          }));
          
          set({ 
            users,
            usersLoading: false 
          }, false, 'fetchUsers/success');
        } catch (error) {
          if (!isSilentError(error)) console.error('Failed to fetch users:', error);
          set({ 
            users: [],
            usersLoading: false 
          }, false, 'fetchUsers/fallback');
        }
      },

      inviteUser: async (invite: UserInvite) => {
        set({ isSaving: true, error: null }, false, 'inviteUser/start');
        
        try {
          const response = await adminUsersApi.invite({
            email: invite.email,
            role: invite.role as 'admin' | 'member' | 'viewer',
          });
          
          const newUser: AdminUser = {
            id: response.id,
            email: response.email,
            name: response.full_name || response.email.split('@')[0],
            role: response.role as UserRole,
            status: 'pending',
            created_at: response.created_at,
          };
          
          const { users } = get();
          set({ 
            users: [...users, newUser],
            isSaving: false 
          }, false, 'inviteUser/success');
          
          return true;
        } catch (error) {
          if (!isSilentError(error)) console.error('Failed to invite user:', error);
          set({ 
            error: 'Failed to invite user', 
            isSaving: false 
          }, false, 'inviteUser/error');
          return false;
        }
      },

      updateUserRole: async (userId: string, role: UserRole) => {
        set({ isSaving: true, error: null }, false, 'updateUserRole/start');
        
        try {
          await adminUsersApi.updateRole(userId, role as 'owner' | 'admin' | 'member' | 'viewer');
          
          const { users } = get();
          const updatedUsers = users.map(user => 
            user.id === userId ? { ...user, role } : user
          );
          
          set({ 
            users: updatedUsers,
            isSaving: false 
          }, false, 'updateUserRole/success');
          
          return true;
        } catch (error) {
          if (!isSilentError(error)) console.error('Failed to update user role:', error);
          set({ 
            error: 'Failed to update user role', 
            isSaving: false 
          }, false, 'updateUserRole/error');
          return false;
        }
      },

      removeUser: async (userId: string) => {
        set({ isSaving: true, error: null }, false, 'removeUser/start');
        
        try {
          await adminUsersApi.remove(userId);
          
          const { users } = get();
          const filteredUsers = users.filter(user => user.id !== userId);
          
          set({ 
            users: filteredUsers,
            isSaving: false 
          }, false, 'removeUser/success');
          
          return true;
        } catch (error) {
          if (!isSilentError(error)) console.error('Failed to remove user:', error);
          set({ 
            error: 'Failed to remove user', 
            isSaving: false 
          }, false, 'removeUser/error');
          return false;
        }
      },

      resendInvite: async (_userId: string) => {
        set({ isSaving: true, error: null }, false, 'resendInvite/start');
        
        try {
          // TODO: Replace with actual API call - would use _userId
          await new Promise(resolve => setTimeout(resolve, 300));
          
          set({ isSaving: false }, false, 'resendInvite/success');
          
          return true;
        } catch (error) {
          set({ 
            error: 'Failed to resend invite', 
            isSaving: false 
          }, false, 'resendInvite/error');
          return false;
        }
      },

      // =========================================================================
      // ROLES
      // =========================================================================

      fetchRoles: async () => {
        if (isMockMode()) return; // Mock data already seeded
        set({ rolesLoading: true, error: null }, false, 'fetchRoles/start');
        
        try {
          const response = await adminRolesApi.list();
          
          const roles: Role[] = response.items.map((role) => ({
            id: role.id,
            name: role.name,
            description: role.description || '',
            permissions: role.permissions,
            is_system: role.is_system,
            user_count: role.user_count,
            created_at: role.created_at,
            updated_at: role.created_at,
          }));
          
          set({ 
            roles,
            permissions: [],
            rolesLoading: false 
          }, false, 'fetchRoles/success');
        } catch (error) {
          if (!isSilentError(error)) console.error('Failed to fetch roles:', error);
          set({ 
            roles: [],
            permissions: [],
            rolesLoading: false 
          }, false, 'fetchRoles/fallback');
        }
      },

      createRole: async (roleData) => {
        set({ isSaving: true, error: null }, false, 'createRole/start');
        
        try {
          const response = await adminRolesApi.create({
            name: roleData.name,
            description: roleData.description,
            permissions: roleData.permissions,
          });
          
          const newRole: Role = {
            id: response.id,
            name: response.name,
            description: response.description || '',
            permissions: response.permissions,
            is_system: response.is_system,
            user_count: response.user_count,
            created_at: response.created_at,
            updated_at: response.created_at,
          };
          
          const { roles } = get();
          set({ 
            roles: [...roles, newRole],
            isSaving: false 
          }, false, 'createRole/success');
          
          return true;
        } catch (error) {
          if (!isSilentError(error)) console.error('Failed to create role:', error);
          set({ 
            error: 'Failed to create role', 
            isSaving: false 
          }, false, 'createRole/error');
          return false;
        }
      },

      updateRole: async (roleId: string, updates: Partial<Role>) => {
        set({ isSaving: true, error: null }, false, 'updateRole/start');
        
        try {
          await adminRolesApi.update(roleId, {
            name: updates.name,
            description: updates.description,
            permissions: updates.permissions,
          });
          
          const { roles } = get();
          const updatedRoles = roles.map(role => 
            role.id === roleId 
              ? { ...role, ...updates, updated_at: new Date().toISOString() } 
              : role
          );
          
          set({ 
            roles: updatedRoles,
            isSaving: false 
          }, false, 'updateRole/success');
          
          return true;
        } catch (error) {
          if (!isSilentError(error)) console.error('Failed to update role:', error);
          set({ 
            error: 'Failed to update role', 
            isSaving: false 
          }, false, 'updateRole/error');
          return false;
        }
      },

      deleteRole: async (roleId: string) => {
        set({ isSaving: true, error: null }, false, 'deleteRole/start');
        
        try {
          await adminRolesApi.delete(roleId);
          
          const { roles } = get();
          const filteredRoles = roles.filter(role => role.id !== roleId);
          
          set({ 
            roles: filteredRoles,
            isSaving: false 
          }, false, 'deleteRole/success');
          
          return true;
        } catch (error) {
          if (!isSilentError(error)) console.error('Failed to delete role:', error);
          set({ 
            error: 'Failed to delete role', 
            isSaving: false 
          }, false, 'deleteRole/error');
          return false;
        }
      },

      // =========================================================================
      // GROUPS
      // =========================================================================

      fetchGroups: async () => {
        if (isMockMode()) return; // Mock data already seeded
        set({ groupsLoading: true, error: null }, false, 'fetchGroups/start');
        
        try {
          const response = await adminGroupsApi.list();
          
          const groups: Group[] = response.items.map((group) => ({
            id: group.id,
            name: group.name,
            description: group.description || '',
            member_ids: [],
            created_at: group.created_at,
            updated_at: group.updated_at,
          }));
          
          set({ 
            groups,
            groupsLoading: false 
          }, false, 'fetchGroups/success');
        } catch (error) {
          if (!isSilentError(error)) console.error('Failed to fetch groups:', error);
          set({ 
            groups: [],
            groupsLoading: false 
          }, false, 'fetchGroups/fallback');
        }
      },

      createGroup: async (groupData) => {
        set({ isSaving: true, error: null }, false, 'createGroup/start');
        
        try {
          const response = await adminGroupsApi.create({
            name: groupData.name,
            description: groupData.description,
          });
          
          const newGroup: Group = {
            id: response.id,
            name: response.name,
            description: response.description || '',
            member_ids: groupData.member_ids || [],
            created_at: response.created_at,
            updated_at: response.updated_at,
          };
          
          const { groups } = get();
          set({ 
            groups: [...groups, newGroup],
            isSaving: false 
          }, false, 'createGroup/success');
          
          return true;
        } catch (error) {
          if (!isSilentError(error)) console.error('Failed to create group:', error);
          set({ 
            error: 'Failed to create group', 
            isSaving: false 
          }, false, 'createGroup/error');
          return false;
        }
      },

      updateGroup: async (groupId: string, updates: Partial<Group>) => {
        set({ isSaving: true, error: null }, false, 'updateGroup/start');
        
        try {
          await adminGroupsApi.update(groupId, {
            name: updates.name,
            description: updates.description,
          });
          
          const { groups } = get();
          const updatedGroups = groups.map(group => 
            group.id === groupId 
              ? { ...group, ...updates, updated_at: new Date().toISOString() } 
              : group
          );
          
          set({ 
            groups: updatedGroups,
            isSaving: false 
          }, false, 'updateGroup/success');
          
          return true;
        } catch (error) {
          if (!isSilentError(error)) console.error('Failed to update group:', error);
          set({ 
            error: 'Failed to update group', 
            isSaving: false 
          }, false, 'updateGroup/error');
          return false;
        }
      },

      deleteGroup: async (groupId: string) => {
        set({ isSaving: true, error: null }, false, 'deleteGroup/start');
        
        try {
          await adminGroupsApi.delete(groupId);
          
          const { groups } = get();
          const filteredGroups = groups.filter(group => group.id !== groupId);
          
          set({ 
            groups: filteredGroups,
            isSaving: false 
          }, false, 'deleteGroup/success');
          
          return true;
        } catch (error) {
          if (!isSilentError(error)) console.error('Failed to delete group:', error);
          set({ 
            error: 'Failed to delete group', 
            isSaving: false 
          }, false, 'deleteGroup/error');
          return false;
        }
      },

      addUserToGroup: async (groupId: string, userId: string) => {
        set({ isSaving: true, error: null }, false, 'addUserToGroup/start');
        
        try {
          await adminGroupsApi.addMember(groupId, userId);
          
          const { groups } = get();
          const updatedGroups = groups.map(group => 
            group.id === groupId && !group.member_ids.includes(userId)
              ? { ...group, member_ids: [...group.member_ids, userId], updated_at: new Date().toISOString() }
              : group
          );
          
          set({ 
            groups: updatedGroups,
            isSaving: false 
          }, false, 'addUserToGroup/success');
          
          return true;
        } catch (error) {
          if (!isSilentError(error)) console.error('Failed to add user to group:', error);
          set({ 
            error: 'Failed to add user to group', 
            isSaving: false 
          }, false, 'addUserToGroup/error');
          return false;
        }
      },

      removeUserFromGroup: async (groupId: string, userId: string) => {
        set({ isSaving: true, error: null }, false, 'removeUserFromGroup/start');
        
        try {
          await adminGroupsApi.removeMember(groupId, userId);
          
          const { groups } = get();
          const updatedGroups = groups.map(group => 
            group.id === groupId
              ? { ...group, member_ids: group.member_ids.filter(id => id !== userId), updated_at: new Date().toISOString() }
              : group
          );
          
          set({ 
            groups: updatedGroups,
            isSaving: false 
          }, false, 'removeUserFromGroup/success');
          
          return true;
        } catch (error) {
          if (!isSilentError(error)) console.error('Failed to remove user from group:', error);
          set({ 
            error: 'Failed to remove user from group', 
            isSaving: false 
          }, false, 'removeUserFromGroup/error');
          return false;
        }
      },

      // =========================================================================
      // SSO
      // =========================================================================

      fetchSSOProviders: async () => {
        if (isMockMode()) return; // Mock data already seeded
        set({ ssoLoading: true, error: null }, false, 'fetchSSOProviders/start');
        
        try {
          const response = await adminSSOApi.get();
          
          // API returns single config, convert to array for UI
          const ssoProviders: SSOProvider[] = response ? [{
            id: response.id,
            name: response.provider,
            type: response.provider as SSOProvider['type'],
            status: response.status === 'enabled' ? 'active' : 'inactive',
            domain: response.domain || '',
            metadata_url: response.metadata_url,
            client_id: response.client_id,
            auto_provision: false,
            default_role: 'member',
            user_count: 0,
            created_at: response.created_at,
            updated_at: response.updated_at,
          }] : [];
          
          set({ 
            ssoProviders,
            ssoLoading: false 
          }, false, 'fetchSSOProviders/success');
        } catch (error) {
          if (!isSilentError(error)) console.error('Failed to fetch SSO providers:', error);
          set({ 
            ssoProviders: [],
            ssoLoading: false 
          }, false, 'fetchSSOProviders/fallback');
        }
      },

      createSSOProvider: async (providerData) => {
        set({ isSaving: true, error: null }, false, 'createSSOProvider/start');
        
        try {
          const response = await adminSSOApi.update({
            provider: providerData.type as 'okta' | 'azure_ad' | 'google' | 'saml' | 'oidc',
            client_id: providerData.client_id,
            metadata_url: providerData.metadata_url,
            domain: providerData.domain,
          });
          
          const newProvider: SSOProvider = {
            id: response.id,
            name: providerData.name,
            type: providerData.type,
            status: providerData.status,
            domain: providerData.domain,
            metadata_url: providerData.metadata_url,
            client_id: providerData.client_id,
            issuer_url: providerData.issuer_url,
            auto_provision: providerData.auto_provision,
            default_role: providerData.default_role,
            user_count: 0,
            created_at: response.created_at,
            updated_at: response.updated_at,
          };
          
          const { ssoProviders } = get();
          set({ 
            ssoProviders: [...ssoProviders, newProvider],
            isSaving: false 
          }, false, 'createSSOProvider/success');
          
          return true;
        } catch (error) {
          if (!isSilentError(error)) console.error('Failed to create SSO provider:', error);
          set({ 
            error: 'Failed to create SSO provider', 
            isSaving: false 
          }, false, 'createSSOProvider/error');
          return false;
        }
      },

      updateSSOProvider: async (providerId: string, updates: Partial<SSOProvider>) => {
        set({ isSaving: true, error: null }, false, 'updateSSOProvider/start');
        
        try {
          await adminSSOApi.update({
            provider: updates.type as 'okta' | 'azure_ad' | 'google' | 'saml' | 'oidc',
            client_id: updates.client_id,
            metadata_url: updates.metadata_url,
            domain: updates.domain,
          });
          
          const { ssoProviders } = get();
          const updatedProviders = ssoProviders.map(provider => 
            provider.id === providerId 
              ? { ...provider, ...updates, updated_at: new Date().toISOString() } 
              : provider
          );
          
          set({ 
            ssoProviders: updatedProviders,
            isSaving: false 
          }, false, 'updateSSOProvider/success');
          
          return true;
        } catch (error) {
          if (!isSilentError(error)) console.error('Failed to update SSO provider:', error);
          set({ 
            error: 'Failed to update SSO provider', 
            isSaving: false 
          }, false, 'updateSSOProvider/error');
          return false;
        }
      },

      deleteSSOProvider: async (providerId: string) => {
        set({ isSaving: true, error: null }, false, 'deleteSSOProvider/start');
        
        try {
          await adminSSOApi.delete();
          
          const { ssoProviders } = get();
          const filteredProviders = ssoProviders.filter(provider => provider.id !== providerId);
          
          set({ 
            ssoProviders: filteredProviders,
            isSaving: false 
          }, false, 'deleteSSOProvider/success');
          
          return true;
        } catch (error) {
          if (!isSilentError(error)) console.error('Failed to delete SSO provider:', error);
          set({ 
            error: 'Failed to delete SSO provider', 
            isSaving: false 
          }, false, 'deleteSSOProvider/error');
          return false;
        }
      },

      toggleSSOProvider: async (providerId: string, enabled: boolean) => {
        set({ isSaving: true, error: null }, false, 'toggleSSOProvider/start');
        
        try {
          // Get current provider to update
          const { ssoProviders } = get();
          const provider = ssoProviders.find(p => p.id === providerId);
          if (!provider) throw new Error('Provider not found');
          
          await adminSSOApi.update({
            provider: provider.type as 'okta' | 'azure_ad' | 'google' | 'saml' | 'oidc',
            client_id: provider.client_id,
            domain: provider.domain,
          });
          
          const updatedProviders = ssoProviders.map(p => 
            p.id === providerId 
              ? { ...p, status: enabled ? 'active' as const : 'inactive' as const, updated_at: new Date().toISOString() } 
              : p
          );
          
          set({ 
            ssoProviders: updatedProviders,
            isSaving: false 
          }, false, 'toggleSSOProvider/success');
          
          return true;
        } catch (error) {
          if (!isSilentError(error)) console.error('Failed to toggle SSO provider:', error);
          set({ 
            error: 'Failed to toggle SSO provider', 
            isSaving: false 
          }, false, 'toggleSSOProvider/error');
          return false;
        }
      },

      // =========================================================================
      // WORKSPACES - Admin API (/v1/admin/workspaces)
      // =========================================================================

      fetchWorkspaces: async () => {
        if (isMockMode()) return; // Mock data already seeded
        set({ workspacesLoading: true, error: null }, false, 'fetchWorkspaces/start');
        
        try {
          const response = await adminWorkspacesApi.list();
          
          // Map API response to AdminWorkspace format
          const workspaces: AdminWorkspace[] = response.workspaces.map((ws) => ({
            id: ws.workspace_id,
            name: ws.name,
            description: '',
            slug: ws.name.toLowerCase().replace(/\s+/g, '-'),
            status: 'active' as const,
            owner_id: ws.owner_id,
            owner_email: ws.owner_email,
            shared: ws.shared,
            member_count: ws.member_count,
            storage_used: 0,
            storage_limit: 10 * 1024 * 1024 * 1024, // 10GB default
            created_at: ws.created_at,
            updated_at: ws.created_at,
            last_activity: ws.last_activity,
          }));
          
          set({ 
            workspaces,
            workspacesLoading: false 
          }, false, 'fetchWorkspaces/success');
        } catch (error) {
          // Fallback to empty array on error
          if (!isSilentError(error)) console.error('Failed to fetch workspaces from API:', error);
          set({ 
            workspaces: [],
            workspacesLoading: false 
          }, false, 'fetchWorkspaces/fallback');
        }
      },

      createWorkspace: async (workspaceData) => {
        set({ isSaving: true, error: null }, false, 'createWorkspace/start');
        
        try {
          const request: AdminCreateWorkspaceRequest = {
            name: workspaceData.name,
            shared: workspaceData.shared ?? true,
            description: workspaceData.description,
            owner_id: workspaceData.owner_id,
          };
          
          const createdWorkspace = await adminWorkspacesApi.create(request);
          
          const newWorkspace: AdminWorkspace = {
            id: createdWorkspace.workspace_id,
            name: createdWorkspace.name,
            description: createdWorkspace.description || '',
            slug: createdWorkspace.name.toLowerCase().replace(/\s+/g, '-'),
            status: 'active' as const,
            owner_id: createdWorkspace.owner_id,
            shared: createdWorkspace.shared,
            member_count: createdWorkspace.members?.length || 0,
            document_count: createdWorkspace.document_count,
            artifact_count: createdWorkspace.artifact_count,
            storage_used: 0,
            storage_limit: workspaceData.storage_limit || 10 * 1024 * 1024 * 1024,
            created_at: createdWorkspace.created_at,
            updated_at: createdWorkspace.created_at,
            last_activity: createdWorkspace.last_activity,
          };
          
          const { workspaces } = get();
          set({ 
            workspaces: [...workspaces, newWorkspace],
            isSaving: false 
          }, false, 'createWorkspace/success');
          
          return true;
        } catch (error) {
          set({ 
            error: 'Failed to create workspace', 
            isSaving: false 
          }, false, 'createWorkspace/error');
          return false;
        }
      },

      updateWorkspace: async (workspaceId: string, updates: Partial<AdminWorkspace>) => {
        set({ isSaving: true, error: null }, false, 'updateWorkspace/start');
        
        try {
          const request: AdminUpdateWorkspaceRequest = {
            name: updates.name,
            description: updates.description,
            shared: updates.shared,
          };
          
          await adminWorkspacesApi.update(workspaceId, request);
          
          const { workspaces } = get();
          const updatedWorkspaces = workspaces.map(workspace => 
            workspace.id === workspaceId 
              ? { ...workspace, ...updates, updated_at: new Date().toISOString() } 
              : workspace
          );
          
          set({ 
            workspaces: updatedWorkspaces,
            isSaving: false 
          }, false, 'updateWorkspace/success');
          
          return true;
        } catch (error) {
          set({ 
            error: 'Failed to update workspace', 
            isSaving: false 
          }, false, 'updateWorkspace/error');
          return false;
        }
      },

      deleteWorkspace: async (workspaceId: string) => {
        set({ isSaving: true, error: null }, false, 'deleteWorkspace/start');
        
        try {
          // Admin API uses archive (soft delete) for DELETE
          await adminWorkspacesApi.archive(workspaceId);
          
          const { workspaces } = get();
          const filteredWorkspaces = workspaces.filter(workspace => workspace.id !== workspaceId);
          
          set({ 
            workspaces: filteredWorkspaces,
            isSaving: false 
          }, false, 'deleteWorkspace/success');
          
          return true;
        } catch (error) {
          set({ 
            error: 'Failed to delete workspace', 
            isSaving: false 
          }, false, 'deleteWorkspace/error');
          return false;
        }
      },

      archiveWorkspace: async (workspaceId: string) => {
        set({ isSaving: true, error: null }, false, 'archiveWorkspace/start');
        
        try {
          await adminWorkspacesApi.archive(workspaceId);
          
          const { workspaces } = get();
          const updatedWorkspaces = workspaces.map(workspace => 
            workspace.id === workspaceId 
              ? { ...workspace, status: 'archived' as const, updated_at: new Date().toISOString() } 
              : workspace
          );
          
          set({ 
            workspaces: updatedWorkspaces,
            isSaving: false 
          }, false, 'archiveWorkspace/success');
          
          return true;
        } catch (error) {
          set({ 
            error: 'Failed to archive workspace', 
            isSaving: false 
          }, false, 'archiveWorkspace/error');
          return false;
        }
      },

      // =========================================================================
      // AGENTS
      // =========================================================================

      fetchAgents: async () => {
        if (isMockMode()) return; // Mock data already seeded
        set({ agentsLoading: true, error: null }, false, 'fetchAgents/start');
        
        try {
          const response = await adminAgentsApi.list();
          
          const agents: AdminAgent[] = response.items.map((agent, index) => ({
            id: index + 1,
            name: agent.name,
            description: agent.description,
            industry: agent.industry as AdminAgent['industry'],
            category: agent.category,
            status: (agent.status === 'enabled' ? 'active' : 'inactive') as AdminAgent['status'],
            usage_count: agent.usage_count,
            last_used: agent.last_used_at,
            created_at: agent.created_at,
            updated_at: agent.created_at,
          }));
          
          set({ 
            agents,
            agentsLoading: false 
          }, false, 'fetchAgents/success');
        } catch (error) {
          if (!isSilentError(error)) console.error('Failed to fetch agents:', error);
          set({ 
            agents: [],
            agentsLoading: false 
          }, false, 'fetchAgents/fallback');
        }
      },

      updateAgent: async (agentId: number, updates: Partial<AdminAgent>) => {
        set({ isSaving: true, error: null }, false, 'updateAgent/start');
        
        try {
          const isEnabled = updates.status === 'active';
          await adminAgentsApi.toggle(String(agentId), isEnabled);
          
          const { agents } = get();
          const updatedAgents = agents.map(a => 
            a.id === agentId 
              ? { ...a, ...updates, updated_at: new Date().toISOString() } 
              : a
          );
          
          set({ 
            agents: updatedAgents,
            isSaving: false 
          }, false, 'updateAgent/success');
          
          return true;
        } catch (error) {
          if (!isSilentError(error)) console.error('Failed to update agent:', error);
          set({ 
            error: 'Failed to update agent', 
            isSaving: false 
          }, false, 'updateAgent/error');
          return false;
        }
      },

      toggleAgentStatus: async (agentId: number, status: AgentStatus) => {
        set({ isSaving: true, error: null }, false, 'toggleAgentStatus/start');
        
        try {
          const isEnabled = status === 'active';
          await adminAgentsApi.toggle(String(agentId), isEnabled);
          
          const { agents } = get();
          const updatedAgents = agents.map(agent => 
            agent.id === agentId 
              ? { ...agent, status, updated_at: new Date().toISOString() } 
              : agent
          );
          
          set({ 
            agents: updatedAgents,
            isSaving: false 
          }, false, 'toggleAgentStatus/success');
          
          return true;
        } catch (error) {
          if (!isSilentError(error)) console.error('Failed to toggle agent status:', error);
          set({ 
            error: 'Failed to toggle agent status', 
            isSaving: false 
          }, false, 'toggleAgentStatus/error');
          return false;
        }
      },

      // =========================================================================
      // MODELS
      // =========================================================================

      fetchModels: async () => {
        if (isMockMode()) return; // Mock data already seeded
        set({ modelsLoading: true, error: null }, false, 'fetchModels/start');
        
        try {
          const response = await adminModelsApi.list();
          
          const models: AdminModel[] = response.items.map((model) => ({
            id: model.id,
            name: model.name,
            display_name: model.name,
            model_id: model.id,
            provider: model.provider as AdminModel['provider'],
            description: model.description || '',
            capabilities: model.capabilities,
            status: (model.status === 'enabled' ? 'enabled' : 'disabled') as AdminModel['status'],
            is_default: model.is_default,
            cost_per_1k_input: model.cost_per_1k_tokens || 0,
            cost_per_1k_output: model.cost_per_1k_tokens || 0,
            context_window: model.context_window,
            max_output_tokens: 4096,
            usage_count: 0,
            total_tokens_used: 0,
            created_at: model.created_at,
            updated_at: model.created_at,
          }));
          
          set({ 
            models,
            modelsLoading: false 
          }, false, 'fetchModels/success');
        } catch (error) {
          if (!isSilentError(error)) console.error('Failed to fetch models:', error);
          set({ 
            models: [],
            modelsLoading: false 
          }, false, 'fetchModels/fallback');
        }
      },

      updateModel: async (modelId: string, updates: Partial<AdminModel>) => {
        set({ isSaving: true, error: null }, false, 'updateModel/start');
        
        try {
          if (updates.status) {
            await adminModelsApi.toggle(modelId, updates.status === 'enabled');
          }
          
          const { models } = get();
          const updatedModels = models.map(model => 
            model.id === modelId 
              ? { ...model, ...updates, updated_at: new Date().toISOString() } 
              : model
          );
          
          set({ 
            models: updatedModels,
            isSaving: false 
          }, false, 'updateModel/success');
          
          return true;
        } catch (error) {
          if (!isSilentError(error)) console.error('Failed to update model:', error);
          set({ 
            error: 'Failed to update model', 
            isSaving: false 
          }, false, 'updateModel/error');
          return false;
        }
      },

      toggleModelStatus: async (modelId: string, status: 'enabled' | 'disabled') => {
        set({ isSaving: true, error: null }, false, 'toggleModelStatus/start');
        
        try {
          await adminModelsApi.toggle(modelId, status === 'enabled');
          
          const { models } = get();
          const updatedModels = models.map(model => 
            model.id === modelId 
              ? { ...model, status, updated_at: new Date().toISOString() } 
              : model
          );
          
          set({ 
            models: updatedModels,
            isSaving: false 
          }, false, 'toggleModelStatus/success');
          
          return true;
        } catch (error) {
          if (!isSilentError(error)) console.error('Failed to toggle model status:', error);
          set({ 
            error: 'Failed to toggle model status', 
            isSaving: false 
          }, false, 'toggleModelStatus/error');
          return false;
        }
      },

      setDefaultModel: async (modelId: string) => {
        set({ isSaving: true, error: null }, false, 'setDefaultModel/start');
        
        try {
          await adminModelsApi.setDefault(modelId);
          
          const { models } = get();
          const updatedModels = models.map(model => ({
            ...model,
            is_default: model.id === modelId,
            updated_at: new Date().toISOString()
          }));
          
          set({ 
            models: updatedModels,
            isSaving: false 
          }, false, 'setDefaultModel/success');
          
          return true;
        } catch (error) {
          if (!isSilentError(error)) console.error('Failed to set default model:', error);
          set({ 
            error: 'Failed to set default model', 
            isSaving: false 
          }, false, 'setDefaultModel/error');
          return false;
        }
      },

      // =========================================================================
      // POLICIES
      // =========================================================================

      fetchPolicies: async () => {
        if (isMockMode()) return; // Mock data already seeded
        set({ policiesLoading: true, error: null }, false, 'fetchPolicies/start');
        
        try {
          const response = await adminPoliciesApi.list();
          
          const policies: AdminPolicy[] = response.items.map((policy) => ({
            id: policy.id,
            name: policy.name,
            description: policy.description,
            type: policy.type as AdminPolicy['type'],
            content: '',
            scope: { agents: ['all'], industries: ['all'] },
            enabled: policy.status === 'active',
            created_by: '',
            created_at: policy.created_at,
            updated_at: policy.updated_at,
          }));
          
          set({ 
            policies,
            policiesLoading: false 
          }, false, 'fetchPolicies/success');
        } catch (error) {
          if (!isSilentError(error)) console.error('Failed to fetch policies:', error);
          set({ 
            policies: [],
            policiesLoading: false 
          }, false, 'fetchPolicies/fallback');
        }
      },

      createPolicy: async (policyData) => {
        set({ isSaving: true, error: null }, false, 'createPolicy/start');
        
        try {
          const response = await adminPoliciesApi.create({
            name: policyData.name,
            description: policyData.description,
            type: policyData.type as 'security' | 'data' | 'access' | 'usage' | 'custom',
            rules: [],
          });
          
          const newPolicy: AdminPolicy = {
            id: response.id,
            name: response.name,
            description: response.description,
            type: policyData.type,
            content: policyData.content || '',
            scope: policyData.scope || 'organization',
            enabled: response.status === 'active',
            created_by: policyData.created_by || '',
            created_at: response.created_at,
            updated_at: response.updated_at,
          };
          
          const { policies } = get();
          set({ 
            policies: [...policies, newPolicy],
            isSaving: false 
          }, false, 'createPolicy/success');
          
          return true;
        } catch (error) {
          if (!isSilentError(error)) console.error('Failed to create policy:', error);
          set({ 
            error: 'Failed to create policy', 
            isSaving: false 
          }, false, 'createPolicy/error');
          return false;
        }
      },

      updatePolicy: async (policyId: string, updates: Partial<AdminPolicy>) => {
        set({ isSaving: true, error: null }, false, 'updatePolicy/start');
        
        try {
          await adminPoliciesApi.update(policyId, {
            name: updates.name,
            description: updates.description,
          });
          
          const { policies } = get();
          const updatedPolicies = policies.map(policy => 
            policy.id === policyId 
              ? { ...policy, ...updates, updated_at: new Date().toISOString() }
              : policy
          );
          
          set({ 
            policies: updatedPolicies,
            isSaving: false 
          }, false, 'updatePolicy/success');
          
          return true;
        } catch (error) {
          if (!isSilentError(error)) console.error('Failed to update policy:', error);
          set({ 
            error: 'Failed to update policy', 
            isSaving: false 
          }, false, 'updatePolicy/error');
          return false;
        }
      },

      deletePolicy: async (policyId: string) => {
        set({ isSaving: true, error: null }, false, 'deletePolicy/start');
        
        try {
          await adminPoliciesApi.delete(policyId);
          
          const { policies } = get();
          set({ 
            policies: policies.filter(p => p.id !== policyId),
            isSaving: false 
          }, false, 'deletePolicy/success');
          
          return true;
        } catch (error) {
          if (!isSilentError(error)) console.error('Failed to delete policy:', error);
          set({ 
            error: 'Failed to delete policy', 
            isSaving: false 
          }, false, 'deletePolicy/error');
          return false;
        }
      },

      togglePolicyStatus: async (policyId: string, enabled: boolean) => {
        set({ isSaving: true, error: null }, false, 'togglePolicyStatus/start');
        
        try {
          await adminPoliciesApi.toggle(policyId, enabled);
          
          const { policies } = get();
          const updatedPolicies = policies.map(policy => 
            policy.id === policyId 
              ? { ...policy, enabled, status: enabled ? 'active' as const : 'inactive' as const, updated_at: new Date().toISOString() }
              : policy
          );
          
          set({ 
            policies: updatedPolicies,
            isSaving: false 
          }, false, 'togglePolicyStatus/success');
          
          return true;
        } catch (error) {
          if (!isSilentError(error)) console.error('Failed to toggle policy status:', error);
          set({ 
            error: 'Failed to toggle policy status', 
            isSaving: false 
          }, false, 'togglePolicyStatus/error');
          return false;
        }
      },

      // =========================================================================
      // CONNECTIONS
      // =========================================================================

      fetchConnections: async () => {
        if (isMockMode()) return; // Mock data already seeded
        set({ connectionsLoading: true, error: null }, false, 'fetchConnections/start');
        
        try {
          const response = await adminConnectionsApi.list();
          
          const connections: AdminConnection[] = response.items.map((conn) => ({
            id: conn.id,
            name: conn.name,
            type: conn.type,
            category: 'productivity' as AdminConnection['category'],
            status: conn.status as AdminConnection['status'],
            connected_by: conn.connected_by,
            connected_at: conn.connected_at,
            last_sync: conn.last_sync_at,
            description: '',
            logo: '',
            permissions: [],
          }));
          
          set({ 
            connections,
            connectionsLoading: false 
          }, false, 'fetchConnections/success');
        } catch (error) {
          if (!isSilentError(error)) console.error('Failed to fetch connections:', error);
          set({ 
            connections: [],
            connectionsLoading: false 
          }, false, 'fetchConnections/fallback');
        }
      },

      connectIntegration: async (connectionId: string) => {
        set({ isSaving: true, error: null }, false, 'connectIntegration/start');
        
        try {
          // Trigger sync which effectively connects/refreshes the integration
          await adminConnectionsApi.sync(connectionId);
          
          const { connections } = get();
          const updatedConnections = connections.map(conn => 
            conn.id === connectionId 
              ? { 
                  ...conn, 
                  status: 'connected' as const,
                  connected_at: new Date().toISOString(),
                  last_sync: new Date().toISOString()
                }
              : conn
          );
          
          set({ 
            connections: updatedConnections,
            isSaving: false 
          }, false, 'connectIntegration/success');
          
          return true;
        } catch (error) {
          if (!isSilentError(error)) console.error('Failed to connect integration:', error);
          set({ 
            error: 'Failed to connect integration', 
            isSaving: false 
          }, false, 'connectIntegration/error');
          return false;
        }
      },

      disconnectIntegration: async (connectionId: string) => {
        set({ isSaving: true, error: null }, false, 'disconnectIntegration/start');
        
        try {
          await adminConnectionsApi.delete(connectionId);
          
          const { connections } = get();
          const updatedConnections = connections.map(conn => 
            conn.id === connectionId 
              ? { 
                  ...conn, 
                  status: 'disconnected' as const,
                  connected_by: undefined,
                  connected_at: undefined,
                  last_sync: undefined
                }
              : conn
          );
          
          set({ 
            connections: updatedConnections,
            isSaving: false 
          }, false, 'disconnectIntegration/success');
          
          return true;
        } catch (error) {
          if (!isSilentError(error)) console.error('Failed to disconnect integration:', error);
          set({ 
            error: 'Failed to disconnect integration', 
            isSaving: false 
          }, false, 'disconnectIntegration/error');
          return false;
        }
      },

      updateConnectionConfig: async (connectionId: string, config: Record<string, string | boolean>) => {
        set({ isSaving: true, error: null }, false, 'updateConnectionConfig/start');
        
        try {
          // TODO: Replace with actual API call
          await new Promise(resolve => setTimeout(resolve, 400));
          
          const { connections } = get();
          const updatedConnections = connections.map(conn => 
            conn.id === connectionId 
              ? { ...conn, config: { ...conn.config, ...config } }
              : conn
          );
          
          set({ 
            connections: updatedConnections,
            isSaving: false 
          }, false, 'updateConnectionConfig/success');
          
          return true;
        } catch (error) {
          set({ 
            error: 'Failed to update connection config', 
            isSaving: false 
          }, false, 'updateConnectionConfig/error');
          return false;
        }
      },

      // =========================================================================
      // SHARING
      // =========================================================================

      fetchSharing: async () => {
        if (isMockMode()) return; // Mock data already seeded
        set({ sharingLoading: true, error: null }, false, 'fetchSharing/start');
        
        try {
          const response = await adminSharingApi.get();
          
          // Convert sharing settings to rules format for UI
          const sharingRules: SharingRule[] = response.allow_external_sharing ? [{
            id: 'external-sharing',
            name: 'External Sharing',
            description: 'Allow external users to access shared content',
            resource_type: 'workspace',
            visibility: 'organization',
            allow_external: response.allow_external_sharing,
            require_approval: false,
            enabled: response.allow_external_sharing,
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString(),
          }] : [];
          
          set({ 
            sharingRules,
            sharedLinks: [],
            sharingLoading: false 
          }, false, 'fetchSharing/success');
        } catch (error) {
          if (!isSilentError(error)) console.error('Failed to fetch sharing settings:', error);
          set({ 
            sharingRules: [],
            sharedLinks: [],
            sharingLoading: false 
          }, false, 'fetchSharing/fallback');
        }
      },

      createSharingRule: async (ruleData) => {
        set({ isSaving: true, error: null }, false, 'createSharingRule/start');
        
        try {
          // TODO: Replace with actual API call
          await new Promise(resolve => setTimeout(resolve, 400));
          
          const newRule: SharingRule = {
            ...ruleData,
            id: `rule-${Date.now()}`,
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString(),
          };
          
          const { sharingRules } = get();
          set({ 
            sharingRules: [...sharingRules, newRule],
            isSaving: false 
          }, false, 'createSharingRule/success');
          
          return true;
        } catch (error) {
          set({ 
            error: 'Failed to create sharing rule', 
            isSaving: false 
          }, false, 'createSharingRule/error');
          return false;
        }
      },

      updateSharingRule: async (ruleId: string, updates: Partial<SharingRule>) => {
        set({ isSaving: true, error: null }, false, 'updateSharingRule/start');
        
        try {
          // TODO: Replace with actual API call
          await new Promise(resolve => setTimeout(resolve, 400));
          
          const { sharingRules } = get();
          const updatedRules = sharingRules.map(rule => 
            rule.id === ruleId 
              ? { ...rule, ...updates, updated_at: new Date().toISOString() }
              : rule
          );
          
          set({ 
            sharingRules: updatedRules,
            isSaving: false 
          }, false, 'updateSharingRule/success');
          
          return true;
        } catch (error) {
          set({ 
            error: 'Failed to update sharing rule', 
            isSaving: false 
          }, false, 'updateSharingRule/error');
          return false;
        }
      },

      deleteSharingRule: async (ruleId: string) => {
        set({ isSaving: true, error: null }, false, 'deleteSharingRule/start');
        
        try {
          // TODO: Replace with actual API call
          await new Promise(resolve => setTimeout(resolve, 300));
          
          const { sharingRules } = get();
          set({ 
            sharingRules: sharingRules.filter(r => r.id !== ruleId),
            isSaving: false 
          }, false, 'deleteSharingRule/success');
          
          return true;
        } catch (error) {
          set({ 
            error: 'Failed to delete sharing rule', 
            isSaving: false 
          }, false, 'deleteSharingRule/error');
          return false;
        }
      },

      toggleSharingRule: async (ruleId: string, enabled: boolean) => {
        set({ isSaving: true, error: null }, false, 'toggleSharingRule/start');
        
        try {
          // TODO: Replace with actual API call
          await new Promise(resolve => setTimeout(resolve, 300));
          
          const { sharingRules } = get();
          const updatedRules = sharingRules.map(rule => 
            rule.id === ruleId 
              ? { ...rule, enabled, updated_at: new Date().toISOString() }
              : rule
          );
          
          set({ 
            sharingRules: updatedRules,
            isSaving: false 
          }, false, 'toggleSharingRule/success');
          
          return true;
        } catch (error) {
          set({ 
            error: 'Failed to toggle sharing rule', 
            isSaving: false 
          }, false, 'toggleSharingRule/error');
          return false;
        }
      },

      revokeSharedLink: async (linkId: string) => {
        set({ isSaving: true, error: null }, false, 'revokeSharedLink/start');
        
        try {
          // TODO: Replace with actual API call
          await new Promise(resolve => setTimeout(resolve, 300));
          
          const { sharedLinks } = get();
          const updatedLinks = sharedLinks.map(link => 
            link.id === linkId 
              ? { ...link, is_active: false }
              : link
          );
          
          set({ 
            sharedLinks: updatedLinks,
            isSaving: false 
          }, false, 'revokeSharedLink/success');
          
          return true;
        } catch (error) {
          set({ 
            error: 'Failed to revoke shared link', 
            isSaving: false 
          }, false, 'revokeSharedLink/error');
          return false;
        }
      },

      // =========================================================================
      // EXPORTS ACTIONS
      // =========================================================================

      fetchExports: async () => {
        if (isMockMode()) return; // Mock data already seeded
        set({ exportsLoading: true, error: null }, false, 'fetchExports/start');
        
        try {
          const response = await adminExportsApi.get();
          
          // Map export settings to UI format
          const scheduledExports: ScheduledExport[] = response.enabled_formats.map(format => ({
            id: format.id,
            name: format.name,
            format: format.extension as ScheduledExport['format'],
            data_type: 'conversations' as ScheduledExport['data_type'],
            frequency: 'daily' as ScheduledExport['frequency'],
            recipients: [],
            enabled: format.enabled,
            next_run: new Date().toISOString(),
            created_by: '',
            created_at: new Date().toISOString(),
          }));
          
          set({ 
            exportJobs: [],
            scheduledExports,
            exportsLoading: false 
          }, false, 'fetchExports/success');
        } catch (error) {
          if (!isSilentError(error)) console.error('Failed to fetch exports:', error);
          set({ 
            exportJobs: [],
            scheduledExports: [],
            exportsLoading: false 
          }, false, 'fetchExports/fallback');
        }
      },

      createExport: async (exportConfig) => {
        set({ isSaving: true, error: null }, false, 'createExport/start');
        
        try {
          // TODO: Replace with actual API call
          await new Promise(resolve => setTimeout(resolve, 500));
          
          const newExport: ExportJob = {
            id: `exp-${Date.now()}`,
            ...exportConfig,
            status: 'pending',
            created_at: new Date().toISOString(),
          };
          
          const { exportJobs } = get();
          set({ 
            exportJobs: [newExport, ...exportJobs],
            isSaving: false 
          }, false, 'createExport/success');
          
          return true;
        } catch (error) {
          set({ 
            error: 'Failed to create export', 
            isSaving: false 
          }, false, 'createExport/error');
          return false;
        }
      },

      deleteExport: async (exportId: string) => {
        set({ isSaving: true, error: null }, false, 'deleteExport/start');
        
        try {
          // TODO: Replace with actual API call
          await new Promise(resolve => setTimeout(resolve, 300));
          
          const { exportJobs } = get();
          set({ 
            exportJobs: exportJobs.filter(e => e.id !== exportId),
            isSaving: false 
          }, false, 'deleteExport/success');
          
          return true;
        } catch (error) {
          set({ 
            error: 'Failed to delete export', 
            isSaving: false 
          }, false, 'deleteExport/error');
          return false;
        }
      },

      retryExport: async (exportId: string) => {
        set({ isSaving: true, error: null }, false, 'retryExport/start');
        
        try {
          // TODO: Replace with actual API call
          await new Promise(resolve => setTimeout(resolve, 400));
          
          const { exportJobs } = get();
          const updatedJobs = exportJobs.map(job =>
            job.id === exportId
              ? { ...job, status: 'pending' as const, error_message: undefined }
              : job
          );
          
          set({ 
            exportJobs: updatedJobs,
            isSaving: false 
          }, false, 'retryExport/success');
          
          return true;
        } catch (error) {
          set({ 
            error: 'Failed to retry export', 
            isSaving: false 
          }, false, 'retryExport/error');
          return false;
        }
      },

      createScheduledExport: async (schedule) => {
        set({ isSaving: true, error: null }, false, 'createScheduledExport/start');
        
        try {
          // TODO: Replace with actual API call
          await new Promise(resolve => setTimeout(resolve, 500));
          
          const now = new Date();
          let nextRun: Date;
          
          switch (schedule.frequency) {
            case 'daily':
              nextRun = new Date(now.getTime() + 24 * 60 * 60 * 1000);
              break;
            case 'weekly':
              nextRun = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);
              break;
            case 'monthly':
              nextRun = new Date(now.getFullYear(), now.getMonth() + 1, 1);
              break;
            default:
              nextRun = new Date(now.getTime() + 24 * 60 * 60 * 1000);
          }
          
          const newSchedule: ScheduledExport = {
            id: `sched-${Date.now()}`,
            ...schedule,
            next_run: nextRun.toISOString(),
            created_at: now.toISOString(),
          };
          
          const { scheduledExports } = get();
          set({ 
            scheduledExports: [newSchedule, ...scheduledExports],
            isSaving: false 
          }, false, 'createScheduledExport/success');
          
          return true;
        } catch (error) {
          set({ 
            error: 'Failed to create scheduled export', 
            isSaving: false 
          }, false, 'createScheduledExport/error');
          return false;
        }
      },

      updateScheduledExport: async (scheduleId: string, updates) => {
        set({ isSaving: true, error: null }, false, 'updateScheduledExport/start');
        
        try {
          // TODO: Replace with actual API call
          await new Promise(resolve => setTimeout(resolve, 300));
          
          const { scheduledExports } = get();
          const updatedSchedules = scheduledExports.map(s =>
            s.id === scheduleId ? { ...s, ...updates } : s
          );
          
          set({ 
            scheduledExports: updatedSchedules,
            isSaving: false 
          }, false, 'updateScheduledExport/success');
          
          return true;
        } catch (error) {
          set({ 
            error: 'Failed to update scheduled export', 
            isSaving: false 
          }, false, 'updateScheduledExport/error');
          return false;
        }
      },

      deleteScheduledExport: async (scheduleId: string) => {
        set({ isSaving: true, error: null }, false, 'deleteScheduledExport/start');
        
        try {
          // TODO: Replace with actual API call
          await new Promise(resolve => setTimeout(resolve, 300));
          
          const { scheduledExports } = get();
          set({ 
            scheduledExports: scheduledExports.filter(s => s.id !== scheduleId),
            isSaving: false 
          }, false, 'deleteScheduledExport/success');
          
          return true;
        } catch (error) {
          set({ 
            error: 'Failed to delete scheduled export', 
            isSaving: false 
          }, false, 'deleteScheduledExport/error');
          return false;
        }
      },

      toggleScheduledExport: async (scheduleId: string, enabled: boolean) => {
        set({ isSaving: true, error: null }, false, 'toggleScheduledExport/start');
        
        try {
          // TODO: Replace with actual API call
          await new Promise(resolve => setTimeout(resolve, 300));
          
          const { scheduledExports } = get();
          const updatedSchedules = scheduledExports.map(s =>
            s.id === scheduleId ? { ...s, enabled } : s
          );
          
          set({ 
            scheduledExports: updatedSchedules,
            isSaving: false 
          }, false, 'toggleScheduledExport/success');
          
          return true;
        } catch (error) {
          set({ 
            error: 'Failed to toggle scheduled export', 
            isSaving: false 
          }, false, 'toggleScheduledExport/error');
          return false;
        }
      },

      // =========================================================================
      // ANALYTICS ACTIONS
      // =========================================================================

      fetchAnalytics: async (period?: AnalyticsPeriod) => {
        if (isMockMode()) return; // Mock data already seeded
        const currentPeriod = period || get().analyticsPeriod;
        set({ analyticsLoading: true, error: null, analyticsPeriod: currentPeriod }, false, 'fetchAnalytics/start');
        
        try {
          // Calculate date range from period
          const now = new Date();
          const days = currentPeriod === '7d' ? 7 : currentPeriod === '30d' ? 30 : 90;
          const startDate = new Date(now.getTime() - days * 24 * 60 * 60 * 1000);
          
          const periodRange = {
            start: startDate.toISOString(),
            end: now.toISOString(),
          };
          
          const [overview, agentAnalytics, userAnalytics] = await Promise.all([
            adminAnalyticsApi.getOverview(periodRange),
            adminAnalyticsApi.getAgentAnalytics(periodRange),
            adminAnalyticsApi.getUserAnalytics(periodRange),
          ]);
          
          // Map overview to store format
          const analyticsOverview: AnalyticsOverview = {
            total_conversations: overview.agents.total_runs,
            conversations_change: 0,
            total_tokens: 0,
            tokens_change: 0,
            active_users: overview.users.active,
            users_change: 0,
            total_cost: 0,
            cost_change: 0,
            avg_response_time: 0,
            response_time_change: 0,
            artifacts_created: 0,
            artifacts_change: 0,
          };
          
          // Map agent analytics
          const analyticsAgentUsage: AnalyticsAgentUsage[] = agentAnalytics.map(a => ({
            agent_id: Number(a.agent_id) || 0,
            agent_name: a.agent_name,
            industry: 'Business',
            conversations: a.run_count,
            tokens_used: a.total_tokens,
            avg_rating: a.success_rate,
          }));
          
          // Map user analytics
          const analyticsUserActivity: AnalyticsUserActivity[] = userAnalytics.map(u => ({
            user_id: u.user_id,
            user_name: u.user_name,
            conversations: u.agent_runs,
            tokens_used: 0,
            last_active: u.last_active_at,
          }));
          
          set({ 
            analyticsOverview,
            analyticsTimeSeries: [],
            analyticsAgentUsage,
            analyticsModelUsage: [],
            analyticsUserActivity,
            analyticsLoading: false 
          }, false, 'fetchAnalytics/success');
        } catch (error) {
          if (!isSilentError(error)) console.error('Failed to fetch analytics:', error);
          set({ 
            analyticsOverview: null,
            analyticsTimeSeries: [],
            analyticsAgentUsage: [],
            analyticsModelUsage: [],
            analyticsUserActivity: [],
            analyticsLoading: false 
          }, false, 'fetchAnalytics/fallback');
        }
      },

      setAnalyticsPeriod: (period: AnalyticsPeriod) => {
        set({ analyticsPeriod: period }, false, 'setAnalyticsPeriod');
        get().fetchAnalytics(period);
      },

      // =========================================================================
      // ACTIVITY LOG
      // =========================================================================

      fetchActivityLog: async (filters?: { category?: ActivityCategory; severity?: ActivitySeverity }) => {
        if (isMockMode()) return; // Mock data already seeded
        set({ activityLoading: true }, false, 'fetchActivityLog/start');
        try {
          const response = await adminActivityApi.list(1, 50, {
            event_type: filters?.category,
          });
          
          const activityLog: ActivityLogEntry[] = response.items.map(entry => ({
            id: entry.id,
            action: entry.action,
            description: entry.action,
            category: entry.resource_type as ActivityCategory,
            severity: 'info' as ActivitySeverity,
            user_id: entry.actor_id,
            user_name: entry.actor_name,
            user_email: entry.actor_email,
            resource_type: entry.resource_type,
            resource_id: entry.resource_id,
            details: entry.details,
            ip_address: entry.ip_address,
            created_at: entry.created_at,
          }));
          
          set({ 
            activityLog,
            activityLoading: false 
          }, false, 'fetchActivityLog/success');
        } catch (error) {
          if (!isSilentError(error)) console.error('Failed to fetch activity log:', error);
          set({ 
            activityLog: [],
            activityLoading: false 
          }, false, 'fetchActivityLog/fallback');
        }
      },

      // =========================================================================
      // RESET
      // =========================================================================

      reset: () => {
        set(initialState, false, 'reset');
      },
    }),
    { name: 'admin-store' }
  )
);
