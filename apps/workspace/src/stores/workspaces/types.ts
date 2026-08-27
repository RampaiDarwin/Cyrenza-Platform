/** Authoritative workspace and member state exposed by the backend contract. */

export type MemberRole = 'owner' | 'admin' | 'editor' | 'viewer';
export type MemberStatus = 'active' | 'invited';

export interface WorkspaceSettings {
  default_model?: string;
  allowed_models?: string[];
  features_enabled?: string[];
  retention_days?: number;
  max_storage_bytes?: number;
}

export interface Workspace {
  workspace_id: string;
  name: string;
  description?: string;
  shared: boolean;
  is_personal: boolean;
  created_at: string;
  updated_at: string;
  owner_id: string;
  owner_email: string;
  member_count: number;
  document_count: number;
  artifact_count: number;
  is_archived: boolean;
  user_role: MemberRole;
  settings?: WorkspaceSettings;
}

export interface WorkspaceMember {
  user_id: string;
  email: string;
  name: string;
  role: MemberRole;
  status: MemberStatus;
  is_active: boolean;
  joined_at: string;
}

export interface CreateWorkspaceRequest {
  name: string;
  description?: string;
  settings?: WorkspaceSettings;
}

export interface AddMemberRequest {
  email: string;
  role: Exclude<MemberRole, 'owner'>;
}

export interface WorkspacesState {
  workspaces: Map<string, Workspace>;
  currentWorkspaceId: string | null;
  members: Map<string, WorkspaceMember[]>;
  isLoading: boolean;
  isSaving: boolean;
  error: string | null;
}

export interface WorkspacesActions {
  fetchWorkspaces: (options?: {
    shared?: boolean;
    includeArchived?: boolean;
    preferredWorkspaceId?: string | null;
  }) => Promise<void>;
  fetchWorkspace: (workspaceId: string) => Promise<Workspace | undefined>;
  createWorkspace: (request: CreateWorkspaceRequest) => Promise<Workspace | undefined>;
  updateWorkspace: (
    workspaceId: string,
    changes: { name?: string; description?: string | null },
  ) => Promise<Workspace | undefined>;
  archiveWorkspace: (workspaceId: string) => Promise<void>;
  restoreWorkspace: (workspaceId: string) => Promise<Workspace | undefined>;
  transferWorkspaceOwnership: (
    workspaceId: string,
    userId: string,
  ) => Promise<Workspace | undefined>;
  switchWorkspace: (workspaceId: string) => void;
  fetchMembers: (workspaceId: string) => Promise<void>;
  addMember: (workspaceId: string, request: AddMemberRequest) => Promise<void>;
  updateMember: (
    workspaceId: string,
    userId: string,
    role: Exclude<MemberRole, 'owner'>,
  ) => Promise<void>;
  removeMember: (workspaceId: string, userId: string) => Promise<void>;
  setError: (error: string | null) => void;
  reset: () => void;
}

export type WorkspacesStore = WorkspacesState & WorkspacesActions;
