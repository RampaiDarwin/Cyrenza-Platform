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
   * NOTE: Backend does NOT have /auth/reset-password.
   * Password reset is handled entirely through Auth0 Universal Login.
   * This method is kept for legacy compatibility but will always fail.
   * @deprecated Use Auth0 password reset flow instead
   */
  async resetPassword(_token: string, _password: string): Promise<{ success: boolean; message: string }> {
    return { success: false, message: 'Password reset is handled through Auth0. Use the forgot password flow.' };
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
   * NOTE: Backend does NOT have /auth/resend-verification.
   * Email verification is handled through Auth0.
   * @deprecated Use Auth0 email verification flow instead
   */
  async resendVerification(_email: string): Promise<{ success: boolean; message: string }> {
    return { success: false, message: 'Email verification is handled through Auth0.' };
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
   * NOTE: Backend does NOT have /auth/change-password.
   * Password changes are handled through Auth0 Universal Login.
   * @deprecated Use Auth0 password change flow instead
   */
  async changePassword(_currentPassword: string, _newPassword: string): Promise<{ success: boolean; message: string }> {
    return { success: false, message: 'Password changes are handled through Auth0.' };
  },
};
