/**
 * Auth Store
 * 
 * Purpose: Identity + Permissions
 * Used by: Everything
 */

import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { User, Permission } from '@/types';
import { API_BASE_URL } from '@/config/api-config';

interface AuthState {
  // State
  user: User | null;
  token: string | null;
  org: {
    id: string;
    name: string;
  } | null;
  role: string | null;
  permissions: Permission[];
  isAuthenticated: boolean;
  loading: boolean;
  error: string | null;

  // Actions
  setUser: (user: User | null) => void;
  setOrg: (org: { id: string; name: string } | null) => void;
  logout: () => Promise<void>;
  refreshSession: () => Promise<void>;
  login: (credentials: { email: string; password: string }) => Promise<void>;
  register: (data: { firstName: string; lastName: string; email: string; company: string; password: string }) => Promise<void>;
  loginWithGoogle: () => Promise<void>;
  clearError: () => void;
  updateUser: (updates: Partial<User>) => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      // Initial state
      user: null,
      token: null,
      org: null,
      role: null,
      permissions: [],
      isAuthenticated: false,
      loading: false,
      error: null,

      // Actions
      setUser: (user) => {
        set({ 
          user, 
          isAuthenticated: !!user,
          role: user?.role || null,
          permissions: user?.permissions || []
        });
      },

      setOrg: (org) => {
        set({ org });
      },

      logout: async () => {
        try {
          // Clear all auth data
          localStorage.removeItem('cyrenza_token');
          localStorage.removeItem('currentUserId');
          localStorage.removeItem('userEmail');
          localStorage.removeItem('currentTenantId');
          // Clear Zustand persisted auth state to prevent auto-login
          localStorage.removeItem('cyrenza-auth');
          
          set({
            user: null,
            token: null,
            org: null,
            role: null,
            permissions: [],
            isAuthenticated: false,
            error: null
          });
        } catch (error) {
          console.error('Logout error:', error);
        }
      },

      refreshSession: async () => {
        const token = get().token || localStorage.getItem('cyrenza_token');
        if (!token) return;

        try {
          const response = await fetch(`${API_BASE_URL}/auth/me`, {
            headers: { Authorization: `Bearer ${token}` }
          });
          
          if (response.ok) {
            const data = await response.json();
            set({ 
              user: data.user,
              isAuthenticated: true,
              role: data.user?.role || null,
              permissions: data.user?.permissions || []
            });
          } else {
            // Token invalid, logout
            get().logout();
          }
        } catch (error) {
          console.error('Session refresh failed:', error);
        }
      },

      login: async (credentials) => {
        set({ loading: true, error: null });
        
        // Check if demo mode is enabled
        const demoAuthEnabled = import.meta.env.VITE_DEMO_AUTH_ENABLED === 'true';
        
        if (demoAuthEnabled) {
          // Demo mode login
          const demoUser: User = {
            id: 'demo-user-001',
            email: credentials.email || 'demo@cyrenza.com',
            name: 'Demo User',
            role: 'employee',
            permissions: [],
            department: 'Demo',
            preferences: {
              theme: 'light',
              dashboard: { layout: 'grid', widgets: [] },
              notifications: { email: true, push: true, desktop: true }
            },
            createdAt: new Date(),
            lastActive: new Date()
          };
          
          localStorage.setItem('cyrenza_token', 'demo-token-12345');
          localStorage.setItem('currentUserId', demoUser.id);
          localStorage.setItem('userEmail', demoUser.email);
          
          set({ 
            user: demoUser, 
            token: 'demo-token-12345',
            isAuthenticated: true,
            loading: false,
            role: demoUser.role,
            permissions: demoUser.permissions
          });
          return;
        }

        // Real backend login
        try {
          const response = await fetch(`${API_BASE_URL}/auth/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(credentials)
          });

          if (!response.ok) {
            const error = await response.json();
            throw new Error(error.message || 'Login failed');
          }

          const data = await response.json();
          
          localStorage.setItem('cyrenza_token', data.token);
          localStorage.setItem('currentUserId', data.user.id);
          localStorage.setItem('userEmail', data.user.email);
          
          set({
            user: data.user,
            token: data.token,
            isAuthenticated: true,
            loading: false,
            role: data.user.role,
            permissions: data.user.permissions || []
          });
        } catch (error) {
          set({ 
            loading: false, 
            error: error instanceof Error ? error.message : 'Login failed'
          });
          throw error;
        }
      },

      loginWithGoogle: async () => {
        set({ loading: true, error: null });
        try {
          // Redirect to Google OAuth
          window.location.href = `${API_BASE_URL}/auth/google`;
        } catch (error) {
          set({ 
            loading: false, 
            error: error instanceof Error ? error.message : 'Google login failed'
          });
        }
      },

      register: async (data) => {
        set({ loading: true, error: null });
        
        // Check if demo mode is enabled
        const demoAuthEnabled = import.meta.env.VITE_DEMO_AUTH_ENABLED === 'true';
        
        if (demoAuthEnabled) {
          // Demo mode registration - create demo user
          const demoUser: User = {
            id: `demo-user-${Date.now()}`,
            email: data.email,
            name: `${data.firstName} ${data.lastName}`,
            role: 'employee',
            permissions: [],
            department: data.company,
            preferences: {
              theme: 'light',
              dashboard: { layout: 'grid', widgets: [] },
              notifications: { email: true, push: true, desktop: true }
            },
            createdAt: new Date(),
            lastActive: new Date()
          };
          
          localStorage.setItem('cyrenza_token', 'demo-token-12345');
          localStorage.setItem('currentUserId', demoUser.id);
          localStorage.setItem('userEmail', demoUser.email);
          
          set({ 
            user: demoUser, 
            token: 'demo-token-12345',
            isAuthenticated: true,
            loading: false,
            role: demoUser.role,
            permissions: demoUser.permissions
          });
          return;
        }

        // Real backend registration
        try {
          const response = await fetch(`${API_BASE_URL}/auth/register`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              first_name: data.firstName,
              last_name: data.lastName,
              email: data.email,
              company: data.company,
              password: data.password
            })
          });

          if (!response.ok) {
            const error = await response.json();
            throw new Error(error.message || 'Registration failed');
          }

          const responseData = await response.json();
          
          localStorage.setItem('cyrenza_token', responseData.token);
          localStorage.setItem('currentUserId', responseData.user.id);
          localStorage.setItem('userEmail', responseData.user.email);
          
          set({
            user: responseData.user,
            token: responseData.token,
            isAuthenticated: true,
            loading: false,
            role: responseData.user.role,
            permissions: responseData.user.permissions || []
          });
        } catch (error) {
          set({ 
            loading: false, 
            error: error instanceof Error ? error.message : 'Registration failed'
          });
          throw error;
        }
      },

      clearError: () => set({ error: null }),

      updateUser: (updates) => {
        const currentUser = get().user;
        if (currentUser) {
          set({ user: { ...currentUser, ...updates } });
        }
      }
    }),
    {
      name: 'cyrenza-auth',
      partialize: (state) => ({
        user: state.user,
        token: state.token,
        org: state.org,
        isAuthenticated: state.isAuthenticated
      })
    }
  )
);
