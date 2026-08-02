/**
 * Cyrenza Workspaces Store
 *
 * Manages workspaces, members, and invitations.
 * User API (/v1/workspaces) - For regular users managing their own workspaces.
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
  AddMemberRequest,
  TransferOwnershipRequest,
  DuplicateWorkspaceRequest,
  InviteMemberRequest,
  MemberRole,
  WorkspaceRole,
} from './types';
import type { WorkspaceResponse } from '@/lib/api/workspaces';
import { isSilentError } from '@/lib/api/errors';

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

// Map API WorkspaceResponse to store Workspace
function mapApiWorkspace(apiWorkspace: WorkspaceResponse): Workspace {
  return {
    workspace_id: apiWorkspace.workspace_id,
    name: apiWorkspace.name,
    description: apiWorkspace.description,
    shared: apiWorkspace.shared,
    is_personal: apiWorkspace.is_personal ?? (!apiWorkspace.shared && apiWorkspace.member_count <= 1),
    created_at: apiWorkspace.created_at,
    updated_at: apiWorkspace.updated_at,
    owner_id: apiWorkspace.owner_id,
    owner_email: apiWorkspace.owner_email,
    member_count: apiWorkspace.member_count,
    document_count: apiWorkspace.document_count,
    artifact_count: apiWorkspace.artifact_count,
    is_archived: apiWorkspace.is_archived,
    user_role: apiWorkspace.user_role,
    settings: apiWorkspace.settings,
    // Legacy fields
    type: apiWorkspace.shared ? 'team' : 'personal',
  };
}

// Map legacy role to new MemberRole
function mapToMemberRole(role: WorkspaceRole): MemberRole {
  switch (role) {
    case 'owner':
      return 'owner';
    case 'admin':
    case 'member':
      return 'editor';
    case 'viewer':
    default:
      return 'viewer';
  }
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
        // WORKSPACE CRUD
        // =====================================================================

        fetchWorkspaces: async (options?: { shared?: boolean }) => {
          set({ isLoading: true, error: null });

          try {
            const response = await workspacesApi.list(options);

            const workspaces = new Map<string, Workspace>();

            response.workspaces.forEach((apiWorkspace) => {
              const workspace = mapApiWorkspace(apiWorkspace);
              workspaces.set(workspace.workspace_id, workspace);
            });

            const { currentWorkspaceId } = get();

            // Set an authorized default when there is no selection or the
            // persisted selection is no longer available to this identity.
            // Priority: 1) Personal workspace, 2) First available workspace
            if (
              (!currentWorkspaceId || !workspaces.has(currentWorkspaceId))
              && workspaces.size > 0
            ) {
              // Find personal workspace first
              const personalWorkspace = Array.from(workspaces.values()).find(
                (ws) => ws.is_personal
              );

              const defaultWorkspace = personalWorkspace || workspaces.values().next().value;

              if (defaultWorkspace) {
                setWorkspaceId(defaultWorkspace.workspace_id);
                set({
                  workspaces,
                  currentWorkspaceId: defaultWorkspace.workspace_id,
                  isLoading: false,
                });
                return;
              }
            }

            set({ workspaces, isLoading: false });
          } catch (error) {
            console.error('[WorkspacesStore] Error fetching workspaces:', error);
            set({ isLoading: false, error: (error as Error).message });
            if (!isSilentError(error)) throw error;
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
            if (!isSilentError(error)) throw error;
          }
        },

        createWorkspace: async (request: CreateWorkspaceRequest) => {
          set({ isSaving: true, error: null });

          try {
            const apiWorkspace = await workspacesApi.create(request);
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
            if (!isSilentError(error)) throw error;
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
            if (!isSilentError(error)) throw error;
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
            if (!isSilentError(error)) throw error;
          }
        },

        switchWorkspace: (workspaceId: string) => {
          const { workspaces, currentWorkspaceId } = get();

          if (workspaceId === currentWorkspaceId) return;
          if (!workspaces.has(workspaceId)) return;

          // Clear members for old workspace to prevent unbounded growth
          const { members } = get();
          if (currentWorkspaceId && members.has(currentWorkspaceId)) {
            const newMembers = new Map(members);
            newMembers.delete(currentWorkspaceId);
            set({ members: newMembers });
          }

          set({ currentWorkspaceId: workspaceId });
          setWorkspaceId(workspaceId);
          eventBus.emit('workspace:changed', { workspaceId });
        },

        // =====================================================================
        // WORKSPACE ACTIONS
        // =====================================================================

        archiveWorkspace: async (workspaceId: string) => {
          const { workspaces, currentWorkspaceId } = get();
          
          set({ isSaving: true, error: null });

          try {
            await workspacesApi.archive(workspaceId);
            
            // Remove from local state
            const newWorkspaces = new Map(workspaces);
            newWorkspaces.delete(workspaceId);

            // Switch to another workspace if current is archived
            let newCurrentId = currentWorkspaceId;
            if (currentWorkspaceId === workspaceId) {
              const firstWorkspace = newWorkspaces.values().next().value;
              newCurrentId = firstWorkspace?.workspace_id || null;
            }

            set({
              workspaces: newWorkspaces,
              currentWorkspaceId: newCurrentId,
              isSaving: false,
            });

            if (newCurrentId) {
              setWorkspaceId(newCurrentId);
              eventBus.emit('workspace:changed', { workspaceId: newCurrentId });
            }
          } catch (error) {
            set({ isSaving: false, error: (error as Error).message });
            if (!isSilentError(error)) throw error;
          }
        },

        leaveWorkspace: async (workspaceId: string) => {
          const { workspaces, currentWorkspaceId } = get();
          
          set({ isSaving: true, error: null });

          try {
            await workspacesApi.leave(workspaceId);
            
            // Remove from local state
            const newWorkspaces = new Map(workspaces);
            newWorkspaces.delete(workspaceId);

            // Switch to another workspace if current is left
            let newCurrentId = currentWorkspaceId;
            if (currentWorkspaceId === workspaceId) {
              const firstWorkspace = newWorkspaces.values().next().value;
              newCurrentId = firstWorkspace?.workspace_id || null;
            }

            set({
              workspaces: newWorkspaces,
              currentWorkspaceId: newCurrentId,
              isSaving: false,
            });

            if (newCurrentId) {
              setWorkspaceId(newCurrentId);
              eventBus.emit('workspace:changed', { workspaceId: newCurrentId });
            }
          } catch (error) {
            set({ isSaving: false, error: (error as Error).message });
            if (!isSilentError(error)) throw error;
          }
        },

        transferOwnership: async (workspaceId: string, request: TransferOwnershipRequest) => {
          set({ isSaving: true, error: null });

          try {
            await workspacesApi.transfer(workspaceId, request);
            
            // Refresh workspace to get updated ownership info
            await get().fetchWorkspace(workspaceId);
            
            set({ isSaving: false });
          } catch (error) {
            set({ isSaving: false, error: (error as Error).message });
            if (!isSilentError(error)) throw error;
          }
        },

        duplicateWorkspace: async (workspaceId: string, request: DuplicateWorkspaceRequest) => {
          set({ isSaving: true, error: null });

          try {
            const apiWorkspace = await workspacesApi.duplicate(workspaceId, request);
            const workspace = mapApiWorkspace(apiWorkspace);

            const { workspaces } = get();
            const newWorkspaces = new Map(workspaces);
            newWorkspaces.set(workspace.workspace_id, workspace);

            set({
              workspaces: newWorkspaces,
              isSaving: false,
            });

            return workspace;
          } catch (error) {
            set({ isSaving: false, error: (error as Error).message });
            if (!isSilentError(error)) throw error;
          }
        },

        // =====================================================================
        // MEMBER MANAGEMENT
        // =====================================================================

        fetchMembers: async (workspaceId: string) => {
          set({ isLoading: true, error: null });

          try {
            const response = await workspacesApi.listMembers(workspaceId);

            const membersList: WorkspaceMember[] = response.members.map((m) => ({
              user_id: m.user_id,
              email: m.email,
              name: m.name,
              role: m.role,
              status: m.status ?? 'active',
              is_active: m.is_active ?? true,
              joined_at: m.joined_at,
              invited_by: m.invited_by,
              invitation_id: m.invitation_id,
              invitation_expires: m.invitation_expires,
              access_expires_at: m.access_expires_at,
            }));

            const { members } = get();
            const newMembers = new Map(members);
            newMembers.set(workspaceId, membersList);

            set({ members: newMembers, isLoading: false });
          } catch (error) {
            set({ isLoading: false, error: (error as Error).message });
            if (!isSilentError(error)) throw error;
          }
        },

        addMember: async (workspaceId: string, request: AddMemberRequest) => {
          set({ isSaving: true, error: null });

          try {
            const newMember = await workspacesApi.addMember(workspaceId, request);
            
            const { members } = get();
            const workspaceMembers = members.get(workspaceId) || [];
            const updatedMembers = [...workspaceMembers, {
              user_id: newMember.user_id,
              email: newMember.email,
              name: newMember.name,
              role: newMember.role,
              status: newMember.status ?? 'invited' as const,
              is_active: newMember.is_active ?? false,
              joined_at: newMember.joined_at,
              invited_by: newMember.invited_by,
              invitation_id: newMember.invitation_id,
              invitation_expires: newMember.invitation_expires,
              access_expires_at: newMember.access_expires_at,
            }];

            const newMembers = new Map(members);
            newMembers.set(workspaceId, updatedMembers);

            set({ members: newMembers, isSaving: false });
          } catch (error) {
            set({ isSaving: false, error: (error as Error).message });
            if (!isSilentError(error)) throw error;
          }
        },

        // Legacy inviteMember - uses addMember under the hood
        inviteMember: async (workspaceId: string, request: InviteMemberRequest) => {
          set({ isSaving: true, error: null });

          try {
            const memberRole = mapToMemberRole(request.role);
            await workspacesApi.addMember(workspaceId, { 
              email: request.email, 
              role: memberRole 
            });

            // Refresh members
            await get().fetchMembers(workspaceId);

            set({ isSaving: false });
          } catch (error) {
            set({ isSaving: false, error: (error as Error).message });
            if (!isSilentError(error)) throw error;
          }
        },

        updateMemberRole: async (workspaceId: string, userId: string, role: MemberRole) => {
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
            await workspacesApi.updateMemberRole(workspaceId, userId, { role });
            set({ isSaving: false });
          } catch (error) {
            // Rollback
            set({ members, isSaving: false });
            if (!isSilentError(error)) throw error;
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
            if (!isSilentError(error)) throw error;
          }
        },

        // =====================================================================
        // INVITATION ACTIONS (Legacy)
        // =====================================================================

        fetchInvitations: async (workspaceId: string) => {
          set({ isLoading: true });

          try {
            const response = await workspacesApi.listInvites(workspaceId);

            // Map legacy invite roles to MemberRole
            const mapInviteRole = (role: string): MemberRole => {
              switch (role) {
                case 'admin':
                case 'member':
                  return 'editor';
                case 'viewer':
                default:
                  return 'viewer';
              }
            };

            const invitations: WorkspaceInvitation[] = response.invites.map((inv) => ({
              invitation_id: inv.id,
              workspace_id: workspaceId,
              email: inv.email,
              role: mapInviteRole(inv.role),
              status: inv.status,
              expires_at: inv.expires_at,
            }));

            set({
              pendingInvitations: invitations.filter((inv) => inv.status === 'pending'),
              isLoading: false,
            });
          } catch (error) {
            set({ isLoading: false, error: (error as Error).message });
            if (!isSilentError(error)) throw error;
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
            if (!isSilentError(error)) throw error;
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
