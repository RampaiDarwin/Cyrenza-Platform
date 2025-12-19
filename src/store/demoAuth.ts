import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { User } from '@/types';

// Demo store initialization
const initializeAllStores = async () => {
  try {
    console.log('🎭 DEMO MODE: Initializing workspace stores...');
    
    const { useWorkspace } = await import('./workspace');
    const workspaceState = useWorkspace.getState();
    
    const hasExistingData = workspaceState.projects && Object.keys(workspaceState.projects).length > 0;
    
    if (!hasExistingData) {
      console.log('🆕 DEMO MODE: Initializing clean workspace...');
      workspaceState.initializeDemoData();
    } else {
      console.log('📂 DEMO MODE: Loading existing workspace data...');
    }
    
    console.log('✅ DEMO MODE: Workspace ready!');
    return true;
  } catch (error) {
    console.error('❌ DEMO MODE: Workspace initialization failed:', error);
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

      // 🎭 DEMO LOGIN - Always succeeds
      login: async (credentials) => {
        console.log('[DEMO AUTH] 🎭 Auto-logging in...');
        
        const demoUser: User = {
          id: 'demo-user-123',
          email: credentials.email || 'demo@cyrenza.com',
          name: 'Demo User',
          role: 'admin',
          avatar: undefined,
          department: 'Demo Department',
          permissions: [
            { resource: '*', actions: ['read', 'write', 'delete', 'admin'] }
          ],
          preferences: {
            theme: 'light',
            notifications: { email: true, push: true, desktop: true },
            dashboard: { layout: 'grid', widgets: [] }
          },
          createdAt: new Date(),
          lastActive: new Date()
        };
        
        set({ 
          user: demoUser, 
          token: 'demo-token-123',
          isAuthenticated: true, 
          loading: false, 
          error: null,
          workspaceReady: true
        });
        
        setTimeout(async () => {
          try {
            await initializeAllStores();
          } catch (error) {
            console.error('[DEMO AUTH] Workspace init failed:', error);
          }
        }, 0);
      },

      // 🎭 DEMO REGISTER - Always succeeds
      register: async (data) => {
        console.log('[DEMO AUTH] 🎭 Auto-registering...');
        
        const demoUser: User = {
          id: 'demo-user-123',
          email: data.email,
          name: data.name,
          role: 'admin',
          avatar: undefined,
          department: data.company || 'Demo Department',
          permissions: [
            { resource: '*', actions: ['read', 'write', 'delete', 'admin'] }
          ],
          preferences: {
            theme: 'light',
            notifications: { email: true, push: true, desktop: true },
            dashboard: { layout: 'grid', widgets: [] }
          },
          createdAt: new Date(),
          lastActive: new Date()
        };
        
        set({ 
          user: demoUser, 
          token: 'demo-token-123',
          isAuthenticated: true, 
          loading: false, 
          error: null,
          workspaceReady: true
        });
        
        setTimeout(async () => {
          try {
            await initializeAllStores();
          } catch (error) {
            console.error('[DEMO AUTH] Workspace init failed:', error);
          }
        }, 0);
      },

      // 🎭 OAuth - Just logs in
      loginWithGoogle: async () => {
        console.log('[DEMO AUTH] 🎭 Google OAuth bypassed - auto-login');
        const demoUser: User = {
          id: 'demo-google-user',
          email: 'demo@google.com',
          name: 'Demo Google User',
          role: 'admin',
          avatar: undefined,
          department: 'Demo Department',
          permissions: [{ resource: '*', actions: ['read', 'write', 'delete', 'admin'] }],
          preferences: {
            theme: 'light',
            notifications: { email: true, push: true, desktop: true },
            dashboard: { layout: 'grid', widgets: [] }
          },
          createdAt: new Date(),
          lastActive: new Date()
        };
        
        set({ user: demoUser, token: 'demo-google-token', isAuthenticated: true, workspaceReady: true });
        await initializeAllStores();
      },

      loginWithApple: async () => {
        console.log('[DEMO AUTH] 🎭 Apple OAuth bypassed - auto-login');
        const demoUser: User = {
          id: 'demo-apple-user',
          email: 'demo@apple.com',
          name: 'Demo Apple User',
          role: 'admin',
          avatar: undefined,
          department: 'Demo Department',
          permissions: [{ resource: '*', actions: ['read', 'write', 'delete', 'admin'] }],
          preferences: {
            theme: 'light',
            notifications: { email: true, push: true, desktop: true },
            dashboard: { layout: 'grid', widgets: [] }
          },
          createdAt: new Date(),
          lastActive: new Date()
        };
        
        set({ user: demoUser, token: 'demo-apple-token', isAuthenticated: true, workspaceReady: true });
        await initializeAllStores();
      },

      loginWithMicrosoft: async () => {
        console.log('[DEMO AUTH] 🎭 Microsoft OAuth bypassed - auto-login');
        const demoUser: User = {
          id: 'demo-ms-user',
          email: 'demo@microsoft.com',
          name: 'Demo Microsoft User',
          role: 'admin',
          avatar: undefined,
          department: 'Demo Department',
          permissions: [{ resource: '*', actions: ['read', 'write', 'delete', 'admin'] }],
          preferences: {
            theme: 'light',
            notifications: { email: true, push: true, desktop: true },
            dashboard: { layout: 'grid', widgets: [] }
          },
          createdAt: new Date(),
          lastActive: new Date()
        };
        
        set({ user: demoUser, token: 'demo-ms-token', isAuthenticated: true, workspaceReady: true });
        await initializeAllStores();
      },

      // 🎭 DEMO LOGOUT
      logout: async () => {
        console.log('[DEMO AUTH] 🎭 Logging out...');
        set({ 
          user: null, 
          token: null, 
          isAuthenticated: false, 
          loading: false,
          workspaceReady: false 
        });
      },

      // 🎭 AUTO-LOGIN ON INIT
      initializeAuth: async () => {
        console.log('[DEMO AUTH] 🎭 AUTO-LOGIN: Logging in automatically...');
        
        const demoUser: User = {
          id: 'demo-auto-user',
          email: 'demo@cyrenza.com',
          name: 'Demo User (Auto-Login)',
          role: 'admin',
          avatar: undefined,
          department: 'Demo Department',
          permissions: [
            { resource: '*', actions: ['read', 'write', 'delete', 'admin'] }
          ],
          preferences: {
            theme: 'light',
            notifications: { email: true, push: true, desktop: true },
            dashboard: { layout: 'grid', widgets: [] }
          },
          createdAt: new Date(),
          lastActive: new Date()
        };
        
        set({ 
          user: demoUser, 
          token: 'demo-auto-token',
          isAuthenticated: true, 
          loading: false,
          workspaceReady: true
        });
        
        setTimeout(async () => {
          try {
            await initializeAllStores();
            console.log('[DEMO AUTH] ✅ Auto-login complete - Workspace ready!');
          } catch (error) {
            console.error('[DEMO AUTH] Workspace init failed:', error);
          }
        }, 0);
      },

      clearError: () => set({ error: null }),

      updateUser: (updates) =>
        set((state) => ({
          user: state.user ? { ...state.user, ...updates } : null,
        })),
    }),
    {
      name: 'cyrenza-demo-auth-storage',
    }
  )
);
