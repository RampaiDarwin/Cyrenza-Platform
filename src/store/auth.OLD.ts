import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { User } from '@/types';
import { productionAuthService } from '@/services/productionAuth';

// Centralized store initialization function - Production Ready
const initializeAllStores = async () => {
  try {
    console.log(' Starting initialization of workspace stores...');
    
    // Import workspace store
    const { useWorkspace } = await import('./workspace');
    const workspaceState = useWorkspace.getState();
    
    // Check if workspace already has data (returning user)
    const hasExistingData = workspaceState.projects && Object.keys(workspaceState.projects).length > 0;
    
    if (!hasExistingData) {
      // New user - initialize with clean, empty workspace
      console.log(' Initializing clean workspace for new user...');
      workspaceState.initializeDemoData(); // This now creates a clean workspace
    } else {
      console.log(' Loading existing workspace data...');
    }
    
    // Task and output stores are created dynamically by user actions
    // No need to pre-populate with demo data
    
    console.log(' Workspace initialized successfully');
    return true;
  } catch (error) {
    console.error(' Failed to initialize workspace stores:', error);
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

// User data creation for new registrations
const createUser = (email: string, name?: string): User => {
  // Extract name from email if not provided
  const defaultName = name || email.split('@')[0].replace(/[._-]/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
  
  return {
    id: 'user-' + Date.now(),
    name: defaultName,
    email: email,
    role: 'admin',
    department: 'Workspace',
    permissions: [
      { resource: 'tasks', actions: ['read', 'write', 'delete', 'admin'] },
      { resource: 'users', actions: ['read', 'write', 'admin'] },
      { resource: 'projects', actions: ['read', 'write', 'delete', 'admin'] }
    ],
    preferences: {
      theme: 'light',
      notifications: {
        email: true,
        push: true,
        desktop: true
      },
      dashboard: {
        layout: 'grid',
        widgets: ['tasks', 'calendar', 'analytics']
      }
    },
    avatar: '👤',
    createdAt: new Date(),
    lastActive: new Date()
  };
};

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      token: null,
      loading: true, // Start with loading true
      error: null,
      isAuthenticated: false,
      workspaceReady: false,

      login: async (credentials) => {
        set({ loading: true, error: null });
        
        try {
          // Validate credentials
          if (!credentials.email || !credentials.password) {
            throw new Error('Email and password are required');
          }

          const user = createUser(credentials.email);
          const token = 'auth-token-' + Date.now();
          
          // Store auth data with extended expiration for persistent sessions
          localStorage.setItem('auth_token', token);
          localStorage.setItem('auth_user', JSON.stringify(user));
          localStorage.setItem('auth_timestamp', Date.now().toString());
          
          console.log(' Login completed - setting auth state and initializing stores...');
          
          // Set auth state and mark as ready immediately
          set({ 
            user, 
            token, 
            isAuthenticated: true, 
            loading: false, 
            error: null,
            workspaceReady: true // Mark ready immediately to avoid blank state
          });
          
          // Initialize stores in background (non-blocking)
          setTimeout(async () => {
            try {
              console.log(' Background initialization of workspace stores...');
              await initializeAllStores();
              console.log(' Background store initialization completed');
            } catch (error) {
              console.error(' Background store initialization failed:', error);
              // Don't fail the login for background initialization issues
            }
          }, 0);
          
          return Promise.resolve();
        } catch (error: any) {
          set({ 
            loading: false, 
            error: error.message || 'Login failed',
            workspaceReady: false
          });
          throw error;
        }
      },

      register: async (userData) => {
        set({ loading: true, error: null });
        
        try {
          // Validate registration data
          if (!userData.email || !userData.password || !userData.name) {
            throw new Error('All fields are required');
          }

          const user = createUser(userData.email, userData.name);
          const token = 'auth-token-' + Date.now();
          
          // Store auth data with extended expiration for persistent sessions
          localStorage.setItem('auth_token', token);
          localStorage.setItem('auth_user', JSON.stringify(user));
          localStorage.setItem('auth_timestamp', Date.now().toString());
          
          console.log(' Registration completed - setting auth state and initializing stores...');
          
          // Set auth state and mark as ready immediately
          set({ 
            user, 
            token, 
            isAuthenticated: true, 
            loading: false, 
            error: null,
            workspaceReady: true // Mark ready immediately
          });
          
          // Initialize stores in background (non-blocking)
          setTimeout(async () => {
            try {
              console.log(' Background initialization of workspace stores...');
              await initializeAllStores();
              console.log(' Background store initialization completed');
            } catch (error) {
              console.error(' Background store initialization failed:', error);
              // Don't fail the registration for background initialization issues
            }
          }, 0);
          
          return Promise.resolve();
        } catch (error: any) {
          set({ 
            loading: false, 
            error: error.message || 'Registration failed',
            workspaceReady: false
          });
          throw error;
        }
      },

      loginWithGoogle: async () => {
        set({ loading: true, error: null });
        
        try {
          // Use production auth service to initiate Google OAuth flow
          await productionAuthService.initiateGoogleLogin();
          // Note: This will redirect the browser, so code after this won't execute
        } catch (error) {
          console.error(' Google login redirect failed:', error);
          set({ 
            loading: false, 
            error: error instanceof Error ? error.message : 'Failed to initiate Google login' 
          });
          throw error;
        }
      },

      // Legacy demo login - keeping for backwards compatibility but unused
      loginWithGoogleDemo: async () => {
        set({ loading: true, error: null });
        
        try {
          const user = createUser('user@google.com', 'Google User');
          const token = 'demo-google-token-' + Date.now();
          
          // Store auth data with extended expiration for persistent sessions
          localStorage.setItem('auth_token', token);
          localStorage.setItem('auth_user', JSON.stringify(user));
          localStorage.setItem('auth_timestamp', Date.now().toString());
          
          console.log(' Google login completed - setting auth state immediately...');
          
          // Set auth state and mark as ready immediately
          set({ 
            user, 
            token, 
            isAuthenticated: true, 
            loading: false, 
            error: null,
            workspaceReady: true // Mark ready immediately to avoid blank state
          });
          
          // Initialize stores in background (non-blocking)
          setTimeout(async () => {
            try {
              console.log(' Background initialization of workspace stores...');
              await initializeAllStores();
              console.log(' Background store initialization completed');
            } catch (error) {
              console.error(' Background store initialization failed:', error);
              // Don't fail the login for background initialization issues
            }
          }, 0);
          
          return Promise.resolve();
        } catch (error: any) {
          set({ 
            loading: false, 
            error: error.message || 'Google login failed',
            workspaceReady: false
          });
          throw error;
        }
      },

      loginWithApple: async () => {
        set({ loading: true, error: null });
        
        try {
          // Use production auth service to initiate Apple OAuth flow
          await productionAuthService.initiateAppleLogin();
          // Note: This will redirect the browser, so code after this won't execute
        } catch (error) {
          console.error(' Apple login redirect failed:', error);
          set({ 
            loading: false, 
            error: error instanceof Error ? error.message : 'Failed to initiate Apple login' 
          });
          throw error;
        }
      },

      // Legacy demo Apple login - keeping for backwards compatibility
      loginWithAppleDemo: async () => {
        set({ loading: true });
        
        try {
          console.log('🍎 Demo Apple login attempt');
          
          // Simulate Apple OAuth with a mock delay
          await new Promise(resolve => setTimeout(resolve, 1500));
          
          // For demo purposes, always succeed with a mock Apple user
          const user = createUser('user@apple.com', 'Apple User');
          const token = 'demo_apple_token_' + Date.now();
          
          // Store auth data with extended expiration for persistent sessions
          localStorage.setItem('auth_token', token);
          localStorage.setItem('auth_user', JSON.stringify(user));
          localStorage.setItem('auth_timestamp', Date.now().toString());
          
          // Set auth state immediately
          set({ 
            user, 
            token, 
            isAuthenticated: true, 
            loading: false,
            workspaceReady: true // Mark ready immediately
          });
          
          console.log(' Demo Apple login successful - workspace ready');
          
          // Initialize stores in background (non-blocking)
          setTimeout(async () => {
            try {
              console.log(' Background initialization of workspace stores...');
              await initializeAllStores();
              console.log(' Background store initialization completed');
            } catch (error) {
              console.error(' Background store initialization failed:', error);
              // Don't fail the login for background initialization issues
            }
          }, 0);
        } catch (error) {
          console.error(' Demo Apple login failed:', error);
          set({ 
            user: null,
            token: null,
            isAuthenticated: false,
            loading: false,
            workspaceReady: false
          });
          throw error;
        }
      },

      loginWithMicrosoft: async () => {
        set({ loading: true, error: null });
        
        try {
          // Use production auth service to initiate Microsoft OAuth flow
          await productionAuthService.initiateMicrosoftLogin();
          // Note: This will redirect the browser, so code after this won't execute
        } catch (error) {
          console.error(' Microsoft login redirect failed:', error);
          set({ 
            loading: false, 
            error: error instanceof Error ? error.message : 'Failed to initiate Microsoft login' 
          });
          throw error;
        }
      },

      // Legacy demo Microsoft login - keeping for backwards compatibility
      loginWithMicrosoftDemo: async () => {
        set({ loading: true });
        
        try {
          console.log('🏢 Demo Microsoft login attempt');
          
          // Simulate Microsoft OAuth with a mock delay
          await new Promise(resolve => setTimeout(resolve, 1500));
          
          // For demo purposes, always succeed with a mock Microsoft user
          const user = createUser('user@microsoft.com', 'Microsoft User');
          const token = 'demo_microsoft_token_' + Date.now();
          
          // Store token
          localStorage.setItem('auth_token', token);
          
          // Set auth state immediately
          set({ 
            user, 
            token, 
            isAuthenticated: true, 
            loading: false,
            workspaceReady: true // Mark ready immediately
          });
          
          console.log(' Demo Microsoft login successful - workspace ready');
          
          // Initialize stores in background (non-blocking)
          setTimeout(async () => {
            try {
              console.log(' Background initialization of workspace stores...');
              await initializeAllStores();
              console.log(' Background store initialization completed');
            } catch (error) {
              console.error(' Background store initialization failed:', error);
              // Don't fail the login for background initialization issues
            }
          }, 0);
        } catch (error) {
          console.error(' Demo Microsoft login failed:', error);
          set({ 
            user: null,
            token: null,
            isAuthenticated: false,
            loading: false,
            workspaceReady: false
          });
          throw error;
        }
      },

      logout: async () => {
        // No backend call - just clear local state and session data immediately
        localStorage.removeItem('auth_token');
        localStorage.removeItem('auth_user');
        localStorage.removeItem('auth_timestamp');
        set({ 
          user: null, 
          token: null, 
          isAuthenticated: false, 
          error: null,
          workspaceReady: false
        });
        console.log(' Logout completed - all session data cleared');
      },

      initializeAuth: async () => {
        console.log(' Initializing auth...');
        set({ loading: true });
        
        try {
          const token = localStorage.getItem('auth_token');
          const userJson = localStorage.getItem('auth_user');
          const timestamp = localStorage.getItem('auth_timestamp');
          
          if (token && userJson && timestamp) {
            // Check if session is still valid (30 days)
            const sessionAge = Date.now() - parseInt(timestamp);
            const maxAge = 30 * 24 * 60 * 60 * 1000; // 30 days in milliseconds
            
            if (sessionAge < maxAge) {
              console.log('🔑 Found valid stored session, but requiring manual login');
              // Don't auto-authenticate - require user to manually login
              set({ 
                user: null,
                token: null,
                isAuthenticated: false,
                loading: false,
                workspaceReady: false
              });
              console.log(' Auth initialized - stored session found but manual login required');
            } else {
              console.log('⏰ Session expired, clearing stored data');
              localStorage.removeItem('auth_token');
              localStorage.removeItem('auth_user');
              localStorage.removeItem('auth_timestamp');
              set({ 
                user: null,
                token: null,
                isAuthenticated: false,
                loading: false,
                workspaceReady: false
              });
            }
          } else {
            console.log(' No auth token found');
            // No token found, mark as not authenticated
            set({ 
              user: null,
              token: null,
              isAuthenticated: false,
              loading: false,
              workspaceReady: false
            });
            console.log(' Auth initialized - user not authenticated');
          }
        } catch (error) {
          console.error(' Auth initialization failed:', error);
          localStorage.removeItem('auth_token');
          set({ 
            user: null,
            token: null,
            isAuthenticated: false,
            loading: false,
            workspaceReady: false
          });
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
      name: 'cyrenza-auth-storage',
      partialize: (state) => ({
        user: state.user,
        token: state.token,
        isAuthenticated: state.isAuthenticated,
        workspaceReady: state.workspaceReady,
      }),
    }
  )
);
