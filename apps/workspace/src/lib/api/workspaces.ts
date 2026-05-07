/**
 * Cyrenza Workspaces API
 * 
 * User API (/v1/workspaces) - For regular users managing their own workspaces.
 */

import { get, post, put } from './client';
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
  // Per-workspace agent allowlist (backend Phase 11+). Agents listed here
  // are filtered out of /v1/agents?workspace_id=... and chat completions
  // against them return 403.
  disabled_agents?: string[];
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

export type MemberRole = 'owner' | 'admin' | 'editor' | 'viewer';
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

// =============================================================================
// PERSONAL WORKSPACE SETTINGS
// =============================================================================

export interface WorkspaceUserSettings {
  /** Default agent for routing (null = auto-route) */
  default_agent_id: string | null;
  /** Default industry for agent filtering (null = all industries) */
  default_industry: string | null;
  /** Per-workspace agent allowlist (backend Phase 11+). Same JSON field as
   *  WorkspaceSettings.disabled_agents — both shapes target the single
   *  `/workspaces/{id}/settings` document. */
  disabled_agents?: string[];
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
  role: MemberRole;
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

// =============================================================================
// V4 STUB HELPER
// =============================================================================

function v4Stub(name: string): never {
  console.warn(`[v4] workspacesApi.${name} is not available in Cyrenza v4`);
  throw new Error(`[v4] ${name} endpoint removed`);
}

export const workspacesApi = {
  // ===========================================================================
  // WORKSPACE CRUD (v4: GET, POST /workspaces, GET /workspaces/{id})
  // ===========================================================================

  /**
   * List workspaces user can access.
   * v4: GET /workspaces → Workspace[] (flat array or wrapped).
   */
  async list(_options?: { shared?: boolean }): Promise<WorkspaceListResponse> {
    const raw = await get<unknown>('/workspaces');

    // v4 may return flat array or wrapped { workspaces, total }
    let rawItems: Record<string, unknown>[];
    if (Array.isArray(raw)) {
      rawItems = raw;
    } else {
      const obj = raw as Record<string, unknown>;
      rawItems = (obj.workspaces ?? obj.items ?? []) as Record<string, unknown>[];
    }

    const workspaces: WorkspaceResponse[] = rawItems.map((ws) => ({
      workspace_id: (ws.workspace_id ?? ws.id ?? '') as string,
      name: (ws.name ?? '') as string,
      description: ws.description as string | undefined,
      shared: (ws.shared ?? !ws.is_personal ?? false) as boolean,
      is_personal: (ws.is_personal ?? false) as boolean,
      created_at: (ws.created_at ?? new Date().toISOString()) as string,
      updated_at: (ws.updated_at ?? ws.created_at ?? new Date().toISOString()) as string,
      owner_id: (ws.owner_id ?? '') as string,
      owner_email: (ws.owner_email ?? '') as string,
      member_count: (ws.member_count ?? 0) as number,
      document_count: (ws.document_count ?? 0) as number,
      artifact_count: (ws.artifact_count ?? 0) as number,
      is_archived: (ws.is_archived ?? false) as boolean,
      user_role: (ws.user_role ?? 'owner') as MemberRole,
      settings: ws.settings as WorkspaceSettings | undefined,
    }));

    const personalCount = workspaces.filter(w => w.is_personal).length;
    return {
      workspaces,
      total: workspaces.length,
      personal_count: personalCount,
      shared_count: workspaces.length - personalCount,
    };
  },

  /**
   * Get workspace details.
   * v4: GET /workspaces/{id}
   */
  async get(workspaceId: string): Promise<WorkspaceResponse> {
    return get<WorkspaceResponse>(`/workspaces/${workspaceId}`);
  },

  /**
   * Create workspace.
   * v4: POST /workspaces → { workspace_id, name, slug }
   */
  async create(data: WorkspaceCreate): Promise<WorkspaceResponse> {
    return post<WorkspaceResponse>('/workspaces', data);
  },

  /**
   * Switch to workspace (sets context header).
   */
  async switchTo(workspaceId: string): Promise<WorkspaceResponse> {
    const workspace = await this.get(workspaceId);
    setWorkspaceId(workspaceId);
    return workspace;
  },

  // ===========================================================================
  // WORKSPACE SETTINGS (personal workspace — default agent/industry)
  // ===========================================================================

  /**
   * Get workspace user settings.
   * GET /workspaces/{id}/settings → { default_agent_id, default_industry }
   */
  async getSettings(workspaceId: string): Promise<WorkspaceUserSettings> {
    return get<WorkspaceUserSettings>(`/workspaces/${workspaceId}/settings`);
  },

  /**
   * Update workspace user settings.
   * PUT /workspaces/{id}/settings
   */
  async updateSettings(workspaceId: string, updates: Partial<WorkspaceUserSettings>): Promise<WorkspaceUserSettings> {
    return put(`/workspaces/${workspaceId}/settings`, updates);
  },

  // ===========================================================================
  // MEMBER MANAGEMENT (v4: GET, POST /workspaces/{id}/members)
  // ===========================================================================

  /**
   * List members.
   * v4: GET /workspaces/{id}/members → Member[]
   */
  async listMembers(workspaceId: string): Promise<MemberListResponse> {
    const raw = await get<unknown>(`/workspaces/${workspaceId}/members`);

    let rawItems: Record<string, unknown>[];
    if (Array.isArray(raw)) {
      rawItems = raw;
    } else {
      const obj = raw as Record<string, unknown>;
      rawItems = (obj.members ?? obj.items ?? []) as Record<string, unknown>[];
    }

    const members: MemberResponse[] = rawItems.map((m) => ({
      user_id: (m.user_id ?? '') as string,
      email: (m.email ?? '') as string,
      name: (m.username ?? m.name ?? (m.email as string)?.split('@')[0] ?? '') as string,
      role: (m.role ?? 'viewer') as MemberRole,
      status: 'active' as MemberStatus,
      joined_at: (m.joined_at ?? new Date().toISOString()) as string,
      is_active: true,
    }));

    return { members, total: members.length };
  },

  /**
   * Add member.
   * v4: POST /workspaces/{id}/members  body: { email, role }
   */
  async addMember(workspaceId: string, data: AddMemberRequest): Promise<MemberResponse> {
    const raw = await post<Record<string, unknown>>(`/workspaces/${workspaceId}/members`, {
      email: data.email,
      role: data.role,
    });
    return {
      user_id: (raw.user_id ?? '') as string,
      email: data.email,
      name: data.email.split('@')[0],
      role: (raw.role ?? data.role) as MemberRole,
      status: 'active' as MemberStatus,
      joined_at: new Date().toISOString(),
      is_active: true,
    };
  },

  /**
   * Alias for addMember
   */
  async invite(
    workspaceId: string,
    email: string,
    role: MemberRole = 'viewer'
  ): Promise<MemberResponse> {
    return this.addMember(workspaceId, { email, role });
  },

  /**
   * Alias for listMembers
   */
  async getMembers(workspaceId: string): Promise<MemberListResponse> {
    return this.listMembers(workspaceId);
  },

  // ===========================================================================
  // STUBBED ENDPOINTS (not available in v4)
  // ===========================================================================

  async update(_workspaceId: string, _updates: WorkspaceUpdate): Promise<WorkspaceResponse> {
    return v4Stub('update');
  },

  async delete(_workspaceId: string): Promise<void> {
    return v4Stub('delete');
  },

  async archive(_workspaceId: string): Promise<void> {
    return v4Stub('archive');
  },

  async leave(_workspaceId: string): Promise<void> {
    return v4Stub('leave');
  },

  async transfer(_workspaceId: string, _data: TransferOwnershipRequest): Promise<void> {
    return v4Stub('transfer');
  },

  async transferOwnership(_workspaceId: string, _data: TransferOwnershipRequest): Promise<void> {
    return v4Stub('transferOwnership');
  },

  async duplicate(_workspaceId: string, _data: DuplicateWorkspaceRequest): Promise<WorkspaceResponse> {
    return v4Stub('duplicate');
  },

  async updateMemberRole(_workspaceId: string, _userId: string, _data: UpdateMemberRequest): Promise<MemberResponse> {
    return v4Stub('updateMemberRole');
  },

  async removeMember(_workspaceId: string, _userId: string): Promise<void> {
    return v4Stub('removeMember');
  },

  async listInvites(_workspaceId: string): Promise<{ invites: WorkspaceInvite[] }> {
    console.warn('[v4] listInvites not available');
    return { invites: [] };
  },

  async cancelInvite(_workspaceId: string, _inviteId: string): Promise<void> {
    return v4Stub('cancelInvite');
  },

  async resendInvite(_workspaceId: string, _inviteId: string): Promise<void> {
    return v4Stub('resendInvite');
  },

  async acceptInvite(_token: string): Promise<{ workspace: WorkspaceResponse; message: string }> {
    return v4Stub('acceptInvite');
  },

  async listTemplates(): Promise<{ templates: WorkspaceTemplate[]; total: number }> {
    console.warn('[v4] Workspace templates not available');
    return { templates: [], total: 0 };
  },

  async listTemplateCategories(): Promise<{ categories: WorkspaceTemplateCategory[] }> {
    return v4Stub('listTemplateCategories');
  },

  async getTemplate(_templateId: string): Promise<WorkspaceTemplate> {
    return v4Stub('getTemplate');
  },

  async createFromTemplate(_templateId: string, _name: string): Promise<WorkspaceResponse> {
    return v4Stub('createFromTemplate');
  },

  async getPreferences(_workspaceId: string): Promise<PersonalPreferences> {
    return v4Stub('getPreferences');
  },

  async updatePreferences(_workspaceId: string, _updates: Partial<PersonalPreferences>): Promise<PersonalPreferences> {
    return v4Stub('updatePreferences');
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
