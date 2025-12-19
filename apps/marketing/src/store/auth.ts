import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { User } from '@/types';
import { API_BASE_URL } from '@/config/api-config';

// Workspace store initialization
const initializeAllStores = async () => {
  try {
    console.log('🚀 Initializing workspace stores...');
    
    const { useWorkspace } = await import('./workspace');
    const workspaceState = useWorkspace.getState();
    
    const hasExistingData = workspaceState.projects && Object.keys(workspaceState.projects).length > 0;
    
    if (!hasExistingData) {
      console.log('🆕 Initializing clean workspace...');
      workspaceState.initializeDemoData();
    } else {
      console.log('📂 Loading existing workspace data...');
    }
    
    console.log('✅ Workspace ready!');
    return true;
  } catch (error) {
    console.error('❌ Workspace initialization failed:', error);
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
    (set) => ({
      user: null,
      token: null,
      loading: false,
      error: null,
      isAuthenticated: false,
      workspaceReady: false,

      // Real Backend Login
      login: async (credentials) => {
        set({ loading: true, error: null });
        
        try {
          console.log('[AUTH] Logging in with backend...');
          
          const response = await fetch(`${API_BASE_URL}/auth/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              email: credentials.email,
              password: credentials.password,
              remember_me: false
            }),
            credentials: 'include' // Enable cookie-based sessions
          });

          const result = await response.json();

          if (!response.ok) {
            throw new Error(result.message || result.detail || 'Login failed');
          }

          if (result.status !== 'success') {
            throw new Error(result.message || 'Login failed');
          }

          // Store JWT token and user data
          const { access_token, user } = result.data;
          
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
            error: null,
            workspaceReady: true
          });
          
          // Initialize workspace
          setTimeout(async () => {
            try {
              await initializeAllStores();
            } catch (error) {
              console.error('[AUTH] Workspace init failed:', error);
            }
          }, 0);
          
          console.log('[AUTH] ✅ Login successful');
        } catch (error: any) {
          console.error('[AUTH] Login failed:', error);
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
          
          const response = await fetch(`${API_BASE_URL}/auth/register`, {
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
          
          // Map backend user to frontend User type
          const frontendUser: User = {
            id: String(result.user.id),
            email: result.user.email,
            name: result.user.full_name || result.user.username,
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
            error: null,
            workspaceReady: true
          });
          
          // Initialize workspace
          setTimeout(async () => {
            try {
              await initializeAllStores();
            } catch (error) {
              console.error('[AUTH] Workspace init failed:', error);
            }
          }, 0);
          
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
            await fetch(`${API_BASE_URL}/auth/logout`, {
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
          workspaceReady: false,
          error: null
        });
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
            const response = await fetch(`${API_BASE_URL}/users/me`, {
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
                loading: false,
                workspaceReady: true
              });
              
              // Initialize workspace
              setTimeout(async () => {
                try {
                  await initializeAllStores();
                } catch (error) {
                  console.error('[AUTH] Workspace init failed:', error);
                }
              }, 0);
            } else {
              console.log('[AUTH] ⚠️ Session expired, clearing auth state');
              set({ 
                user: null, 
                token: null, 
                isAuthenticated: false, 
                loading: false,
                workspaceReady: false
              });
            }
          } catch (error) {
            console.error('[AUTH] Session validation failed:', error);
            set({ 
              user: null, 
              token: null, 
              isAuthenticated: false, 
              loading: false,
              workspaceReady: false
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
