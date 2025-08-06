import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { authAPI } from '@/services/api';
import type { User } from '@/types';

interface AuthState {
  user: User | null;
  token: string | null;
  loading: boolean;
  error: string | null;
  isAuthenticated: boolean;
  login: (credentials: { email: string; password: string }) => Promise<void>;
  register: (data: { name: string; email: string; password: string; company?: string }) => Promise<void>;
  logout: () => Promise<void>;
  initializeAuth: () => Promise<void>;
  clearError: () => void;
  updateUser: (updates: Partial<User>) => void;
}

// Helper function to normalize user data from API response
const normalizeUser = (apiUser: any): User => {
  const defaultPreferences = {
    theme: 'light' as const,
    language: 'en',
    timezone: 'UTC',
    notifications: true,
    dashboard: {
      layout: 'default',
      widgetOrder: []
    }
  };

  return {
    id: apiUser.id,
    name: apiUser.name,
    email: apiUser.email,
    role: apiUser.role || 'employee',
    department: apiUser.department || 'General',
    permissions: apiUser.permissions || [],
    preferences: apiUser.preferences ? { ...defaultPreferences, ...apiUser.preferences } : defaultPreferences,
    avatar: apiUser.avatar,
    createdAt: apiUser.createdAt ? new Date(apiUser.createdAt) : new Date(),
    lastActive: apiUser.lastActive ? new Date(apiUser.lastActive) : new Date()
  };
};

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      token: null,
      loading: false,
      error: null,
      isAuthenticated: false,

      login: async (credentials) => {
        set({ loading: true, error: null });
        try {
          const response = await authAPI.login(credentials);
          const { user, token } = response;
          
          const normalizedUser = normalizeUser(user);
          
          localStorage.setItem('auth_token', token);
          set({ 
            user: normalizedUser, 
            token, 
            isAuthenticated: true, 
            loading: false, 
            error: null 
          });
        } catch (error: any) {
          set({ 
            loading: false, 
            error: error.message || 'Login failed' 
          });
          throw error;
        }
      },

      register: async (userData) => {
        set({ loading: true, error: null });
        try {
          const response = await authAPI.register(userData);
          const { user, token } = response;
          
          const normalizedUser = normalizeUser(user);
          
          localStorage.setItem('auth_token', token);
          set({ 
            user: normalizedUser, 
            token, 
            isAuthenticated: true, 
            loading: false, 
            error: null 
          });
        } catch (error: any) {
          set({ 
            loading: false, 
            error: error.message || 'Registration failed' 
          });
          throw error;
        }
      },

      logout: async () => {
        try {
          await authAPI.logout();
        } catch (error) {
          // Continue with logout even if API call fails
          console.error('Logout API call failed:', error);
        } finally {
          localStorage.removeItem('auth_token');
          set({ 
            user: null, 
            token: null, 
            isAuthenticated: false, 
            error: null 
          });
        }
      },

      initializeAuth: async () => {
        const token = localStorage.getItem('auth_token');
        if (token) {
          set({ loading: true });
          try {
            const response = await authAPI.verifyToken();
            if (response && response.id) {
              const normalizedUser = normalizeUser(response);
              set({ 
                user: normalizedUser, 
                token, 
                isAuthenticated: true, 
                loading: false 
              });
            } else {
              localStorage.removeItem('auth_token');
              set({ loading: false });
            }
          } catch (error) {
            localStorage.removeItem('auth_token');
            set({ loading: false });
          }
        }
      },

      clearError: () => {
        set({ error: null });
      },

      updateUser: (updates) => {
        const { user } = get();
        if (user) {
          set({ user: { ...user, ...updates } });
        }
      },
    }),
    {
      name: 'auth-storage',
      partialize: (state) => ({
        user: state.user,
        token: state.token,
        isAuthenticated: state.isAuthenticated,
      }),
    }
  )
);

// Export all stores for convenience
export * from './taskManagement';
export * from './outputManagement';
export * from './uiStore';
