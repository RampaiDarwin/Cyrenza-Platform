/**
 * Cyrenza Workspaces Store
 *
 * Manages workspaces, members, and invitations.
 */

import { create } from 'zustand';
import { persist, devtools } from 'zustand/middleware';
import { workspacesApi } from '@/lib/api';
import { setWorkspaceId } from '@/lib/api/interceptors';
import { eventBus } from '@/lib/eventBus';
import type {
  WorkspacesStore,
  WorkspacesState,
  Workspace,
  WorkspaceMember,
  WorkspaceInvitation,
  CreateWorkspaceRequest,
  UpdateWorkspaceRequest,
  InviteMemberRequest,
  WorkspaceRole,
} from './types';

// =============================================================================
// INITIAL STATE
// =============================================================================

const initialState: WorkspacesState = {
  workspaces: new Map(),
  currentWorkspaceId: null,
  members: new Map(),
  pendingInvitations: [],
  isLoading: false,
  isSaving: false,
  error: null,
};

// =============================================================================
// HELPERS
// =============================================================================

// Map API Workspace to store Workspace
function mapApiWorkspace(apiWorkspace: {
  id: string;
  name: string;
  slug: string;
  tenant_id: string;
  owner_id: string;
  settings: Record<string, unknown>;
  created_at: string;
  updated_at: string;
}): Workspace {
  return {
    workspace_id: apiWorkspace.id,
    tenant_id: apiWorkspace.tenant_id,
    name: apiWorkspace.name,
    slug: apiWorkspace.slug,
    type: 'team', // Default type
    created_at: apiWorkspace.created_at,
    updated_at: apiWorkspace.updated_at,
    settings: apiWorkspace.settings,
  };
}

// =============================================================================
// STORE
// =============================================================================

