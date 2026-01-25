/**
 * Cyrenza Workspaces Store Types
 */

// =============================================================================
// WORKSPACE
// =============================================================================

export type WorkspaceType = 'personal' | 'team' | 'enterprise';
export type WorkspaceRole = 'owner' | 'admin' | 'member' | 'viewer';

export interface Workspace {
  workspace_id: string;
  tenant_id?: string;
  name: string;
  slug: string;
  type?: WorkspaceType;
  description?: string;
  icon_url?: string;
  created_at: string;
  updated_at: string;
  settings?: Record<string, unknown>;
  stats?: WorkspaceStats;
}

export interface WorkspaceSettings {
  default_agent_id?: string;
  default_model?: string;
  allowed_models?: string[];
  features_enabled?: string[];
  retention_days?: number;
  max_storage_bytes?: number;
}

export interface WorkspaceStats {
  member_count: number;
  conversation_count: number;
  source_count: number;
  artifact_count: number;
  storage_used_bytes: number;
}

// =============================================================================
// WORKSPACE MEMBER
// =============================================================================

export interface WorkspaceMember {
  user_id: string;
  workspace_id: string;
  role: WorkspaceRole;
  email: string;
  name: string;
  avatar_url?: string;
  joined_at: string;
  last_active_at?: string;
}

// =============================================================================
// WORKSPACE INVITATION
// =============================================================================

export type InvitationStatus = 'pending' | 'accepted' | 'expired' | 'revoked';

export interface WorkspaceInvitation {
  invitation_id: string;
  workspace_id: string;
  email: string;
  role: WorkspaceRole;
  status: InvitationStatus;
  invited_by?: string;
  invited_at?: string;
  expires_at: string;
}

// =============================================================================
// WORKSPACE REQUESTS
// =============================================================================

export interface CreateWorkspaceRequest {
  name: string;
  type?: WorkspaceType;
  description?: string;
}

export interface UpdateWorkspaceRequest {
  name?: string;
  description?: string;
  settings?: Partial<WorkspaceSettings>;
}

export interface InviteMemberRequest {
  email: string;
  role: WorkspaceRole;
  message?: string;
}

// =============================================================================
// WORKSPACES STORE
// =============================================================================

export interface WorkspacesState {
  // Workspaces
  workspaces: Map<string, Workspace>;
  currentWorkspaceId: string | null;

  // Members
  members: Map<string, WorkspaceMember[]>;

  // Invitations
  pendingInvitations: WorkspaceInvitation[];

  // Loading
  isLoading: boolean;
  isSaving: boolean;
  error: string | null;
}

export interface WorkspacesActions {
  // Workspace actions
  fetchWorkspaces: () => Promise<void>;
  fetchWorkspace: (workspaceId: string) => Promise<Workspace>;
  createWorkspace: (request: CreateWorkspaceRequest) => Promise<Workspace>;
  updateWorkspace: (workspaceId: string, request: UpdateWorkspaceRequest) => Promise<void>;
  deleteWorkspace: (workspaceId: string) => Promise<void>;
  switchWorkspace: (workspaceId: string) => void;

  // Member actions
  fetchMembers: (workspaceId: string) => Promise<void>;
  inviteMember: (workspaceId: string, request: InviteMemberRequest) => Promise<void>;
  updateMemberRole: (workspaceId: string, userId: string, role: WorkspaceRole) => Promise<void>;
  removeMember: (workspaceId: string, userId: string) => Promise<void>;

  // Invitation actions
  fetchInvitations: (workspaceId: string) => Promise<void>;
  revokeInvitation: (invitationId: string) => Promise<void>;
  resendInvitation: (invitationId: string) => Promise<void>;

  // State actions
  setError: (error: string | null) => void;
  reset: () => void;
}

export type WorkspacesStore = WorkspacesState & WorkspacesActions;
