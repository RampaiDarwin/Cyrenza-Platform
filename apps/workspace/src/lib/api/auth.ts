/**
 * Cyrenza Auth API (v4)
 *
 * Authenticated Cyrenza identity profile.
 * Login, logout, recovery and MFA are owned by Auth0.
 */

import { get, put } from './client';
import type { User } from './types';

// =============================================================================
// PROFILE UPDATE TYPE (PUT /v1/users/me)
// =============================================================================

export interface ProfileUpdate {
  username?: string;
  profile?: {
    first_name?: string;
    last_name?: string;
    display_name?: string;
    avatar_url?: string;
    timezone?: string;
  };
  preferences?: Record<string, unknown>;
}

export const authApi = {
  /**
   * Get current authenticated user.
   * v4: GET /v1/users/me
   * Returns: { user_id, email, username, role, profile: { first_name, last_name }, preferences }
   */
  async me(): Promise<User> {
    const raw = await get<Record<string, unknown>>('/users/me');

    // v4 shape: profile is a nested JSONB dict
    const profile = (raw.profile as Record<string, unknown>) ?? {};
    const firstName = (profile.first_name as string) ?? (raw.first_name as string) ?? '';
    const lastName = (profile.last_name as string) ?? (raw.last_name as string) ?? '';
    const nameFromParts = [firstName, lastName].filter(Boolean).join(' ');
    const fullName = (raw.full_name as string) ??
      (profile.display_name as string) ??
      (nameFromParts || (raw.username as string) || ((raw.email as string) ?? ''));

    // v4: single role string, not array
    const role = (raw.role as string) ?? 'member';

    return {
      id: (raw.user_id as string) ?? (raw.id as string) ?? '',
      email: (raw.email as string) ?? '',
      first_name: firstName,
      last_name: lastName,
      full_name: fullName,
      avatar_url: (profile.avatar_url as string) ?? (raw.avatar_url as string) ?? undefined,
      role: role as User['role'],
      tenant_id: (raw.tenant_id as string) ?? '',
      workspaces: (raw.workspaces as string[]) ?? [],
      created_at: (raw.created_at as string) ?? new Date().toISOString(),
      updated_at: (raw.updated_at as string) ?? new Date().toISOString(),
    };
  },

  /**
   * Update current user profile.
   * v4: PUT /v1/users/me
   */
  async updateProfile(updates: ProfileUpdate): Promise<Record<string, unknown>> {
    return put<Record<string, unknown>>('/users/me', updates);
  },

};
