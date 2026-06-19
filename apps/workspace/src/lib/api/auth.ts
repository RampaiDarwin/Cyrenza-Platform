/**
 * Cyrenza Auth API (v4)
 *
 * Authentication endpoints: login, signup, refresh.
 * User profile moved to /v1/users/me (see users.ts).
 */

import { post, get, put } from './client';
import { setAccessToken, clearTokens, setTenantId, setWorkspaceId } from './interceptors';
import type {
  LoginRequest,
  LoginResponse,
  RegisterRequest,
  RegisterResponse,
  RefreshRequest,
  RefreshResponse,
  User,
} from './types';

// =============================================================================
// PROFILE UPDATE TYPE (PUT /v1/users/me)
// =============================================================================

export interface ProfileUpdate {
  username?: string;
  profile?: {
    first_name?: string;
    last_name?: string;
    avatar_url?: string;
    timezone?: string;
  };
  preferences?: Record<string, unknown>;
}

// =============================================================================
// V4 STUB HELPER
// =============================================================================

function v4Stub(name: string): never {
  console.warn(`[v4] ${name} is not available in Cyrenza v4`);
  throw new Error(`[v4] ${name} endpoint removed`);
}

export const authApi = {
  /**
   * Login with email and password.
   * v4 returns flat { access_token, refresh_token, user_id, tenant_id }.
   */
  async login(request: LoginRequest): Promise<LoginResponse> {
    const response = await post<LoginResponse>('/auth/login', request, {
      skipAuth: true,
    });

    // Store tokens
    setAccessToken(response.access_token);
    // Refresh token intentionally NOT persisted client-side (localStorage is an
    // XSS-exfiltration surface). These direct-client paths are unused; the live
    // flows use the httpOnly refresh cookie set by /api/auth/*. If revived,
    // route through a server handler so the token lands in the cookie, not JS.

    // v4: tenant_id is top-level (not nested in user)
    const tenantId = response.tenant_id ?? (response.user as unknown as Record<string, unknown>)?.tenant_id as string;
    if (tenantId) {
      setTenantId(tenantId);
    }

    // Workspace must be fetched separately in v4 — no workspace in login response
    return response;
  },

  /**
   * Register new user.
   * v4: POST /auth/signup — returns tokens (same shape as login).
   */
  async register(request: RegisterRequest): Promise<RegisterResponse> {
    const body: Record<string, unknown> = {
      email: request.email,
      password: request.password,
      first_name: request.first_name,
      last_name: request.last_name,
      tenant_name: request.tenant_name || request.company,
    };
    if (request.industries?.length) {
      body.industries = request.industries;
    }

    const response = await post<RegisterResponse>('/auth/signup', body, {
      skipAuth: true,
    });

    // v4 signup returns tokens — store them
    setAccessToken(response.access_token);
    // Refresh token intentionally NOT persisted client-side (localStorage is an
    // XSS-exfiltration surface). These direct-client paths are unused; the live
    // flows use the httpOnly refresh cookie set by /api/auth/*. If revived,
    // route through a server handler so the token lands in the cookie, not JS.
    if (response.tenant_id) {
      setTenantId(response.tenant_id);
    }

    return response;
  },

  /**
   * Refresh access token
   */
  async refresh(request: RefreshRequest): Promise<RefreshResponse> {
    return post<RefreshResponse>('/auth/refresh', request, {
      skipAuth: true,
    });
  },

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
    const fullName = (raw.full_name as string) ?? (raw.username as string) ?? (nameFromParts || ((raw.email as string) ?? ''));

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

  /**
   * Logout current session.
   * v4: No dedicated logout endpoint — just clear tokens client-side.
   */
  async logout(): Promise<void> {
    clearTokens();
    setTenantId(null);
    setWorkspaceId(null);
  },

  /**
   * Accept an invitation and create account.
   * POST /auth/accept-invite (public endpoint)
   */
  async acceptInvite(request: {
    token: string;
    password: string;
    first_name?: string;
    last_name?: string;
  }): Promise<LoginResponse> {
    const response = await post<LoginResponse>('/auth/accept-invite', request, {
      skipAuth: true,
    });

    // Same token handling as login
    setAccessToken(response.access_token);
    // Refresh token intentionally NOT persisted client-side (localStorage is an
    // XSS-exfiltration surface). These direct-client paths are unused; the live
    // flows use the httpOnly refresh cookie set by /api/auth/*. If revived,
    // route through a server handler so the token lands in the cookie, not JS.
    if (response.tenant_id) {
      setTenantId(response.tenant_id);
    }

    return response;
  },

  // =========================================================================
  // STUBBED ENDPOINTS (not available in v4)
  // =========================================================================

  async forgotPassword(_email: string): Promise<{ success: boolean; message: string }> {
    return v4Stub('forgotPassword');
  },

  async resetPassword(_token: string, _newPassword: string): Promise<{ success: boolean; message: string }> {
    return v4Stub('resetPassword');
  },

  async verifyEmail(_token: string): Promise<{ success: boolean; message: string }> {
    return v4Stub('verifyEmail');
  },

  async resendVerification(_email: string): Promise<{ success: boolean; message: string }> {
    return v4Stub('resendVerification');
  },

  /**
   * Change password.
   * POST /users/me/change-password
   */
  async changePassword(currentPassword: string, newPassword: string): Promise<{ success: boolean; message: string }> {
    return post<{ success: boolean; message: string }>('/users/me/change-password', {
      current_password: currentPassword,
      new_password: newPassword,
    });
  },

  /**
   * Delete (deactivate) account.
   * POST /users/me/delete-account
   */
  async deleteAccount(password: string): Promise<{ success: boolean; message: string }> {
    const result = await post<{ success: boolean; message: string }>('/users/me/delete-account', {
      password,
    });
    // Clear local state after account deletion
    clearTokens();
    setTenantId(null);
    setWorkspaceId(null);
    return result;
  },
};