export const useWorkspacesStore = create<WorkspacesStore>()(
  devtools(
    persist(
      (set, get) => ({
        ...initialState,

        // =====================================================================
        // WORKSPACE ACTIONS
        // =====================================================================

        fetchWorkspaces: async () => {
          set({ isLoading: true, error: null });

          try {
            const response = await workspacesApi.list();

            const workspaces = new Map<string, Workspace>();

            response.workspaces.forEach((apiWorkspace) => {
              const workspace = mapApiWorkspace(apiWorkspace);
              workspaces.set(workspace.workspace_id, workspace);
            });

            const { currentWorkspaceId } = get();

            // Set default workspace if none selected
            if (!currentWorkspaceId && workspaces.size > 0) {
              const firstWorkspace = workspaces.values().next().value;
              if (firstWorkspace) {
                setWorkspaceId(firstWorkspace.workspace_id);
                set({
                  workspaces,
                  currentWorkspaceId: firstWorkspace.workspace_id,
                  isLoading: false,
                });
                return;
              }
            }

            set({ workspaces, isLoading: false });
          } catch (error) {
            set({ isLoading: false, error: (error as Error).message });
            throw error;
          }
        },

        fetchWorkspace: async (workspaceId: string) => {
          const { workspaces } = get();

          set({ isLoading: true });

          try {
            const apiWorkspace = await workspacesApi.get(workspaceId);
            const workspace = mapApiWorkspace(apiWorkspace);

            const newWorkspaces = new Map(workspaces);
            newWorkspaces.set(workspaceId, workspace);

            set({ workspaces: newWorkspaces, isLoading: false });
            return workspace;
          } catch (error) {
            set({ isLoading: false, error: (error as Error).message });
            throw error;
          }
        },

        createWorkspace: async (request: CreateWorkspaceRequest) => {
          set({ isSaving: true, error: null });

          try {
            const apiWorkspace = await workspacesApi.create({ name: request.name });
            const workspace = mapApiWorkspace(apiWorkspace);

            const { workspaces } = get();
            const newWorkspaces = new Map(workspaces);
            newWorkspaces.set(workspace.workspace_id, workspace);

            set({
              workspaces: newWorkspaces,
              currentWorkspaceId: workspace.workspace_id,
              isSaving: false,
            });

            setWorkspaceId(workspace.workspace_id);
            eventBus.emit('workspace:changed', { workspaceId: workspace.workspace_id });

            return workspace;
          } catch (error) {
            set({ isSaving: false, error: (error as Error).message });
            throw error;
          }
        },

        updateWorkspace: async (workspaceId: string, request: UpdateWorkspaceRequest) => {
          const { workspaces } = get();
          const workspace = workspaces.get(workspaceId);
          if (!workspace) return;

          // Optimistic update
          const updatedWorkspace: Workspace = {
            ...workspace,
            ...request,
            settings: { ...workspace.settings, ...request.settings },
            updated_at: new Date().toISOString(),
          };

          const newWorkspaces = new Map(workspaces);
          newWorkspaces.set(workspaceId, updatedWorkspace);

          set({ workspaces: newWorkspaces, isSaving: true });

          try {
            await workspacesApi.update(workspaceId, request);
            set({ isSaving: false });
          } catch (error) {
            // Rollback
            set({ workspaces, isSaving: false });
            throw error;
          }
        },

        deleteWorkspace: async (workspaceId: string) => {
          const { workspaces, currentWorkspaceId } = get();

          // Optimistic delete
          const newWorkspaces = new Map(workspaces);
          newWorkspaces.delete(workspaceId);

          // Switch to another workspace if current is deleted
          let newCurrentId = currentWorkspaceId;
          if (currentWorkspaceId === workspaceId) {
            const firstWorkspace = newWorkspaces.values().next().value;
            newCurrentId = firstWorkspace?.workspace_id || null;
          }

          set({
            workspaces: newWorkspaces,
            currentWorkspaceId: newCurrentId,
          });

          if (newCurrentId) {
            setWorkspaceId(newCurrentId);
            eventBus.emit('workspace:changed', { workspaceId: newCurrentId });
          }

          try {
            await workspacesApi.delete(workspaceId);
          } catch (error) {
            // Rollback
            set({ workspaces, currentWorkspaceId });
            throw error;
          }
        },

        switchWorkspace: (workspaceId: string) => {
          const { workspaces, currentWorkspaceId } = get();

          if (workspaceId === currentWorkspaceId) return;
          if (!workspaces.has(workspaceId)) return;

          set({ currentWorkspaceId: workspaceId });
          setWorkspaceId(workspaceId);
          eventBus.emit('workspace:changed', { workspaceId });
        },

        // =====================================================================
        // MEMBER ACTIONS
        // =====================================================================

        fetchMembers: async (workspaceId: string) => {
          set({ isLoading: true, error: null });

          try {
            const response = await workspacesApi.listMembers(workspaceId);

            const membersList: WorkspaceMember[] = response.members.map((m) => ({
              user_id: m.user_id,
              workspace_id: m.workspace_id,
              role: m.role,
              email: m.email,
              name: m.name,
              avatar_url: m.avatar_url,
              joined_at: m.joined_at,
            }));

            const { members } = get();
            const newMembers = new Map(members);
            newMembers.set(workspaceId, membersList);

            set({ members: newMembers, isLoading: false });
          } catch (error) {
            set({ isLoading: false, error: (error as Error).message });
            throw error;
          }
        },

        inviteMember: async (workspaceId: string, request: InviteMemberRequest) => {
          set({ isSaving: true, error: null });

          try {
            // Map owner role to admin for API (API doesn't support owner in invites)
            const apiRole = request.role === 'owner' ? 'admin' : request.role;
            await workspacesApi.invite(workspaceId, request.email, apiRole as 'admin' | 'member' | 'viewer');

            // Refresh invitations
            await get().fetchInvitations(workspaceId);

            set({ isSaving: false });
          } catch (error) {
            set({ isSaving: false, error: (error as Error).message });
            throw error;
          }
        },

        updateMemberRole: async (workspaceId: string, userId: string, role: WorkspaceRole) => {
          const { members } = get();
          const workspaceMembers = members.get(workspaceId) || [];
          const memberIndex = workspaceMembers.findIndex((m) => m.user_id === userId);

          if (memberIndex === -1) return;

          // Optimistic update
          const updatedMembers = [...workspaceMembers];
          updatedMembers[memberIndex] = { ...updatedMembers[memberIndex], role };

          const newMembers = new Map(members);
          newMembers.set(workspaceId, updatedMembers);

          set({ members: newMembers, isSaving: true });

          try {
            await workspacesApi.updateMemberRole(workspaceId, userId, role);
            set({ isSaving: false });
          } catch (error) {
            // Rollback
            set({ members, isSaving: false });
            throw error;
          }
        },

        removeMember: async (workspaceId: string, userId: string) => {
          const { members } = get();
          const workspaceMembers = members.get(workspaceId) || [];

          // Optimistic delete
          const updatedMembers = workspaceMembers.filter((m) => m.user_id !== userId);

          const newMembers = new Map(members);
          newMembers.set(workspaceId, updatedMembers);

          set({ members: newMembers });

          try {
            await workspacesApi.removeMember(workspaceId, userId);
          } catch (error) {
            // Rollback
            set({ members });
            throw error;
          }
        },

        // =====================================================================
        // INVITATION ACTIONS
        // =====================================================================

        fetchInvitations: async (workspaceId: string) => {
          set({ isLoading: true });

          try {
            const response = await workspacesApi.listInvites(workspaceId);

            const invitations: WorkspaceInvitation[] = response.invites.map((inv) => ({
              invitation_id: inv.id,
              workspace_id: workspaceId,
              email: inv.email,
              role: inv.role,
              status: inv.status,
              expires_at: inv.expires_at,
            }));

            set({
              pendingInvitations: invitations.filter((inv) => inv.status === 'pending'),
              isLoading: false,
            });
          } catch (error) {
            set({ isLoading: false, error: (error as Error).message });
            throw error;
          }
        },

        revokeInvitation: async (invitationId: string, workspaceId?: string) => {
          const { pendingInvitations, currentWorkspaceId } = get();
          const wsId = workspaceId || currentWorkspaceId;
          if (!wsId) return;

          // Optimistic delete
          const updatedInvitations = pendingInvitations.filter(
            (inv) => inv.invitation_id !== invitationId
          );

          set({ pendingInvitations: updatedInvitations });

          try {
            await workspacesApi.cancelInvite(wsId, invitationId);
          } catch (error) {
            // Rollback
            set({ pendingInvitations });
            throw error;
          }
        },

        resendInvitation: async (_invitationId: string) => {
          // Note: Resend invitation API not available - must cancel and re-invite
          throw new Error('Resend invitation not available - please cancel and re-invite');
        },

        // =====================================================================
        // STATE ACTIONS
        // =====================================================================

        setError: (error) => set({ error }),

        reset: () => set(initialState),
      }),
      {
        name: 'cyrenza-workspaces',
        partialize: (state) => ({
          currentWorkspaceId: state.currentWorkspaceId,
        }),
      }
    ),
    { name: 'WorkspacesStore' }
  )
);

// =============================================================================
// SELECTORS
// =============================================================================

export const selectWorkspacesList = (state: WorkspacesStore) =>
  Array.from(state.workspaces.values());

export const selectCurrentWorkspace = (state: WorkspacesStore) => {
  if (!state.currentWorkspaceId) return null;
  return state.workspaces.get(state.currentWorkspaceId) || null;
};

export const selectWorkspaceMembers = (workspaceId: string) => (state: WorkspacesStore) =>
  state.members.get(workspaceId) || [];

export const selectCurrentWorkspaceMembers = (state: WorkspacesStore) => {
  if (!state.currentWorkspaceId) return [];
  return state.members.get(state.currentWorkspaceId) || [];
};

export const selectPendingInvitations = (state: WorkspacesStore) => state.pendingInvitations;

export const selectWorkspaceStats = (state: WorkspacesStore) => {
  const workspace = selectCurrentWorkspace(state);
  return workspace?.stats || null;
};

// =============================================================================
// EVENT LISTENERS
// =============================================================================

eventBus.on('auth:logout', () => {
  useWorkspacesStore.getState().reset();
});
