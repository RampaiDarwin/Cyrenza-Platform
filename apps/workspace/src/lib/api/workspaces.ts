/**
 * Cyrenza Workspaces API
 * 
 * User API (/v1/workspaces) - For regular users managing their own workspaces.
 */

import { get, post, put, patch, del } from './client';
import { setWorkspaceId } from './interceptors';

// =============================================================================
// WORKSPACE TYPES (User API)
// =============================================================================

export interface WorkspaceSettings {
  default_agent_id?: string;
  default_model?: string;
  allowed_models?: string[];
  features_enabled?: string[];
  retention_days?: number;
  max_storage_bytes?: number;
}

export interface WorkspaceResponse {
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

export interface WorkspaceListResponse {
  workspaces: WorkspaceResponse[];
  total: number;
  personal_count: number;
  shared_count: number;
}

export interface WorkspaceCreate {
  name: string;
  description?: string;
  settings?: WorkspaceSettings;
}

export interface WorkspaceUpdate {
  name?: string;
  description?: string;
  settings?: WorkspaceSettings;
}

// =============================================================================
// MEMBER TYPES
// =============================================================================

export type MemberRole = 'owner' | 'editor' | 'viewer' | 'guest';
export type MemberStatus = 'active' | 'invited';

export interface MemberResponse {
  user_id: string;
  email: string;
  name: string;
  role: MemberRole;
  status: MemberStatus;
  joined_at: string;
  invited_by?: string;
  invitation_id?: string;
  invitation_expires?: string;
  access_expires_at?: string;
  is_active: boolean;
}

export interface MemberListResponse {
  members: MemberResponse[];
  total: number;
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

// =============================================================================
// PERSONAL PREFERENCES TYPES
// =============================================================================

export interface PersonalPreferences {
  ai_preferences: {
    default_model: string | null;
    response_style: 'concise' | 'balanced' | 'detailed';
    show_reasoning: boolean;
    language: string;
  };
  privacy: {
    auto_save_memory: boolean;
    auto_save_conversations: boolean;
  };
  notifications: {
    email_on_workflow_complete: boolean;
    push_enabled: boolean;
  };
}

// Legacy interfaces for backward compatibility
export interface Workspace {
  id: string;
  name: string;
  slug: string;
  tenant_id: string;
  owner_id: string;
  settings: Record<string, unknown>;
  created_at: string;
  updated_at: string;
}

export interface WorkspaceMember {
  id: string;
  user_id: string;
  workspace_id: string;
  role: 'owner' | 'admin' | 'member' | 'viewer';
  email: string;
  name: string;
  avatar_url?: string;
  joined_at: string;
}

export interface WorkspaceInvite {
  id: string;
  email: string;
  role: MemberRole;
  status: 'pending' | 'accepted' | 'expired';
  expires_at: string;
  created_at: string;
  invited_by?: string;
}

// =============================================================================
// USER WORKSPACE API (/v1/workspaces)
// =============================================================================

export const workspacesApi = {
  // ===========================================================================
  // WORKSPACE CRUD
  // ===========================================================================

  /**
   * List workspaces user can access
   * GET /workspaces
   */
  async list(options?: { shared?: boolean }): Promise<WorkspaceListResponse> {
    const params = new URLSearchParams();
    if (options?.shared !== undefined) {
      params.append('shared', String(options.shared));
    }
    const queryString = params.toString();
    return get(`/workspaces${queryString ? `?${queryString}` : ''}`);
  },

  /**
   * Get workspace details
   * GET /workspaces/{id}
   */
  async get(workspaceId: string): Promise<WorkspaceResponse> {
    return get<WorkspaceResponse>(`/workspaces/${workspaceId}`);
  },

  /**
   * Create shared workspace
   * POST /workspaces
   */
  async create(data: WorkspaceCreate): Promise<WorkspaceResponse> {
    return post<WorkspaceResponse>('/workspaces', data);
  },

  /**
   * Update workspace
   * PUT /workspaces/{id}
   */
  async update(workspaceId: string, updates: WorkspaceUpdate): Promise<WorkspaceResponse> {
    return put<WorkspaceResponse>(`/workspaces/${workspaceId}`, updates);
  },

  /**
   * Delete workspace (owner only)
   * DELETE /workspaces/{id}
   */
  async delete(workspaceId: string): Promise<void> {
    return del(`/workspaces/${workspaceId}`);
  },

  // ===========================================================================
  // WORKSPACE ACTIONS
  // ===========================================================================

  /**
   * Archive workspace (soft delete)
   * POST /workspaces/{id}/archive
   */
  async archive(workspaceId: string): Promise<void> {
    return post(`/workspaces/${workspaceId}/archive`, {});
  },

  /**
   * Leave workspace (non-owners)
   * POST /workspaces/{id}/leave
   */
  async leave(workspaceId: string): Promise<void> {
    return post(`/workspaces/${workspaceId}/leave`, {});
  },

  /**
   * Transfer ownership
   * POST /workspaces/{id}/transfer
   */
  async transfer(workspaceId: string, data: TransferOwnershipRequest): Promise<void> {
    return post(`/workspaces/${workspaceId}/transfer`, data);
  },

  /**
   * Duplicate workspace
   * POST /workspaces/{id}/duplicate
   */
  async duplicate(workspaceId: string, data: DuplicateWorkspaceRequest): Promise<WorkspaceResponse> {
    return post<WorkspaceResponse>(`/workspaces/${workspaceId}/duplicate`, data);
  },

  /**
   * Switch to workspace (sets context header)
   */
  async switchTo(workspaceId: string): Promise<WorkspaceResponse> {
    const workspace = await this.get(workspaceId);
    setWorkspaceId(workspaceId);
    return workspace;
  },

  // ===========================================================================
  // MEMBER MANAGEMENT
  // ===========================================================================

  /**
   * List members
   * GET /workspaces/{id}/members
   */
  async listMembers(workspaceId: string): Promise<MemberListResponse> {
    return get(`/workspaces/${workspaceId}/members`);
  },

  /**
   * Add member
   * POST /workspaces/{id}/members
   */
  async addMember(workspaceId: string, data: AddMemberRequest): Promise<MemberResponse> {
    return post<MemberResponse>(`/workspaces/${workspaceId}/members`, data);
  },

  /**
   * Update member role
   * PATCH /workspaces/{id}/members/{user_id}
   */
  async updateMemberRole(
    workspaceId: string,
    userId: string,
    data: UpdateMemberRequest
  ): Promise<MemberResponse> {
    return patch<MemberResponse>(`/workspaces/${workspaceId}/members/${userId}`, data);
  },

  /**
   * Remove member
   * DELETE /workspaces/{id}/members/{user_id}
   */
  async removeMember(workspaceId: string, userId: string): Promise<void> {
    return del(`/workspaces/${workspaceId}/members/${userId}`);
  },

  // ===========================================================================
  // INVITES (Legacy - for backward compatibility)
  // ===========================================================================

  /**
   * Invite user to workspace (uses addMember)
   */
  async invite(
    workspaceId: string,
    email: string,
    role: MemberRole = 'viewer'
  ): Promise<MemberResponse> {
    return this.addMember(workspaceId, { email, role });
  },

  /**
   * List pending invites
   */
  async listInvites(workspaceId: string): Promise<{ invites: WorkspaceInvite[] }> {
    return get(`/workspaces/${workspaceId}/invites`);
  },

  /**
   * Cancel invite
   */
  async cancelInvite(workspaceId: string, inviteId: string): Promise<void> {
    return del(`/workspaces/${workspaceId}/invites/${inviteId}`);
  },

  /**
   * Resend invite email
   * POST /workspaces/{id}/invites/{invite_id}/resend
   */
  async resendInvite(workspaceId: string, inviteId: string): Promise<void> {
    return post(`/workspaces/${workspaceId}/invites/${inviteId}/resend`, {});
  },

  /**
   * Accept invite (for invited user)
   * NOTE: Backend accepts invites via GET with query param, not POST with body.
   */
  async acceptInvite(token: string): Promise<{ workspace: WorkspaceResponse; message: string }> {
    return get('/workspaces/accept-invite', { token });
  },

  // ===========================================================================
  // WORKSPACE TEMPLATES
  // ===========================================================================

  /**
   * List workspace templates
   * GET /workspaces/templates
   * NOTE: Endpoint currently returns 404 in dev. Returns empty list as fallback.
   */
  async listTemplates(): Promise<{ templates: WorkspaceTemplate[]; total: number }> {
    try {
      return await get('/workspaces/templates');
    } catch {
      return { templates: [], total: 0 };
    }
  },

  /**
   * List template categories
   * GET /workspaces/templates/categories
   */
  async listTemplateCategories(): Promise<{ categories: WorkspaceTemplateCategory[] }> {
    return get('/workspaces/templates/categories');
  },

  /**
   * Get workspace template
   * GET /workspaces/templates/{template_id}
   */
  async getTemplate(templateId: string): Promise<WorkspaceTemplate> {
    return get<WorkspaceTemplate>(`/workspaces/templates/${templateId}`);
  },

  /**
   * Create workspace from template
   * POST /workspaces/templates/create-workspace
   */
  async createFromTemplate(templateId: string, name: string): Promise<WorkspaceResponse> {
    return post<WorkspaceResponse>('/workspaces/templates/create-workspace', {
      template_id: templateId,
      name,
    });
  },

  // ===========================================================================
  // ALIAS METHODS (for consistent naming)
  // ===========================================================================

  /**
   * Alias for listMembers
   */
  async getMembers(workspaceId: string): Promise<MemberListResponse> {
    return this.listMembers(workspaceId);
  },

  /**
   * Alias for transfer
   */
  async transferOwnership(workspaceId: string, data: TransferOwnershipRequest): Promise<void> {
    return this.transfer(workspaceId, data);
  },

  // ===========================================================================
  // PERSONAL PREFERENCES (Personal workspaces only)
  // ===========================================================================

  /**
   * Get personal preferences with defaults
   * GET /workspaces/{id}/preferences
   */
  async getPreferences(workspaceId: string): Promise<PersonalPreferences> {
    return get<PersonalPreferences>(`/workspaces/${workspaceId}/preferences`);
  },

  /**
   * Update personal preferences (partial merge)
   * PUT /workspaces/{id}/preferences
   * Only works on personal workspaces. Returns 400 for project workspaces.
   */
  async updatePreferences(
    workspaceId: string,
    updates: Partial<PersonalPreferences>
  ): Promise<PersonalPreferences> {
    return put<PersonalPreferences>(`/workspaces/${workspaceId}/preferences`, updates);
  },
};

// =============================================================================
// WORKSPACE TEMPLATE TYPES
// =============================================================================

export interface WorkspaceTemplate {
  id: string;
  name: string;
  description: string;
  category: string;
  icon?: string;
  preview_image?: string;
  settings?: WorkspaceSettings;
  created_at: string;
}

export interface WorkspaceTemplateCategory {
  id: string;
  name: string;
  description?: string;
  template_count: number;
}
