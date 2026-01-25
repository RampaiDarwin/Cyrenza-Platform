/**
 * Cyrenza Workspaces API
 * 
 * Workspace/team management endpoints.
 */

import { get, post, put, del } from './client';
import { setWorkspaceId } from './interceptors';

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
  role: 'admin' | 'member' | 'viewer';
  status: 'pending' | 'accepted' | 'expired';
  expires_at: string;
  created_at: string;
}

export const workspacesApi = {
  /**
   * List workspaces for current user
   */
  async list(): Promise<{ workspaces: Workspace[] }> {
    return get('/workspaces');
  },

  /**
   * Get workspace by ID
   */
  async get(workspaceId: string): Promise<Workspace> {
    return get<Workspace>(`/workspaces/${workspaceId}`);
  },

  /**
   * Create workspace
   */
  async create(data: { name: string; slug?: string }): Promise<Workspace> {
    return post<Workspace>('/workspaces', data);
  },

  /**
   * Update workspace
   */
  async update(workspaceId: string, updates: { name?: string; settings?: Record<string, unknown> }): Promise<Workspace> {
    return put<Workspace>(`/workspaces/${workspaceId}`, updates);
  },

  /**
   * Delete workspace
   */
  async delete(workspaceId: string): Promise<void> {
    return del(`/workspaces/${workspaceId}`);
  },

  /**
   * Switch to workspace (sets context header)
   */
  async switchTo(workspaceId: string): Promise<Workspace> {
    const workspace = await this.get(workspaceId);
    setWorkspaceId(workspaceId);
    return workspace;
  },

  // =========================================================================
  // MEMBERS
  // =========================================================================

  /**
   * List workspace members
   */
  async listMembers(workspaceId: string): Promise<{ members: WorkspaceMember[] }> {
    return get(`/workspaces/${workspaceId}/members`);
  },

  /**
   * Update member role
   */
  async updateMemberRole(
    workspaceId: string,
    memberId: string,
    role: WorkspaceMember['role']
  ): Promise<WorkspaceMember> {
    return put<WorkspaceMember>(`/workspaces/${workspaceId}/members/${memberId}`, { role });
  },

  /**
   * Remove member from workspace
   */
  async removeMember(workspaceId: string, memberId: string): Promise<void> {
    return del(`/workspaces/${workspaceId}/members/${memberId}`);
  },

  // =========================================================================
  // INVITES
  // =========================================================================

  /**
   * Invite user to workspace
   */
  async invite(
    workspaceId: string,
    email: string,
    role: 'admin' | 'member' | 'viewer' = 'member'
  ): Promise<WorkspaceInvite> {
    return post<WorkspaceInvite>(`/workspaces/${workspaceId}/invites`, { email, role });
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
   * Accept invite (for invited user)
   */
  async acceptInvite(token: string): Promise<{ workspace: Workspace; message: string }> {
    return post('/workspaces/accept-invite', { token });
  },
};
