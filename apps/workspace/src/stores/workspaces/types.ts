/**
 * Cyrenza Workspaces Store Types
 * 
 * User API (/v1/workspaces) - For regular users managing their own workspaces.
 */

// =============================================================================
// MEMBER ROLES
// =============================================================================

// API Member roles: owner, admin, editor, viewer
export type MemberRole = 'owner' | 'admin' | 'editor' | 'viewer';
export type MemberStatus = 'active' | 'invited';

// Legacy roles for backward compatibility
export type WorkspaceType = 'personal' | 'team' | 'enterprise';
export type WorkspaceRole = 'owner' | 'admin' | 'member' | 'viewer';

// =============================================================================
// WORKSPACE
// =============================================================================

export interface WorkspaceSettings {
  default_agent_id?: string;
  default_model?: string;
  allowed_models?: string[];
  features_enabled?: string[];
  retention_days?: number;
  max_storage_bytes?: number;
  // Per-workspace agent allowlist (backend Phase 11+). Mirrors the same field
  // on the API-layer WorkspaceSettings type — both shapes describe the single
  // `/workspaces/{id}/settings` document.
  disabled_agents?: string[];
}

// API Response shape
export interface Workspace {
  workspace_id: string;
  name: string;
  description?: string;
  shared: boolean;
  is_personal: boolean;
  created_at: string;
  updated_at: string;
  owner_id: string;
  owner_email?: string;
  member_count: number;
  document_count: number;
  artifact_count: number;
  is_archived: boolean;
  user_role: MemberRole;
  settings?: WorkspaceSettings;
  // Legacy fields for backward compatibility
  tenant_id?: string;
  slug?: string;
  type?: WorkspaceType;
  icon_url?: string;
  stats?: WorkspaceStats;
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
  email: string;
  name: string;
  role: MemberRole;
  status: MemberStatus;
  is_active: boolean;
  joined_at: string;
  invited_by?: string;
  invitation_id?: string;
  invitation_expires?: string;
  access_expires_at?: string;
  // Legacy fields
  workspace_id?: string;
  avatar_url?: string;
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
  role: MemberRole;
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
  description?: string;
  settings?: WorkspaceSettings;
}

export interface UpdateWorkspaceRequest {
  name?: string;
  description?: string;
  settings?: Partial<WorkspaceSettings>;
}

export interface AddMemberRequest {
  email: string;
  role: MemberRole;
  guest_expires_in_days?: number;
}

export interface UpdateMemberRequest {
  role: MemberRole;
}

export interface TransferOwnershipRequest {
  new_owner_id: string;
}

export interface DuplicateWorkspaceRequest {
  name: string;
  include_documents?: boolean;
  include_artifacts?: boolean;
}

// Legacy request type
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
  // Workspace CRUD
  fetchWorkspaces: (options?: { shared?: boolean }) => Promise<void>;
  fetchWorkspace: (workspaceId: string) => Promise<Workspace | undefined>;
  createWorkspace: (request: CreateWorkspaceRequest) => Promise<Workspace | undefined>;
  updateWorkspace: (workspaceId: string, request: UpdateWorkspaceRequest) => Promise<void>;
  deleteWorkspace: (workspaceId: string) => Promise<void>;
  switchWorkspace: (workspaceId: string) => void;

  // Workspace Actions
  archiveWorkspace: (workspaceId: string) => Promise<void>;
  leaveWorkspace: (workspaceId: string) => Promise<void>;
  transferOwnership: (workspaceId: string, request: TransferOwnershipRequest) => Promise<void>;
  duplicateWorkspace: (workspaceId: string, request: DuplicateWorkspaceRequest) => Promise<Workspace | undefined>;

  // Member Management
  fetchMembers: (workspaceId: string) => Promise<void>;
  addMember: (workspaceId: string, request: AddMemberRequest) => Promise<void>;
  updateMemberRole: (workspaceId: string, userId: string, role: MemberRole) => Promise<void>;
  removeMember: (workspaceId: string, userId: string) => Promise<void>;

  // Legacy invite actions (for backward compatibility)
  inviteMember: (workspaceId: string, request: InviteMemberRequest) => Promise<void>;
  fetchInvitations: (workspaceId: string) => Promise<void>;
  revokeInvitation: (invitationId: string) => Promise<void>;
  resendInvitation: (invitationId: string) => Promise<void>;

  // State actions
  setError: (error: string | null) => void;
  reset: () => void;
}

export type WorkspacesStore = WorkspacesState & WorkspacesActions;
