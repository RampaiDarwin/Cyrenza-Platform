/**
 * Workspace Service
 * Unified service layer for all workspace operations
 * 
 * @version 2.0.0
 */

import { callService } from './unified-service';
import type { Workspace, WorkspaceMember, ActivityItem } from '../types/api.types';

export const workspaceService = {
  /**
   * List all workspaces
   */
  list: async () => {
    return callService<undefined, Workspace[]>('workspace', 'list');
  },

  /**
   * Get workspace by ID
   */
  get: async (id: string) => {
    return callService<{ id: string }, Workspace>('workspace', 'get', { id });
  },

  /**
   * Create new workspace
   */
  create: async (data: { name: string; description?: string }) => {
    return callService<typeof data, Workspace>('workspace', 'create', data);
  },

  /**
   * Update workspace
   */
  update: async (id: string, data: { name?: string; description?: string }) => {
    return callService<any, Workspace>('workspace', 'update', { id, ...data });
  },

  /**
   * Delete workspace
   */
  delete: async (id: string) => {
    return callService<{ id: string }, void>('workspace', 'delete', { id });
  },

  /**
   * Get workspace members
   */
  getMembers: async (workspace_id: string) => {
    return callService<{ workspace_id: string }, WorkspaceMember[]>(
      'workspace',
      'get_members',
      { workspace_id }
    );
  },

  /**
   * Add member to workspace
   */
  addMember: async (workspace_id: string, user_id: string, role: string) => {
    return callService<any, WorkspaceMember>(
      'workspace',
      'add_member',
      { workspace_id, user_id, role }
    );
  },

  /**
   * Remove member from workspace
   */
  removeMember: async (workspace_id: string, user_id: string) => {
    return callService<any, void>(
      'workspace',
      'remove_member',
      { workspace_id, user_id }
    );
  },

  /**
   * Update member role
   */
  updateMemberRole: async (workspace_id: string, user_id: string, role: string) => {
    return callService<any, WorkspaceMember>(
      'workspace',
      'update_member_role',
      { workspace_id, user_id, role }
    );
  },

  /**
   * Get workspace activity
   */
  getActivity: async (workspace_id: string, limit?: number) => {
    return callService<any, ActivityItem[]>(
      'workspace',
      'get_activity',
      { workspace_id, limit: limit || 20 }
    );
  },

  /**
   * Get workspace statistics
   */
  getStats: async (workspace_id: string) => {
    return callService<{ workspace_id: string }, any>(
      'workspace',
      'get_stats',
      { workspace_id }
    );
  },

  /**
   * Archive workspace
   */
  archive: async (id: string) => {
    return callService<{ id: string }, Workspace>('workspace', 'archive', { id });
  },

  /**
   * Restore archived workspace
   */
  restore: async (id: string) => {
    return callService<{ id: string }, Workspace>('workspace', 'restore', { id });
  },

  /**
   * Duplicate workspace
   */
  duplicate: async (id: string, name?: string) => {
    return callService<any, Workspace>('workspace', 'duplicate', { id, name });
  },

  /**
   * Export workspace data
   */
  export: async (id: string, format?: string) => {
    return callService<any, any>('workspace', 'export', { id, format: format || 'json' });
  },

  /**
   * Save user workspace state (projects, pages, UI state, etc.)
   * This stores the user's complete workspace data on the backend
   */
  saveUserState: async (workspaceId: string, state: {
    projects?: any[];
    pages?: any[];
    settings?: any;
    uiState?: any;
  }) => {
    return callService<any, { success: boolean; message?: string }>(
      'workspace',
      'save_user_state',
      { workspace_id: workspaceId, ...state }
    );
  },

  /**
   * Load user workspace state from backend
   * Retrieves all user's workspace data including projects, pages, and settings
   */
  loadUserState: async (workspaceId: string) => {
    return callService<{ workspace_id: string }, {
      projects: any[];
      pages: any[];
      settings: any;
      uiState: any;
    }>(
      'workspace',
      'load_user_state',
      { workspace_id: workspaceId }
    );
  },
};

export default workspaceService;
