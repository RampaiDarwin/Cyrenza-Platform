import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { User } from '@/types';
import { API_BASE_URL } from '@/config/api-config';

interface AuthState {
  user: User | null;
  token: string | null;
  loading: boolean;
  error: string | null;
  isAuthenticated: boolean;
  login: (credentials: { email: string; password: string }) => Promise<void>;
  register: (data: { name: string; email: string; password: string; company?: string }) => Promise<void>;
  loginWithGoogle: () => Promise<void>;
  loginWithApple: () => Promise<void>;
  loginWithMicrosoft: () => Promise<void>;
  logout: () => Promise<void>;
  initializeAuth: () => Promise<void>;
  clearError: () => void;
  updateUser: (updates: Partial<User>) => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      token: null,
      loading: false,
      error: null,
      isAuthenticated: false,

      // Real Backend Login
      login: async (credentials) => {
        set({ loading: true, error: null });
        
        try {
          console.log('[ADMIN AUTH] Logging in with backend...');
          console.log('[ADMIN AUTH] API URL:', `${API_BASE_URL}/api/v1/auth/login`);
          console.log('[ADMIN AUTH] Credentials:', { email: credentials.email, password: '***' });
          
          const response = await fetch(`${API_BASE_URL}/api/v1/auth/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              email: credentials.email,
              password: credentials.password,
              remember_me: false
            }),
            credentials: 'include' // Enable cookie-based sessions
          });

          console.log('[ADMIN AUTH] Raw response status:', response.status);
          console.log('[ADMIN AUTH] Raw response ok:', response.ok);
          console.log('[ADMIN AUTH] Raw response headers:', Object.fromEntries(response.headers.entries()));
          
          const result = await response.json();
          
          // Debug logging - full response structure
          console.log('[ADMIN AUTH] Full response data:', JSON.stringify(result, null, 2));
          console.log('[ADMIN AUTH] result.status:', result.status);
          console.log('[ADMIN AUTH] result.data:', result.data);
          console.log('[ADMIN AUTH] result.data?.data:', result.data?.data);

          if (!response.ok) {
            console.error('[ADMIN AUTH] ❌ HTTP Error:', response.status, response.statusText);
            console.error('[ADMIN AUTH] ❌ Error details:', result);
            throw new Error(result.message || result.detail || result.error || 'Login failed. Please check your credentials.');
          }

          if (result.status !== 'success') {
            console.error('[ADMIN AUTH] ❌ Backend status not success:', result.status);
            console.error('[ADMIN AUTH] ❌ Full result:', result);
            throw new Error(result.message || result.error || 'Login failed. Please check your credentials.');
          }

          // Store JWT token and user data
          // Admin API has nested data structure: result.data.data
          console.log('[ADMIN AUTH] ✅ Login response OK, extracting data...');
          console.log('[ADMIN AUTH] Accessing result.data:', result.data);
          console.log('[ADMIN AUTH] Accessing result.data.data:', result.data?.data);
          
          const { access_token, user } = result.data.data;
          
          // Store token in localStorage for API client
          localStorage.setItem('cyrenza_token', access_token);
          
          // Store tenant_id if available (required for multi-tenant API calls)
          if (user.tenant_id) {
            localStorage.setItem('currentTenantId', user.tenant_id);
            console.log('[AUTH] Tenant ID stored:', user.tenant_id);
          }
          
          // Map backend user to frontend User type
          const frontendUser: User = {
            id: String(user.id),
            email: user.email,
            name: user.full_name || user.username,
            role: user.role === 'admin' ? 'admin' : 'employee',
            avatar: undefined,
            department: user.organization || '',
            permissions: user.role === 'admin' 
              ? [{ resource: '*', actions: ['read', 'write', 'delete', 'admin'] }]
              : [{ resource: '*', actions: ['read', 'write'] }],
            preferences: {
              theme: 'light',
              notifications: { email: true, push: true, desktop: true },
              dashboard: { layout: 'grid', widgets: [] }
            },
            createdAt: new Date(),
            lastActive: new Date()
          };
          
          set({ 
            user: frontendUser, 
            token: access_token,
            isAuthenticated: true, 
            loading: false, 
            error: null
          });
          
          console.log('[ADMIN AUTH] ✅ Login successful');
        } catch (error: any) {
          console.error('[ADMIN AUTH] ❌ Login failed - Exception caught:', error);
          console.error('[ADMIN AUTH] ❌ Error name:', error.name);
          console.error('[ADMIN AUTH] ❌ Error message:', error.message);
          console.error('[ADMIN AUTH] ❌ Error stack:', error.stack);
          set({ 
            loading: false, 
            error: error.message || 'Login failed. Please try again.',
            isAuthenticated: false,
            user: null,
            token: null
          });
          throw error;
        }
      },

      // Real Backend Registration
      register: async (data) => {
        set({ loading: true, error: null });
        
        try {
          console.log('[AUTH] Registering with backend...');
          
          // Extract username from email (before @)
          const username = data.email.split('@')[0].toLowerCase().replace(/[^a-z0-9]/g, '');
          
          const response = await fetch(`${API_BASE_URL}/api/v1/auth/register`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              email: data.email,
              username: username,
              password: data.password,
              full_name: data.name,
              organization: data.company || ''
            }),
            credentials: 'include'
          });

          const result = await response.json();

          if (!response.ok) {
            throw new Error(result.detail || result.message || 'Registration failed');
          }

          if (!result.success) {
            throw new Error(result.message || 'Registration failed');
          }

          // User needs to verify email before logging in
          console.log('[AUTH] ✅ Registration successful - Email verification required');
          
          // For now, auto-login after registration (since email service not configured)
          // In production, redirect to "check your email" page
          
          // Admin API has nested data structure: result.data.data
          const user = result.data.data.user;
          
          // Map backend user to frontend User type
          const frontendUser: User = {
            id: String(user.id),
            email: user.email,
            name: user.full_name || user.username,
            role: 'employee',
            avatar: undefined,
            department: data.company || '',
            permissions: [{ resource: '*', actions: ['read', 'write'] }],
            preferences: {
              theme: 'light',
              notifications: { email: true, push: true, desktop: true },
              dashboard: { layout: 'grid', widgets: [] }
            },
            createdAt: new Date(),
            lastActive: new Date()
          };
          
          set({ 
            user: frontendUser, 
            token: 'pending-verification', // Temporary token until email verified
            isAuthenticated: true, 
            loading: false, 
            error: null
          });
          
        } catch (error: any) {
          console.error('[AUTH] Registration failed:', error);
          set({ 
            loading: false, 
            error: error.message || 'Registration failed. Please try again.',
            isAuthenticated: false,
            user: null,
            token: null
          });
          throw error;
        }
      },

      // OAuth - Google (redirects to Google OAuth)
      loginWithGoogle: async () => {
        console.log('[AUTH] Starting Google OAuth...');
        // In production, this would redirect to backend OAuth endpoint
        // For now, throw error to indicate not implemented
        throw new Error('Google OAuth not yet configured. Please use email/password login.');
      },

      loginWithApple: async () => {
        console.log('[AUTH] Starting Apple OAuth...');
        throw new Error('Apple OAuth not yet configured. Please use email/password login.');
      },

      loginWithMicrosoft: async () => {
        console.log('[AUTH] Starting Microsoft OAuth...');
        throw new Error('Microsoft OAuth not yet configured. Please use email/password login.');
      },

      // Real Backend Logout
      logout: async () => {
        console.log('[AUTH] Logging out...');
        
        const token = useAuthStore.getState().token;
        
        if (token && token !== 'pending-verification') {
          try {
            await fetch(`${API_BASE_URL}/api/v1/auth/logout`, {
              method: 'POST',
              headers: { 
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json'
              },
              credentials: 'include'
            });
          } catch (error) {
            console.error('[AUTH] Logout request failed:', error);
          }
        }
        
        set({ 
          user: null, 
          token: null, 
          isAuthenticated: false, 
          loading: false,
          error: null
        });
        
        // Clear localStorage
        localStorage.removeItem('cyrenza_token');
        localStorage.removeItem('currentTenantId');
        localStorage.removeItem('currentWorkspaceId');
        console.log('[AUTH] Cleared all session data');
      },

      // Initialize auth on app load (check for existing session)
      initializeAuth: async () => {
        console.log('[AUTH] Initializing authentication...');
        
        const storedToken = useAuthStore.getState().token;
        const storedUser = useAuthStore.getState().user;
        
        if (storedToken && storedUser && storedToken !== 'pending-verification') {
          console.log('[AUTH] Found existing session, user:', storedUser.email);
          
          // Verify token is still valid by making a test request
          try {
            const response = await fetch(`${API_BASE_URL}/api/v1/users/me`, {
              headers: { 
                'Authorization': `Bearer ${storedToken}`,
                'Content-Type': 'application/json'
              },
              credentials: 'include'
            });
            
            if (response.ok) {
              console.log('[AUTH] ✅ Session valid, user authenticated');
              set({ 
                isAuthenticated: true, 
                loading: false
              });
            } else {
              console.log('[AUTH] ⚠️ Session expired, clearing auth state');
              set({ 
                user: null, 
                token: null, 
                isAuthenticated: false, 
                loading: false
              });
            }
          } catch (error) {
            console.error('[AUTH] Session validation failed:', error);
            set({ 
              user: null, 
              token: null, 
              isAuthenticated: false, 
              loading: false
            });
          }
        } else {
          console.log('[AUTH] No existing session found');
          set({ loading: false });
        }
      },

      clearError: () => set({ error: null }),

      updateUser: (updates) =>
        set((state) => ({
          user: state.user ? { ...state.user, ...updates } : null,
        })),
    }),
    {
      name: 'cyrenza-auth-storage',
    }
  )
);
