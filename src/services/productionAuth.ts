/**
 * Production Authentication Service
 * 
 * This service handles authentication with the Cyrenza backend API.
 * It uses session-based authentication with HTTP-only cookies for security.
 * 
 * Backend API: https://api.cyrenza.com
 * 
 * Authentication Flow:
 * 1. OAuth (Google/Apple/Microsoft) - Redirect-based flow
 * 2. Email/Password - Traditional form-based authentication
 * 3. Session Management - HTTP-only cookies set by backend
 */

const API_BASE_URL = 'https://api.cyrenza.com/api/v1';

export interface User {
  id: number;
  email: string;
  full_name: string;
  profile_picture?: string;
  google_id?: string;
  apple_id?: string;
  microsoft_id?: string;
  created_at: string;
  updated_at: string;
}

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface RegisterData {
  email: string;
  password: string;
  full_name: string;
  company?: string;
}

export interface AuthResponse {
  user: User;
  message?: string;
}

class ProductionAuthService {
  /**
   * Get the current authenticated user
   * This checks if the session cookies are valid
   */
  async getCurrentUser(): Promise<User | null> {
    try {
      console.log('🔍 Fetching current user from:', `${API_BASE_URL}/users/me`);
      
      const response = await fetch(`${API_BASE_URL}/users/me`, {
        credentials: 'include', // Send cookies
        headers: {
          'Content-Type': 'application/json',
        },
      });

      console.log('📡 Response status:', response.status, response.statusText);

      if (response.ok) {
        const user = await response.json();
        console.log('✅ User fetched successfully:', user);
        return user;
      }

      console.warn('⚠️ Response not OK:', response.status);
      if (response.status === 401) {
        console.warn('⚠️ 401 Unauthorized - Session cookies not valid or not sent');
      }
      
      return null;
    } catch (error) {
      console.error('❌ Failed to get current user:', error);
      return null;
    }
  }

  /**
   * Login with email and password
   * Backend sets session cookies on successful login
   */
  async login(credentials: LoginCredentials): Promise<AuthResponse> {
    try {
      const response = await fetch(`${API_BASE_URL}/auth/login`, {
        method: 'POST',
        credentials: 'include', // Allow cookies to be set
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(credentials),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.detail || 'Login failed');
      }

      const data = await response.json();
      return data;
    } catch (error) {
      console.error('Login failed:', error);
      throw error;
    }
  }

  /**
   * Register a new user account
   */
  async register(data: RegisterData): Promise<AuthResponse> {
    try {
      const response = await fetch(`${API_BASE_URL}/auth/register`, {
        method: 'POST',
        credentials: 'include', // Allow cookies to be set
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.detail || 'Registration failed');
      }

      const result = await response.json();
      return result;
    } catch (error) {
      console.error('Registration failed:', error);
      throw error;
    }
  }

  /**
   * Logout - clears session cookies
   */
  async logout(): Promise<void> {
    try {
      await fetch(`${API_BASE_URL}/auth/logout`, {
        method: 'POST',
        credentials: 'include', // Send cookies to invalidate
        headers: {
          'Content-Type': 'application/json',
        },
      });
    } catch (error) {
      console.error('Logout failed:', error);
      // Don't throw - logout should always succeed from user perspective
    }
  }

  /**
   * Initiate Google OAuth flow
   * Gets OAuth URL from backend, then redirects to Google
   * 
   * Flow:
   * 1. Save current page for post-login redirect
   * 2. Fetch OAuth authorization URL from backend
   * 3. Redirect to Google OAuth consent screen
   * 4. User grants permission
   * 5. Google redirects to backend callback
   * 6. Backend sets session cookies and redirects to /auth/callback
   * 7. Frontend verifies session and redirects to saved page
   */
  async initiateGoogleLogin(): Promise<void> {
    try {
      // Save current page URL to redirect back after login
      sessionStorage.setItem('redirectAfterLogin', window.location.pathname);
      
      console.log(' Fetching Google OAuth URL from backend...');
      
      // Get OAuth URL from backend
      const response = await fetch(`${API_BASE_URL}/auth/google/url`, {
        method: 'GET',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        throw new Error(`Failed to get OAuth URL: ${response.status}`);
      }

      const data = await response.json();
      
      if (!data.authorization_url) {
        throw new Error('No authorization URL in response');
      }

      console.log(' Got OAuth URL, redirecting to Google...');
      
      // Redirect to Google OAuth
      window.location.href = data.authorization_url;
    } catch (error) {
      console.error(' Failed to initiate Google login:', error);
      throw error;
    }
  }

  /**
   * Initiate Apple OAuth flow
   * Gets OAuth URL from backend, then redirects to Apple
   */
  async initiateAppleLogin(): Promise<void> {
    try {
      sessionStorage.setItem('redirectAfterLogin', window.location.pathname);
      console.log(' Fetching Apple OAuth URL from backend...');
      
      const response = await fetch(`${API_BASE_URL}/auth/apple/url`, {
        method: 'GET',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        throw new Error(`Failed to get OAuth URL: ${response.status}`);
      }

      const data = await response.json();
      
      if (!data.authorization_url) {
        throw new Error('No authorization URL in response');
      }

      console.log(' Got OAuth URL, redirecting to Apple...');
      window.location.href = data.authorization_url;
    } catch (error) {
      console.error(' Failed to initiate Apple login:', error);
      throw error;
    }
  }

  /**
   * Initiate Microsoft OAuth flow
   * Gets OAuth URL from backend, then redirects to Microsoft
   */
  async initiateMicrosoftLogin(): Promise<void> {
    try {
      sessionStorage.setItem('redirectAfterLogin', window.location.pathname);
      console.log(' Fetching Microsoft OAuth URL from backend...');
      
      const response = await fetch(`${API_BASE_URL}/auth/microsoft/url`, {
        method: 'GET',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        throw new Error(`Failed to get OAuth URL: ${response.status}`);
      }

      const data = await response.json();
      
      if (!data.authorization_url) {
        throw new Error('No authorization URL in response');
      }

      console.log(' Got OAuth URL, redirecting to Microsoft...');
      window.location.href = data.authorization_url;
    } catch (error) {
      console.error(' Failed to initiate Microsoft login:', error);
      throw error;
    }
  }

  /**
   * Get saved redirect URL after OAuth
   */
  getRedirectAfterLogin(): string {
    const redirect = sessionStorage.getItem('redirectAfterLogin');
    sessionStorage.removeItem('redirectAfterLogin');
    return redirect || '/app/workspace';
  }

  /**
   * Check if user is authenticated
   * Quick check without fetching user data
   */
  async isAuthenticated(): Promise<boolean> {
    try {
      const response = await fetch(`${API_BASE_URL}/auth/check`, {
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      return response.ok;
    } catch (error) {
      return false;
    }
  }
}

// Export singleton instance
export const productionAuthService = new ProductionAuthService();

// Export class for testing
export { ProductionAuthService };
