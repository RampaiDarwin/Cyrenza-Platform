/** Resolve the one private account context through the existing API. */
import { create } from 'zustand';
import { devtools, persist } from 'zustand/middleware';
import { workspacesApi } from '@/lib/api';
import { eventBus } from '@/lib/eventBus';
import { useAuthStore } from '@/stores/auth/authStore';
import { isSilentError } from '@/lib/api/errors';
import type { WorkspacesStore, WorkspacesState, Workspace } from './types';

const initialState: WorkspacesState = {
  workspaces: new Map(), currentWorkspaceId: null, isLoading: false, error: null,
};
export const useWorkspacesStore = create<WorkspacesStore>()(
  devtools(persist((set) => ({
    ...initialState,
    fetchWorkspaces: async () => {
      set({ isLoading: true, error: null });
      try {
        const response = await workspacesApi.list();
        const own = response.workspaces.filter((item) => item.is_personal && !item.is_archived);
        if (own.length !== 1) throw new Error('Your private account context could not be resolved.');
        const workspace = own[0];
        set({ workspaces: new Map([[workspace.workspace_id, workspace]]), currentWorkspaceId: workspace.workspace_id, isLoading: false });
        useAuthStore.getState().setWorkspace(workspace.workspace_id);
      } catch (error) {
        set({ isLoading: false, error: (error as Error).message });
        if (!isSilentError(error)) throw error;
      }
    },
    fetchWorkspace: async (workspaceId) => {
      set({ isLoading: true, error: null });
      try {
        const workspace = await workspacesApi.get(workspaceId);
        if (!workspace.is_personal) throw new Error('This is not your private account context.');
        set({ workspaces: new Map<string, Workspace>([[workspace.workspace_id, workspace]]), isLoading: false });
        return workspace;
      } catch (error) {
        set({ isLoading: false, error: (error as Error).message });
        if (!isSilentError(error)) throw error;
        return undefined;
      }
    },
    setError: (error) => set({ error }),
    reset: () => set(initialState),
  }), { name: 'cyrenza-workspaces', partialize: (state) => ({ currentWorkspaceId: state.currentWorkspaceId }) }), { name: 'WorkspacesStore' }),
);
export const selectWorkspacesList = (state: WorkspacesStore) => Array.from(state.workspaces.values());
export const selectCurrentWorkspace = (state: WorkspacesStore) => state.currentWorkspaceId ? state.workspaces.get(state.currentWorkspaceId) ?? null : null;
eventBus.on('auth:logout', () => useWorkspacesStore.getState().reset());
