/**
 * Cyrenza Users API (v4)
 *
 * User profile endpoints.
 *   GET  /v1/users/me  → current user profile
 *   PUT  /v1/users/me  → update profile
 */

import { apiClient, del, get, post, put } from './client';
import type { User } from './types';
import type { ApiSchema } from './contract';

// =============================================================================
// TYPES
// =============================================================================

export type UserProfileUpdate = ApiSchema<'UserProfileUpdate'>;
export type UserProfileResponse = ApiSchema<'UserProfileResponse'>;
export type ProfessionalPreferences = ApiSchema<'ProfessionalPreferences'>;
export type ProfessionalPreferencesResponse = ApiSchema<'ProfessionalPreferencesResponse'>;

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

  async getProfessionalPreferences(): Promise<ProfessionalPreferencesResponse> {
    return get<ProfessionalPreferencesResponse>('/users/me/professional-preferences');
  },

  async updateProfessionalPreferences(
    preferences: ProfessionalPreferences,
  ): Promise<ProfessionalPreferencesResponse> {
    return put<ProfessionalPreferencesResponse>(
      '/users/me/professional-preferences',
      preferences,
    );
  },

  async resetProfessionalPreferences(): Promise<ProfessionalPreferencesResponse> {
    return del<ProfessionalPreferencesResponse>('/users/me/professional-preferences');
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
    const firstName = typeof raw.profile.first_name === 'string' ? raw.profile.first_name : '';
    const lastName = typeof raw.profile.last_name === 'string' ? raw.profile.last_name : '';
    const nameFromParts = [firstName, lastName].filter(Boolean).join(' ');
    const fullName = raw.username ?? (nameFromParts || raw.email?.split('@')[0] || '');
    const avatarUrl = typeof raw.profile.avatar_url === 'string'
      ? raw.profile.avatar_url
      : undefined;
    const role: User['role'] = ['admin', 'owner', 'super_admin'].includes(raw.role)
      ? 'admin'
      : 'member';

    return {
      id: raw.user_id,
      email: raw.email,
      first_name: firstName,
      last_name: lastName,
      full_name: fullName,
      avatar_url: avatarUrl,
      role,
      tenant_id: raw.tenant_id,
      workspaces: [],
      created_at: raw.created_at,
      updated_at: raw.updated_at,
    };
  },
};
