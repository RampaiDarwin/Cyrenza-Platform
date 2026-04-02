/**
 * Cyrenza Auth API
 * 
 * Authentication endpoints: login, register, refresh, logout.
 */

import { post, get } from './client';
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
// PROFILE UPDATE TYPE (PUT /v1/auth/profile)
// =============================================================================

export interface ProfileUpdate {
  first_name?: string;
  last_name?: string;
  avatar_url?: string;
  timezone?: string;
  preferences?: {
    auto_save_memory?: boolean;
  };
}

export const authApi = {
  /**
   * Login with email and password
   */
  async login(request: LoginRequest): Promise<LoginResponse> {
    const response = await post<LoginResponse>('/auth/login', request, {
      skipAuth: true,
    });

    // Store tokens
    setAccessToken(response.access_token);
    if (response.refresh_token) {
      localStorage.setItem('refresh_token', response.refresh_token);
    }

    // Set context from user
    if (response.user?.tenant_id) {
      setTenantId(response.user.tenant_id);
    }
    const wsId = (response.user as unknown as Record<string, unknown>)?.workspace_id as string
      || response.user?.workspaces?.[0];
    if (wsId) {
      setWorkspaceId(wsId);
    }

    return response;
  },

  /**
   * Register new user
   */
  async register(request: RegisterRequest): Promise<RegisterResponse> {
    return post<RegisterResponse>('/auth/register', request, {
      skipAuth: true,
    });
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
   * Backend returns a flat object (not wrapped in { user: ... }):
   *   { user_id, email, tenant_id, workspace_id, roles, first_name, last_name, avatar_url, preferences }
   * We map it to the frontend User shape.
   */
  async me(): Promise<User> {
    const raw = await get<Record<string, unknown>>('/auth/me');

    // Support both flat backend shape and wrapped { user: ... } shape.
    const data = (raw.user as Record<string, unknown>) ?? raw;

    const roles = (data.roles as string[]) ?? [];
    const role = (roles[0] ?? 'member') as User['role'];

    const firstName = (data.first_name as string) ?? '';
    const lastName = (data.last_name as string) ?? '';
    const nameFromParts = [firstName, lastName].filter(Boolean).join(' ');
    const fullName = (data.full_name as string) ?? (nameFromParts || ((data.email as string) ?? ''));

    // Backend returns workspace_id (single); fall back to a one-element array.
    const workspaces: string[] = (data.workspaces as string[])
      ?? (data.workspace_id ? [data.workspace_id as string] : []);

    return {
      id: (data.user_id as string) ?? (data.id as string) ?? '',
      email: (data.email as string) ?? '',
      first_name: firstName,
      last_name: lastName,
      full_name: fullName,
      avatar_url: (data.avatar_url as string) ?? undefined,
      role,
      tenant_id: (data.tenant_id as string) ?? '',
      workspaces,
      created_at: (data.created_at as string) ?? new Date().toISOString(),
      updated_at: (data.updated_at as string) ?? new Date().toISOString(),
    };
  },

  /**
   * Logout current session
   */
  async logout(): Promise<void> {
    try {
      await post('/auth/logout', {});
    } finally {
      clearTokens();
      setTenantId(null);
      setWorkspaceId(null);
    }
  },

  /**
   * Request password reset
   */
  async forgotPassword(email: string): Promise<{ success: boolean; message: string }> {
    return post('/auth/forgot-password', { email }, {
      skipAuth: true,
    });
  },

  /**
   * Reset password with token
   * Backend: POST /v1/auth/reset-password
   * Body: { token: string (required), new_password: string (required) }
   */
  async resetPassword(token: string, newPassword: string): Promise<{ success: boolean; message: string }> {
    return post('/auth/reset-password', { token, new_password: newPassword }, {
      skipAuth: true,
    });
  },

  /**
   * Verify email with token
   */
  async verifyEmail(token: string): Promise<{ success: boolean; message: string }> {
    return post('/auth/verify-email', { token }, {
      skipAuth: true,
    });
  },

  /**
   * Resend verification email
   * Backend: POST /v1/auth/resend-verification
   * Body: { email: string (required) }
   */
  async resendVerification(email: string): Promise<{ success: boolean; message: string }> {
    return post('/auth/resend-verification', { email }, {
      skipAuth: true,
    });
  },

  /**
   * Update current user profile
   * POST /v1/auth/profile
   */
  async updateProfile(updates: ProfileUpdate): Promise<Record<string, unknown>> {
    return post<Record<string, unknown>>('/auth/profile', updates);
  },

  /**
   * Change password
   * POST /v1/auth/change-password
   */
  async changePassword(currentPassword: string, newPassword: string): Promise<{ success: boolean; message: string }> {
    return post('/auth/change-password', {
      current_password: currentPassword,
      new_password: newPassword,
    });
  },
};
