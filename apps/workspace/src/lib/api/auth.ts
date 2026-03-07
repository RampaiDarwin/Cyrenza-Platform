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
  UserResponse,
} from './types';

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
    if (response.user?.workspaces?.[0]) {
      setWorkspaceId(response.user.workspaces[0]);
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
   * Get current authenticated user
   */
  async me(): Promise<User> {
    const response = await get<UserResponse>('/auth/me');
    return response.user;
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
   */
  async updateProfile(updates: Partial<Pick<User, 'first_name' | 'last_name' | 'avatar_url'>>): Promise<User> {
    const response = await post<UserResponse>('/auth/profile', updates);
    return response.user;
  },

  /**
   * Change password
   * Backend: POST /v1/auth/change-password
   * Body: { current_password: string (required), new_password: string (required) }
   */
  async changePassword(currentPassword: string, newPassword: string): Promise<{ success: boolean; message: string }> {
    return post('/auth/change-password', {
      current_password: currentPassword,
      new_password: newPassword,
    });
  },
};
