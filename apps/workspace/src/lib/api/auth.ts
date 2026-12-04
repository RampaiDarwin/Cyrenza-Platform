/**
 * Cyrenza Auth API (v4)
 *
 * Authenticated Cyrenza identity profile.
 * Login, logout, recovery and MFA are owned by Auth0.
 */

import { get, put } from './client';
import type { User } from './types';
import type { ApiSchema } from './contract';

// =============================================================================
// PROFILE UPDATE TYPE (PUT /v1/users/me)
// =============================================================================

export type ProfileUpdate = ApiSchema<'UserProfileUpdate'>;
export type UserProfileResponse = ApiSchema<'UserProfileResponse'>;

export const authApi = {
  /**
   * Get current authenticated user.
   * v4: GET /v1/users/me
   * Returns: { user_id, email, username, role, profile: { first_name, last_name }, preferences }
   */
  async me(): Promise<UserProfileResponse> {
    return get<UserProfileResponse>('/users/me');
  },

  mapToUser(raw: UserProfileResponse): User {
    const profile = raw.profile;
    const firstName = typeof profile.first_name === 'string' ? profile.first_name : '';
    const lastName = typeof profile.last_name === 'string' ? profile.last_name : '';
    const displayName = typeof profile.display_name === 'string' ? profile.display_name : '';
    const avatarUrl = typeof profile.avatar_url === 'string' ? profile.avatar_url : undefined;
    const nameFromParts = [firstName, lastName].filter(Boolean).join(' ');

    const role: User['role'] = ['admin', 'owner', 'super_admin'].includes(raw.role)
      ? 'admin'
      : 'member';

    return {
      id: raw.user_id,
      email: raw.email,
      first_name: firstName,
      last_name: lastName,
      full_name: displayName || nameFromParts || raw.username || raw.email,
      avatar_url: avatarUrl,
      role,
      tenant_id: raw.tenant_id,
      workspaces: [],
      created_at: raw.created_at,
      updated_at: raw.updated_at,
    };
  },

  /**
   * Update current user profile.
   * v4: PUT /v1/users/me
   */
  async updateProfile(updates: ProfileUpdate): Promise<UserProfileResponse> {
    return put<UserProfileResponse>('/users/me', updates);
  },

};
