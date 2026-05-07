/**
 * Cyrenza Users API (v4)
 *
 * User profile endpoints.
 *   GET  /v1/users/me  → current user profile
 *   PUT  /v1/users/me  → update profile
 */

import { apiClient, get, post, put } from './client';
import type { User } from './types';

// =============================================================================
// TYPES
// =============================================================================

export interface UserProfileUpdate {
  username?: string;
  profile?: {
    first_name?: string;
    last_name?: string;
    avatar_url?: string;
    timezone?: string;
  };
  preferences?: Record<string, unknown>;
}

export interface UserProfileResponse {
  user_id: string;
  tenant_id: string;
  email: string;
  username?: string;
  status: string;
  role: string;
  profile: {
    first_name?: string;
    last_name?: string;
    avatar_url?: string;
    timezone?: string;
  };
  preferences: Record<string, unknown>;
  email_verified: boolean;
  created_at: string;
}

// =============================================================================
// GDPR TYPES
// =============================================================================

export type DeletionStatus = 'active' | 'deletion_pending';

export interface DeletionStatusResponse {
  status: DeletionStatus;
  /** ISO timestamp — when the account will be permanently purged */
  purge_date?: string;
  /** Optional human-readable message */
  message?: string;
}

export interface RequestDeletionResponse {
  status: 'deletion_pending';
  purge_date: string;
  message: string;
}

// =============================================================================
// API
// =============================================================================

export const usersApi = {
  /**
   * Get current user profile.
   * GET /v1/users/me
   */
  async getMe(): Promise<UserProfileResponse> {
    return get<UserProfileResponse>('/users/me');
  },

  /**
   * Update current user profile.
   * PUT /v1/users/me
   */
  async updateMe(updates: UserProfileUpdate): Promise<UserProfileResponse> {
    return put<UserProfileResponse>('/users/me', updates);
  },

  // =========================================================================
  // GDPR — RIGHT TO DELETE & DATA PORTABILITY
  // =========================================================================

  /**
   * Request account deletion (GDPR right to erasure).
   * POST /v1/users/me/request-deletion
   *
   * The account is scheduled for permanent deletion ~30 days out. Users can
   * cancel during that window via `cancelDeletion()`.
   */
  async requestDeletion(): Promise<RequestDeletionResponse> {
    return post<RequestDeletionResponse>('/users/me/request-deletion');
  },

  /**
   * Cancel a pending deletion request.
   * POST /v1/users/me/cancel-deletion
   */
  async cancelDeletion(): Promise<{ status: 'active'; message: string }> {
    return post<{ status: 'active'; message: string }>('/users/me/cancel-deletion');
  },

  /**
   * Get the current account deletion status.
   * GET /v1/users/me/deletion-status
   */
  async getDeletionStatus(): Promise<DeletionStatusResponse> {
    return get<DeletionStatusResponse>('/users/me/deletion-status');
  },

  /**
   * Export all user data (GDPR right to data portability).
   * POST /v1/users/me/export-data → ZIP blob
   *
   * The helper `download()` is hardcoded to GET, so call the axios instance
   * directly with `responseType: 'blob'` to stream the ZIP back.
   */
  async exportData(): Promise<Blob> {
    const response = await apiClient.post<Blob>(
      '/users/me/export-data',
      undefined,
      { responseType: 'blob' },
    );
    return response.data;
  },

  /**
   * Map v4 user profile response to the frontend User shape.
   */
  mapToUser(raw: UserProfileResponse): User {
    const firstName = raw.profile?.first_name ?? '';
    const lastName = raw.profile?.last_name ?? '';
    const nameFromParts = [firstName, lastName].filter(Boolean).join(' ');
    const fullName = raw.username ?? (nameFromParts || raw.email?.split('@')[0] || '');

    return {
      id: raw.user_id,
      email: raw.email,
      first_name: firstName,
      last_name: lastName,
      full_name: fullName,
      avatar_url: raw.profile?.avatar_url ?? undefined,
      role: (raw.role ?? 'member') as User['role'],
      tenant_id: raw.tenant_id,
      workspaces: [],
      created_at: raw.created_at ?? new Date().toISOString(),
      updated_at: raw.created_at ?? new Date().toISOString(),
    };
  },
};
