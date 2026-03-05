/**
 * Cyrenza Auth Store
 *
 * Manages authentication state, user session, and workspace context.
 */

import { create } from 'zustand';
import { persist, devtools } from 'zustand/middleware';
import { authApi } from '@/lib/api';
import { setAccessToken, clearTokens, setTenantId, setWorkspaceId } from '@/lib/api/interceptors';
import { eventBus } from '@/lib/eventBus';
import type { AuthStore, AuthState, LoginRequest, RegisterRequest, UserPreferences } from './types';
import { isSilentError } from '@/lib/api/errors';

// =============================================================================
// INITIAL STATE
// =============================================================================

const initialState: AuthState = {
  user: null,
  isAuthenticated: false,
  isLoading: false,
  error: null,
  accessToken: null,
  expiresAt: null,
  currentTenantId: null,
  currentWorkspaceId: null,
};

// =============================================================================
// STORE
// =============================================================================

export const useAuthStore = create<AuthStore>()(
  devtools(
    persist(
      (set, get) => ({
        ...initialState,

        // =====================================================================
        // AUTH ACTIONS
        // =====================================================================

        login: async (request: LoginRequest) => {
          set({ isLoading: true, error: null });

          try {
            const response = await authApi.login(request);

            const expiresAt = Date.now() + response.expires_in * 1000;

            // Map API user to store user format
            const user = {
              user_id: response.user.id,
              email: response.user.email,
              name: response.user.full_name,
              avatar_url: response.user.avatar_url,
              roles: [response.user.role],
              scopes: [],
              tenant_id: response.user.tenant_id,
              workspaces: response.user.workspaces,
              default_workspace_id: response.user.workspaces[0],
              preferences: {
                theme: 'system' as const,
                notification_settings: {
                  email_enabled: true,
                  push_enabled: true,
                  workflow_completed: true,
                  agent_mentions: true,
                },
                ui_settings: {
                  sidebar_collapsed: false,
                  chat_panel_width: 400,
                },
              },
              created_at: response.user.created_at,
            };

            set({
              user,
              isAuthenticated: true,
              isLoading: false,
              accessToken: response.access_token,
              expiresAt,
              currentTenantId: user.tenant_id,
              currentWorkspaceId: user.default_workspace_id || user.workspaces[0],
            });

            // Set context for API client
            setTenantId(user.tenant_id);
            setWorkspaceId(user.default_workspace_id || user.workspaces[0]);

            // Emit event for other stores
            eventBus.emit('auth:login', { userId: user.user_id });
          } catch (error) {
            set({ isLoading: false, error: (error as Error).message });
            if (!isSilentError(error)) throw error;
          }
        },

        register: async (request: RegisterRequest) => {
          set({ isLoading: true, error: null });

          try {
            await authApi.register({
              email: request.email,
              password: request.password,
              first_name: request.name.split(' ')[0],
              last_name: request.name.split(' ').slice(1).join(' ') || '',
              company: request.company_name,
            });
            set({ isLoading: false });
          } catch (error) {
            set({ isLoading: false, error: (error as Error).message });
            if (!isSilentError(error)) throw error;
          }
        },

        logout: async () => {
          try {
            await authApi.logout();
          } catch (error) {
            // Ignore logout errors, still clear state
            console.error('Logout error:', error);
          } finally {
            clearTokens();
            set(initialState);
            eventBus.emit('auth:logout', { reason: 'user_initiated' });
          }
        },

        refreshToken: async () => {
          const refreshToken = localStorage.getItem('refresh_token');
          if (!refreshToken) {
            get().logout();
            return;
          }

          try {
            const response = await authApi.refresh({ refresh_token: refreshToken });

            setAccessToken(response.access_token);
            set({
              accessToken: response.access_token,
              expiresAt: Date.now() + response.expires_in * 1000,
            });
          } catch {
            get().logout();
          }
        },

        // =====================================================================
        // DEV AUTH (Development Only)
        // =====================================================================

        devLogin: async () => {
          const isDev = process.env.NODE_ENV === 'development';
          const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';
          const isLocalBackend = apiUrl.includes('localhost') || apiUrl.includes('127.0.0.1');
          
          if (!isDev || !isLocalBackend) {
            console.warn('[AuthStore] devLogin only works in dev mode with a local backend');
            return false;
          }

          try {
            // Use AbortController for timeout
            const controller = new AbortController();
            const timeoutId = setTimeout(() => controller.abort(), 5000);
            
            const response = await fetch(`${apiUrl}/v1/auth/dev-token`, {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({}),
              signal: controller.signal,
            }).catch((err) => {
              // Handle network errors gracefully
              if (err.name === 'AbortError') {
                console.warn('[AuthStore] Dev token request timed out');
              } else {
                console.warn('[AuthStore] Network error - backend may not be running:', err.message);
              }
              return null;
            }).finally(() => {
              clearTimeout(timeoutId);
            });
            
            if (!response || !response.ok) {
              console.warn('[AuthStore] Dev token endpoint not available');
              return false;
            }

            const data = await response.json();

            // Store tokens using same mechanism as normal login
            setAccessToken(data.access_token);
            setTenantId(data.tenant_id);
            setWorkspaceId(data.workspace_id || 'dev-workspace-001');

            // Create dev user
            const devUser = {
              user_id: data.user_id,
              email: data.email || 'dev@cyrenza.com',
              name: 'Dev User',
              avatar_url: undefined,
              roles: data.roles || ['user', 'developer', 'admin'],
              scopes: ['*'],
              tenant_id: data.tenant_id,
              workspaces: [data.workspace_id || 'dev-workspace-001'],
              default_workspace_id: data.workspace_id || 'dev-workspace-001',
              preferences: {
                theme: 'system' as const,
                notification_settings: {
                  email_enabled: true,
                  push_enabled: true,
                  workflow_completed: true,
                  agent_mentions: true,
                },
                ui_settings: {
                  sidebar_collapsed: false,
                  chat_panel_width: 400,
                },
              },
              created_at: new Date().toISOString(),
            };

            set({
              user: devUser,
              isAuthenticated: true,
              isLoading: false,
              accessToken: data.access_token,
              expiresAt: Date.now() + (data.expires_in || 86400) * 1000,
              currentTenantId: data.tenant_id,
              currentWorkspaceId: data.workspace_id || 'dev-workspace-001',
              error: null,
            });

            console.log('🔧 [AuthStore] Dev mode: Auto-authenticated as', devUser.email);
            eventBus.emit('auth:login', { userId: devUser.user_id });

            return true;
          } catch (error) {
            console.warn('[AuthStore] Dev login failed:', error);
            return false;
          }
        },

        // =====================================================================
        // USER ACTIONS
        // =====================================================================

        fetchUser: async () => {
          set({ isLoading: true });

          try {
            const apiUser = await authApi.me();

            const user = {
              user_id: apiUser.id,
              email: apiUser.email,
              name: apiUser.full_name,
              avatar_url: apiUser.avatar_url,
              roles: [apiUser.role],
              scopes: [],
              tenant_id: apiUser.tenant_id,
              workspaces: apiUser.workspaces,
              default_workspace_id: apiUser.workspaces[0],
              preferences: {
                theme: 'system' as const,
                notification_settings: {
                  email_enabled: true,
                  push_enabled: true,
                  workflow_completed: true,
                  agent_mentions: true,
                },
                ui_settings: {
                  sidebar_collapsed: false,
                  chat_panel_width: 400,
                },
              },
              created_at: apiUser.created_at,
            };

            set({
              user,
              isAuthenticated: true,
              isLoading: false,
              currentTenantId: user.tenant_id,
              currentWorkspaceId: user.default_workspace_id || user.workspaces[0],
            });
          } catch (error) {
            set({ isLoading: false });
            if (!isSilentError(error)) throw error;
          }
        },

        updatePreferences: async (preferences: Partial<UserPreferences>) => {
          const { user } = get();
          if (!user) return;

          // Optimistic update
          set({
            user: {
              ...user,
              preferences: { ...user.preferences, ...preferences },
            },
          });

          try {
            // API call would go here when backend supports it
            // await userApi.updatePreferences(preferences);
          } catch (error) {
            // Rollback on error
            set({ user });
            if (!isSilentError(error)) throw error;
          }
        },

        // =====================================================================
        // CONTEXT ACTIONS
        // =====================================================================

        setWorkspace: (workspaceId: string) => {
          set({ currentWorkspaceId: workspaceId });
          setWorkspaceId(workspaceId);
          eventBus.emit('workspace:changed', { workspaceId });
        },

        // =====================================================================
        // STATE ACTIONS
        // =====================================================================

        setUser: (user) => set({ user, isAuthenticated: !!user }),
        setError: (error) => set({ error }),
        reset: () => {
          clearTokens();
          set(initialState);
        },
      }),
      {
        name: 'cyrenza-auth',
        partialize: (state) => ({
          user: state.user,
          isAuthenticated: state.isAuthenticated,
          currentTenantId: state.currentTenantId,
          currentWorkspaceId: state.currentWorkspaceId,
        }),
      }
    ),
    { name: 'AuthStore' }
  )
);

// =============================================================================
// SELECTORS
// =============================================================================

export const selectUser = (state: AuthStore) => state.user;
export const selectIsAuthenticated = (state: AuthStore) => state.isAuthenticated;
export const selectCurrentWorkspaceId = (state: AuthStore) => state.currentWorkspaceId;
export const selectUserRoles = (state: AuthStore) => state.user?.roles ?? [];
export const selectHasRole = (role: string) => (state: AuthStore) =>
  state.user?.roles.includes(role) ?? false;

// =============================================================================
// AUTH EVENT LISTENER
// =============================================================================

// Listen for auth:logout events from interceptors
if (typeof window !== 'undefined') {
  window.addEventListener('auth:logout', () => {
    useAuthStore.getState().reset();
  });
}
