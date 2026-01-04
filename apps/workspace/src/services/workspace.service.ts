/**
 * Workspace Service
 * 
 * Handles workspace management
 * Implements the Cyrenza API contract for workspace endpoints
 */

import { apiClient } from './api-client';

// ============================================================================
// Types - API Contract
// ============================================================================

interface WorkspaceAPI {
  workspace_id: string;
  name: string;
  description?: string;
  created_at: string;
  updated_at: string;
  member_count: number;
}

interface WorkspaceMemberAPI {
  user_id: string;
  email: string;
  name: string;
  role: 'admin' | 'member' | 'viewer';
  joined_at: string;
}

interface WorkspacesResponse {
  workspaces: WorkspaceAPI[];
}

interface MembersResponse {
  members: WorkspaceMemberAPI[];
}

// ============================================================================
// Frontend Types (camelCase)
// ============================================================================

export interface Workspace {
  id: string;
  name: string;
  description?: string;
  createdAt: string;
  updatedAt: string;
  memberCount: number;
}

export interface WorkspaceMember {
  userId: string;
  email: string;
  name: string;
  role: 'admin' | 'member' | 'viewer';
  joinedAt: string;
}

// ============================================================================
// Mappers
// ============================================================================

const mapWorkspaceFromAPI = (ws: WorkspaceAPI): Workspace => ({
  id: ws.workspace_id,
  name: ws.name,
  description: ws.description,
  createdAt: ws.created_at,
  updatedAt: ws.updated_at,
  memberCount: ws.member_count
});

const mapMemberFromAPI = (member: WorkspaceMemberAPI): WorkspaceMember => ({
  userId: member.user_id,
  email: member.email,
  name: member.name,
  role: member.role,
  joinedAt: member.joined_at
});

// ============================================================================
// Service
// ============================================================================

export const workspaceService = {
  /**
   * List all workspaces
   * GET /workspaces
   */
  async listWorkspaces(): Promise<Workspace[]> {
    const response = await apiClient.get<WorkspacesResponse>('/workspaces');
    return response.workspaces.map(mapWorkspaceFromAPI);
  },

  /**
   * Create a new workspace
   * POST /workspaces
   */
  async createWorkspace(data: {
    name: string;
    description?: string;
  }): Promise<Workspace> {
    const response = await apiClient.post<WorkspaceAPI>('/workspaces', data);
    return mapWorkspaceFromAPI(response);
  },

  /**
   * Get workspace details
   * GET /workspaces/{workspace_id}
   */
  async getWorkspace(workspaceId: string): Promise<Workspace> {
    const response = await apiClient.get<WorkspaceAPI>(`/workspaces/${workspaceId}`);
    return mapWorkspaceFromAPI(response);
  },

  /**
   * Update a workspace
   * PUT /workspaces/{workspace_id}
   */
  async updateWorkspace(workspaceId: string, updates: {
    name?: string;
    description?: string;
  }): Promise<Workspace> {
    const response = await apiClient.put<WorkspaceAPI>(`/workspaces/${workspaceId}`, updates);
    return mapWorkspaceFromAPI(response);
  },

  /**
   * Delete a workspace
   * DELETE /workspaces/{workspace_id}
   */
  async deleteWorkspace(workspaceId: string): Promise<void> {
    return apiClient.delete(`/workspaces/${workspaceId}`);
  },

  /**
   * List workspace members
   * GET /workspaces/{workspace_id}/members
   */
  async listMembers(workspaceId: string): Promise<WorkspaceMember[]> {
    const response = await apiClient.get<MembersResponse>(`/workspaces/${workspaceId}/members`);
    return response.members.map(mapMemberFromAPI);
  },

  /**
   * Invite a member to workspace
   * POST /workspaces/{workspace_id}/members
   */
  async inviteMember(workspaceId: string, data: {
    email: string;
    role: 'admin' | 'member' | 'viewer';
  }): Promise<WorkspaceMember> {
    const response = await apiClient.post<WorkspaceMemberAPI>(
      `/workspaces/${workspaceId}/members`,
      data
    );
    return mapMemberFromAPI(response);
  },

  /**
   * Remove a member from workspace
   * DELETE /workspaces/{workspace_id}/members/{user_id}
   */
  async removeMember(workspaceId: string, userId: string): Promise<void> {
    return apiClient.delete(`/workspaces/${workspaceId}/members/${userId}`);
  },

  /**
   * Update a member's role
   * PUT /workspaces/{workspace_id}/members/{user_id}
   */
  async updateMemberRole(workspaceId: string, userId: string, role: 'admin' | 'member' | 'viewer'): Promise<WorkspaceMember> {
    const response = await apiClient.put<WorkspaceMemberAPI>(
      `/workspaces/${workspaceId}/members/${userId}`,
      { role }
    );
    return mapMemberFromAPI(response);
  },

  /**
   * Set the current workspace context
   * Updates localStorage for API client headers
   */
  setCurrentWorkspace(workspaceId: string): void {
    localStorage.setItem('currentWorkspaceId', workspaceId);
  },

  /**
   * Get the current workspace ID
   */
  getCurrentWorkspaceId(): string | null {
    return localStorage.getItem('currentWorkspaceId');
  },

  /**
   * Clear the current workspace context
   */
  clearCurrentWorkspace(): void {
    localStorage.removeItem('currentWorkspaceId');
  }
};
