/**
 * Cyrenza Workspaces API
 * 
 * User API (/v1/workspaces) - For regular users managing their own workspaces.
 */

import { get, post } from './client';
import { setWorkspaceId } from './interceptors';
import type { ApiSchema } from './contract';

// =============================================================================
// WORKSPACE TYPES (User API)
// =============================================================================

export interface WorkspaceSettings {
  default_model?: string;
  allowed_models?: string[];
  features_enabled?: string[];
  retention_days?: number;
  max_storage_bytes?: number;
}

export type WorkspaceResponse = ApiSchema<'WorkspaceResponse'>;

export interface WorkspaceListResponse {
  workspaces: WorkspaceResponse[];
  total: number;
  personal_count: number;
  shared_count: number;
}

export type WorkspaceCreate = ApiSchema<'WorkspaceCreate'>;

// =============================================================================
// MEMBER TYPES
// =============================================================================

export type MemberRole = 'owner' | 'admin' | 'editor' | 'viewer';
export type MemberStatus = 'active' | 'invited';

export type MemberResponse = ApiSchema<'WorkspaceMemberResponse'>;

export interface MemberListResponse {
  members: MemberResponse[];
  total: number;
}

export interface AddMemberRequest {
  email: string;
  role: Exclude<MemberRole, 'owner'>;
}

export const workspacesApi = {
  // ===========================================================================
  // WORKSPACE CRUD (v4: GET, POST /workspaces, GET /workspaces/{id})
  // ===========================================================================

  /**
   * List workspaces user can access.
   * v4: GET /workspaces → Workspace[] (flat array or wrapped).
   */
  async list(options?: { shared?: boolean }): Promise<WorkspaceListResponse> {
    const response = await get<WorkspaceResponse[]>('/workspaces');
    const workspaces = options?.shared === undefined
      ? response
      : response.filter((workspace) => workspace.shared === options.shared);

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
  // MEMBER MANAGEMENT (v4: GET, POST /workspaces/{id}/members)
  // ===========================================================================

  /**
   * List members.
   * v4: GET /workspaces/{id}/members → Member[]
   */
  async listMembers(workspaceId: string): Promise<MemberListResponse> {
    const members = await get<MemberResponse[]>(`/workspaces/${workspaceId}/members`);
    return { members, total: members.length };
  },

  /**
   * Add member.
   * v4: POST /workspaces/{id}/members  body: { email, role }
   */
  async addMember(workspaceId: string, data: AddMemberRequest): Promise<MemberResponse> {
    return post<MemberResponse>(`/workspaces/${workspaceId}/members`, {
      email: data.email,
      role: data.role,
    });
  },

  /**
   * Alias for addMember
   */
  async invite(
    workspaceId: string,
    email: string,
    role: Exclude<MemberRole, 'owner'> = 'viewer'
  ): Promise<MemberResponse> {
    return this.addMember(workspaceId, { email, role });
  },

  /**
   * Alias for listMembers
   */
  async getMembers(workspaceId: string): Promise<MemberListResponse> {
    return this.listMembers(workspaceId);
  },

};
