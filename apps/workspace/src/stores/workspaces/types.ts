/** Private account context, not user-operated collaborative spaces. */
import type { WorkspaceResponse } from '@/lib/api/workspaces';
export type Workspace = WorkspaceResponse;
export type WorkspaceSettings = Workspace['settings'];
export interface WorkspacesState {
  workspaces: Map<string, Workspace>;
  currentWorkspaceId: string | null;
  isLoading: boolean;
  error: string | null;
}
export interface WorkspacesActions {
  fetchWorkspaces: (options?: { preferredWorkspaceId?: string | null }) => Promise<void>;
  fetchWorkspace: (workspaceId: string) => Promise<Workspace | undefined>;
  setError: (error: string | null) => void;
  reset: () => void;
}
export type WorkspacesStore = WorkspacesState & WorkspacesActions;
