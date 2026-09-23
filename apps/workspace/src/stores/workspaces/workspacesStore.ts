/** One authoritative frontend workspace cache backed by `/v1/workspaces`. */

import { create } from 'zustand';
import { devtools, persist } from 'zustand/middleware';
import { workspacesApi } from '@/lib/api';
import { eventBus } from '@/lib/eventBus';
import { useAuthStore } from '@/stores/auth/authStore';
import type { WorkspaceResponse } from '@/lib/api/workspaces';
import { isSilentError } from '@/lib/api/errors';
import type {
  WorkspacesStore,
  WorkspacesState,
  Workspace,
  WorkspaceMember,
  CreateWorkspaceRequest,
  AddMemberRequest,
} from './types';

const initialState: WorkspacesState = {
  workspaces: new Map(),
  currentWorkspaceId: null,
  members: new Map(),
  isLoading: false,
  isSaving: false,
  error: null,
};

function mapApiWorkspace(apiWorkspace: WorkspaceResponse): Workspace {
  return {
    workspace_id: apiWorkspace.workspace_id,
    name: apiWorkspace.name,
    description: apiWorkspace.description ?? undefined,
    shared: apiWorkspace.shared,
    is_personal: apiWorkspace.is_personal,
    created_at: apiWorkspace.created_at,
    updated_at: apiWorkspace.updated_at,
    owner_id: apiWorkspace.owner_id,
    owner_email: apiWorkspace.owner_email,
    member_count: apiWorkspace.member_count,
    document_count: apiWorkspace.document_count,
    artifact_count: apiWorkspace.artifact_count,
    is_archived: apiWorkspace.is_archived,
    user_role: apiWorkspace.user_role,
    settings: apiWorkspace.settings as Workspace['settings'],
  };
}

