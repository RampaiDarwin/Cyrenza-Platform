import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { User } from '@/types';
import { api } from '@/services/apiClient';

// Centralized store initialization function - Production Ready
const initializeAllStores = async () => {
  try {
    console.log('🚀 Starting initialization of workspace stores...');
    
    // Import workspace store
    const { useWorkspace } = await import('./workspace');
    const workspaceState = useWorkspace.getState();
    
    // Check if workspace already has data (returning user)
    const hasExistingData = workspaceState.projects && Object.keys(workspaceState.projects).length > 0;
    
    if (!hasExistingData) {
      // New user - initialize with clean, empty workspace
      console.log('✨ Initializing clean workspace for new user...');
      workspaceState.initializeDemoData(); // This now creates a clean workspace
    } else {
      console.log('📂 Loading existing workspace data...');
    }
    
    console.log('✅ Workspace initialized successfully');
    return true;
  } catch (error) {
    console.error('❌ Failed to initialize workspace stores:', error);
    throw error;
  }
};

interface AuthState {
  user: User | null;
  token: string | null;
  loading: boolean;
  error: string | null;
  isAuthenticated: boolean;
  workspaceReady: boolean;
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
    (set, get) => ({
      user: null,
      token: null,
      loading: true, // Start with loading true
      error: null,
      isAuthenticated: false,
      workspaceReady: false,

      // ✅ PRODUCTION LOGIN - Calls real backend with cookie authentication
      login: async (credentials) => {
        set({ loading: true, error: null });
        
        try {
          // Validate credentials
          if (!credentials.email || !credentials.password) {
            throw new Error('Email and password are required');
          }

          console.log('🔐 Logging in to production backend...');
          
          // Call real backend - Backend sets httpOnly cookie automatically
          const response = await api.post('/api/v1/auth/login', {
            email: credentials.email,
            password: credentials.password,
            remember_me: false
          });
          
          // Backend returns user data in response
          const user = response.data.user || response.data;
          
          console.log('✅ Login successful - user:', user.email);
          
          // Set auth state - NO localStorage needed, cookies handle everything
          set({ 
            user, 
            token: null, // Not needed - backend uses cookies
            isAuthenticated: true, 
            loading: false, 
            error: null,
            workspaceReady: true
          });
          
          // Initialize stores in background (non-blocking)
          setTimeout(async () => {
            try {
              console.log('🔄 Background initialization of workspace stores...');
              await initializeAllStores();
              console.log('✅ Background store initialization completed');
            } catch (error) {
              console.error('⚠️ Background store initialization failed:', error);
              // Don't fail the login for background initialization issues
            }
          }, 0);
          
          return Promise.resolve();
        } catch (error: any) {
          const errorMessage = error.response?.data?.detail || error.message || 'Login failed';
          console.error('❌ Login failed:', errorMessage);
          
          set({ 
            loading: false, 
            error: errorMessage,
            workspaceReady: false,
            isAuthenticated: false,
            user: null
          });
          throw new Error(errorMessage);
        }
      },

      // ✅ PRODUCTION REGISTER - Calls real backend
      register: async (data) => {
        set({ loading: true, error: null });
        
        try {
          console.log('📝 Registering new user...');
          
          const response = await api.post('/api/v1/auth/register', {
            email: data.email,
            password: data.password,
            username: data.name,
            full_name: data.name,
            company_name: data.company
          });
          
          const user = response.data.user || response.data;
          
          console.log('✅ Registration successful - user:', user.email);
          
          // Set auth state
          set({ 
            user, 
            token: null,
            isAuthenticated: true, 
            loading: false,
            workspaceReady: true
          });
          
          // Initialize stores
          setTimeout(async () => {
            try {
              await initializeAllStores();
            } catch (error) {
              console.error('⚠️ Store initialization failed:', error);
            }
          }, 0);
          
        } catch (error: any) {
          const errorMessage = error.response?.data?.detail || error.message || 'Registration failed';
          console.error('❌ Registration failed:', errorMessage);
          
          set({ 
            loading: false, 
            error: errorMessage,
            isAuthenticated: false,
            user: null
          });
          throw new Error(errorMessage);
        }
      },

      // ✅ PRODUCTION LOGOUT - Calls real backend
      logout: async () => {
        try {
          console.log('👋 Logging out...');
          
          // Call backend logout to clear session cookie
          await api.post('/api/v1/auth/logout', {});
          
          console.log('✅ Logout successful');
        } catch (error) {
          console.error('⚠️ Logout request failed:', error);
          // Continue with local logout even if backend call fails
        }
        
        // Clear local state
        set({
          user: null,
          token: null,
          isAuthenticated: false,
          loading: false,
          error: null,
          workspaceReady: false
        });
      },

      // ✅ PRODUCTION SESSION CHECK - Validates current session
      initializeAuth: async () => {
        set({ loading: true });
        
        try {
          console.log('🔍 Checking existing session...');
          
          // Check if we have a valid session cookie
          const response = await api.get('/api/v1/auth/me');
          
          const user = response.data;
          
          console.log('✅ Session valid - user:', user.email);
          
          set({
            user,
            token: null,
            isAuthenticated: true,
            loading: false,
            workspaceReady: true
          });
          
          // Initialize stores for returning user
          setTimeout(async () => {
            try {
              await initializeAllStores();
            } catch (error) {
              console.error('⚠️ Store initialization failed:', error);
            }
          }, 0);
          
        } catch (error) {
          console.log('ℹ️ No valid session found');
          
          // No valid session - user needs to login
          set({
            user: null,
            token: null,
            isAuthenticated: false,
            loading: false,
            workspaceReady: false
          });
        }
      },

      // OAuth providers - Placeholder for now
      loginWithGoogle: async () => {
        set({ loading: true, error: null });
        try {
          // TODO: Implement Google OAuth flow
          window.location.href = `${import.meta.env.VITE_API_BASE_URL}/api/v1/auth/google`;
        } catch (error: any) {
          set({ 
            loading: false, 
            error: error.message || 'Google login failed' 
          });
          throw error;
        }
      },

      loginWithApple: async () => {
        set({ loading: true, error: null });
        try {
          // TODO: Implement Apple OAuth flow
          window.location.href = `${import.meta.env.VITE_API_BASE_URL}/api/v1/auth/apple`;
        } catch (error: any) {
          set({ 
            loading: false, 
            error: error.message || 'Apple login failed' 
          });
          throw error;
        }
      },

      loginWithMicrosoft: async () => {
        set({ loading: true, error: null });
        try {
          // TODO: Implement Microsoft OAuth flow
          window.location.href = `${import.meta.env.VITE_API_BASE_URL}/api/v1/auth/microsoft`;
        } catch (error: any) {
          set({ 
            loading: false, 
            error: error.message || 'Microsoft login failed' 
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
      },
    }),
    {
      name: 'auth-storage',
      // Only persist user data and authentication status
      // Do NOT persist tokens (cookies handle that)
      partialze: (state) => ({
        user: state.user,
        isAuthenticated: state.isAuthenticated,
      }),
    }
  )
);