export const useWorkspacesStore = create<WorkspacesStore>()(
  devtools(
    persist(
      (set, get) => ({
        ...initialState,

        fetchWorkspaces: async (options) => {
          set({ isLoading: true, error: null });
          try {
            const response = await workspacesApi.list(
              options?.shared === undefined && options?.includeArchived === undefined
                ? undefined
                : {
                    shared: options?.shared,
                    includeArchived: options?.includeArchived,
                  },
            );
            const workspaces = new Map<string, Workspace>();
            response.workspaces.forEach((item) => {
              const workspace = mapApiWorkspace(item);
              workspaces.set(workspace.workspace_id, workspace);
            });
            const requested = options?.preferredWorkspaceId
              ?? useAuthStore.getState().currentWorkspaceId;
            const fallback = Array.from(workspaces.values()).find((item) => item.is_personal)
              ?? workspaces.values().next().value;
            const activeWorkspaceId = requested && workspaces.has(requested)
              ? requested
              : fallback?.workspace_id ?? null;
            set({ workspaces, currentWorkspaceId: activeWorkspaceId, isLoading: false });
            useAuthStore.getState().setWorkspace(activeWorkspaceId);
          } catch (error) {
            set({ isLoading: false, error: (error as Error).message });
            if (!isSilentError(error)) throw error;
          }
        },

        fetchWorkspace: async (workspaceId) => {
          set({ isLoading: true, error: null });
          try {
            const workspace = mapApiWorkspace(await workspacesApi.get(workspaceId));
            const workspaces = new Map(get().workspaces);
            workspaces.set(workspaceId, workspace);
            set({ workspaces, isLoading: false });
            return workspace;
          } catch (error) {
            set({ isLoading: false, error: (error as Error).message });
            if (!isSilentError(error)) throw error;
            return undefined;
          }
        },

        createWorkspace: async (request: CreateWorkspaceRequest) => {
          set({ isSaving: true, error: null });
          try {
            const workspace = mapApiWorkspace(await workspacesApi.create({
              name: request.name,
              description: request.description,
              settings: request.settings ? { ...request.settings } : undefined,
            }));
            const workspaces = new Map(get().workspaces);
            workspaces.set(workspace.workspace_id, workspace);
            set({ workspaces, currentWorkspaceId: workspace.workspace_id, isSaving: false });
            useAuthStore.getState().setWorkspace(workspace.workspace_id);
            return workspace;
          } catch (error) {
            set({ isSaving: false, error: (error as Error).message });
            if (!isSilentError(error)) throw error;
            return undefined;
          }
        },

        updateWorkspace: async (workspaceId, changes) => {
          set({ isSaving: true, error: null });
          try {
            const workspace = mapApiWorkspace(
              await workspacesApi.update(workspaceId, changes),
            );
            const workspaces = new Map(get().workspaces);
            workspaces.set(workspaceId, workspace);
            set({ workspaces, isSaving: false });
            return workspace;
          } catch (error) {
            set({ isSaving: false, error: (error as Error).message });
            if (!isSilentError(error)) throw error;
            return undefined;
          }
        },

        archiveWorkspace: async (workspaceId) => {
          set({ isSaving: true, error: null });
          try {
            await workspacesApi.archive(workspaceId);
            const workspaces = new Map(get().workspaces);
            workspaces.delete(workspaceId);
            const currentWorkspaceId = get().currentWorkspaceId;
            const next = currentWorkspaceId === workspaceId
              ? Array.from(workspaces.values()).find((item) => item.is_personal)
                ?? workspaces.values().next().value
              : undefined;
            const nextWorkspaceId = currentWorkspaceId === workspaceId
              ? next?.workspace_id ?? null
              : currentWorkspaceId;
            set({
              workspaces,
              currentWorkspaceId: nextWorkspaceId,
              isSaving: false,
            });
            if (currentWorkspaceId === workspaceId) {
              useAuthStore.getState().setWorkspace(nextWorkspaceId);
            }
          } catch (error) {
            set({ isSaving: false, error: (error as Error).message });
            if (!isSilentError(error)) throw error;
          }
        },

        restoreWorkspace: async (workspaceId) => {
          set({ isSaving: true, error: null });
          try {
            await workspacesApi.restore(workspaceId);
            const workspace = mapApiWorkspace(await workspacesApi.get(workspaceId));
            const workspaces = new Map(get().workspaces);
            workspaces.set(workspaceId, workspace);
            set({ workspaces, isSaving: false });
            return workspace;
          } catch (error) {
            set({ isSaving: false, error: (error as Error).message });
            if (!isSilentError(error)) throw error;
            return undefined;
          }
        },

        transferWorkspaceOwnership: async (workspaceId, userId) => {
          set({ isSaving: true, error: null });
          try {
            const workspace = mapApiWorkspace(
              await workspacesApi.transferOwnership(workspaceId, { user_id: userId }),
            );
            const workspaces = new Map(get().workspaces);
            workspaces.set(workspaceId, workspace);
            set({ workspaces, isSaving: false });
            await get().fetchMembers(workspaceId);
            return workspace;
          } catch (error) {
            set({ isSaving: false, error: (error as Error).message });
            if (!isSilentError(error)) throw error;
            return undefined;
          }
        },

        switchWorkspace: (workspaceId) => {
          if (workspaceId === get().currentWorkspaceId || !get().workspaces.has(workspaceId)) return;
          set({ currentWorkspaceId: workspaceId });
          useAuthStore.getState().setWorkspace(workspaceId);
        },

        fetchMembers: async (workspaceId) => {
          set({ isLoading: true, error: null });
          try {
            const response = await workspacesApi.listMembers(workspaceId);
            const workspaceMembers: WorkspaceMember[] = response.members.map((member) => ({
              user_id: member.user_id,
              email: member.email,
              name: member.name,
              role: member.role,
              status: member.status ?? 'active',
              is_active: member.is_active,
              joined_at: member.joined_at,
            }));
            const members = new Map(get().members);
            members.set(workspaceId, workspaceMembers);
            set({ members, isLoading: false });
          } catch (error) {
            set({ isLoading: false, error: (error as Error).message });
            if (!isSilentError(error)) throw error;
          }
        },

        addMember: async (workspaceId, request: AddMemberRequest) => {
          set({ isSaving: true, error: null });
          try {
            const member = await workspacesApi.addMember(workspaceId, request);
            const members = new Map(get().members);
            const nextMember = {
                user_id: member.user_id,
                email: member.email,
                name: member.name,
                role: member.role,
                status: member.status ?? 'active',
                is_active: member.is_active,
                joined_at: member.joined_at,
              };
            members.set(workspaceId, [
              ...(members.get(workspaceId) ?? []).filter(
                (current) => current.user_id !== member.user_id,
              ),
              nextMember,
            ]);
            set({ members, isSaving: false });
          } catch (error) {
            set({ isSaving: false, error: (error as Error).message });
            if (!isSilentError(error)) throw error;
          }
        },

        updateMember: async (workspaceId, userId, role) => {
          set({ isSaving: true, error: null });
          try {
            const updated = await workspacesApi.updateMember(
              workspaceId,
              userId,
              { role },
            );
            const members = new Map(get().members);
            members.set(
              workspaceId,
              (members.get(workspaceId) ?? []).map((member) => (
                member.user_id === userId
                  ? {
                      user_id: updated.user_id,
                      email: updated.email,
                      name: updated.name,
                      role: updated.role,
                      status: updated.status ?? 'active',
                      is_active: updated.is_active,
                      joined_at: updated.joined_at,
                    }
                  : member
              )),
            );
            set({ members, isSaving: false });
          } catch (error) {
            set({ isSaving: false, error: (error as Error).message });
            if (!isSilentError(error)) throw error;
          }
        },

        removeMember: async (workspaceId, userId) => {
          set({ isSaving: true, error: null });
          try {
            await workspacesApi.removeMember(workspaceId, userId);
            const members = new Map(get().members);
            members.set(
              workspaceId,
              (members.get(workspaceId) ?? []).filter(
                (member) => member.user_id !== userId,
              ),
            );
            set({ members, isSaving: false });
          } catch (error) {
            set({ isSaving: false, error: (error as Error).message });
            if (!isSilentError(error)) throw error;
          }
        },

        setError: (error) => set({ error }),
        reset: () => set(initialState),
      }),
      {
        name: 'cyrenza-workspaces',
        partialize: (state) => ({ currentWorkspaceId: state.currentWorkspaceId }),
      },
    ),
    { name: 'WorkspacesStore' },
  ),
);

export const selectWorkspacesList = (state: WorkspacesStore) =>
  Array.from(state.workspaces.values());

export const selectCurrentWorkspace = (state: WorkspacesStore) => (
  state.currentWorkspaceId ? state.workspaces.get(state.currentWorkspaceId) ?? null : null
);

export const selectWorkspaceMembers = (workspaceId: string) => (state: WorkspacesStore) =>
  state.members.get(workspaceId) ?? [];

eventBus.on('auth:logout', () => {
  useWorkspacesStore.getState().reset();
});
