/**
 * Cyrenza Auth Store
 *
 * Manages authentication state, user session, and workspace context.
 * 
 * Auth Flow (Production):
 *   1. Auth0 handles login → sets session cookie
 *   2. Client calls exchangeToken() → server route → backend token/exchange
 *   3. Cyrenza JWT + refresh token stored client-side
 *   4. All API calls use Cyrenza JWT via interceptors
 *   5. Auto-refresh before 15-min expiry
 *   6. Logout: revoke Cyrenza token → Auth0 logout
 * 
 * Auth Flow (Dev):
 *   devLogin() → /v1/auth/dev-token → skip Auth0 entirely
 */

import { create } from 'zustand';
import { persist, devtools } from 'zustand/middleware';
import { authApi } from '@/lib/api';
import { setAccessToken, clearTokens, setTenantId, setWorkspaceId } from '@/lib/api/interceptors';
import { eventBus } from '@/lib/eventBus';
import {
  exchangeTokenForCyrenzaJWT,
  refreshCyrenzaToken,
  revokeCyrenzaToken,
  initializeTokenRefresh,
  hasCyrenzaSession,
} from '@/lib/auth/tokenExchange';
import type { AuthStore, AuthState, UserPreferences } from './types';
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

// Helper: map API user to store user shape
// Used for /v1/auth/me response — handles both field name variants
interface ApiUser {
  id?: string;
  user_id?: string;
  email: string;
  full_name?: string;
  first_name?: string | null;
  last_name?: string | null;
  avatar_url?: string | null;
  role?: string;
  roles?: string[];
  tenant_id: string;
  workspace_id?: string;
  workspaces?: string[];
  created_at?: string;
}

function mapApiUser(apiUser: ApiUser) {
  const userId = apiUser.user_id || apiUser.id || '';
  const name =
    apiUser.full_name ||
    [apiUser.first_name, apiUser.last_name].filter(Boolean).join(' ') ||
    apiUser.email?.split('@')[0] ||
    'User';
  const roles = apiUser.roles ?? (apiUser.role ? [apiUser.role] : ['user']);
  const workspaces =
    apiUser.workspaces ?? (apiUser.workspace_id ? [apiUser.workspace_id] : []);

  return {
    user_id: userId,
    email: apiUser.email,
    name,
    avatar_url: apiUser.avatar_url ?? undefined,
    roles,
    scopes: [],
    tenant_id: apiUser.tenant_id,
    workspaces,
    default_workspace_id: workspaces[0],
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
    created_at: apiUser.created_at || new Date().toISOString(),
  };
}

// Helper: map token exchange flat response to store user shape
function mapTokenExchangeUser(data: import('@/lib/auth/tokenExchange').TokenExchangeResponse) {
  const workspaces = data.workspace_id ? [data.workspace_id] : [];
  return {
    user_id: data.user_id,
    email: data.email || '',
    name: data.email?.split('@')[0] || 'User',
    avatar_url: undefined,
    roles: data.roles.length > 0 ? data.roles : ['user'],
    scopes: data.scopes,
    tenant_id: data.tenant_id,
    workspaces,
    default_workspace_id: data.workspace_id || workspaces[0],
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
}

export const useAuthStore = create<AuthStore>()(
  devtools(
    persist(
      (set, get) => ({
        ...initialState,

        // =====================================================================
        // AUTH0 TOKEN EXCHANGE (Production Flow)
        // =====================================================================

        /**
         * Exchange Auth0 session for Cyrenza JWT.
         * Called after Auth0 login completes (from callback or page mount).
         */
        exchangeToken: async () => {
          set({ isLoading: true, error: null });

          try {
            const data = await exchangeTokenForCyrenzaJWT();
            const user = mapTokenExchangeUser(data);

            set({
              user,
              isAuthenticated: true,
              isLoading: false,
              accessToken: data.access_token,
              expiresAt: Date.now() + data.expires_in * 1000,
              currentTenantId: data.tenant_id,
              currentWorkspaceId: data.workspace_id || user.workspaces[0],
              error: null,
            });

            eventBus.emit('auth:login', { userId: data.user_id });
          } catch (error) {
            set({ isLoading: false, error: (error as Error).message });
            throw error;
          }
        },

        // =====================================================================
        // TOKEN REFRESH
        // =====================================================================

        refreshToken: async () => {
          try {
            const data = await refreshCyrenzaToken();
            set({
              accessToken: data.access_token,
              expiresAt: Date.now() + data.expires_in * 1000,
            });
          } catch {
            get().reset();
          }
        },

        /**
         * Initialize session on app startup.
         * Checks for existing Cyrenza tokens and restarts refresh timer.
         * Even if fetchUser fails, we keep the session alive — tokens are still valid.
         */
        initSession: async () => {
          const hasSession = hasCyrenzaSession();

          if (hasSession) {
            initializeTokenRefresh();

            try {
              await get().fetchUser();
            } catch {
              // fetchUser failed (backend down, network error, etc.)
              // Don't reset — the Cyrenza JWT and refresh token are still valid.
              // The user data will be fetched on next successful API call.
              console.warn('[AuthStore] fetchUser failed during initSession, keeping session alive');
            }

            // Session is valid as long as tokens exist, regardless of fetchUser result
            return true;
          }

          return false;
        },

        // =====================================================================
        // LOGOUT (with Revoke)
        // =====================================================================

        logout: async () => {
          try {
            await revokeCyrenzaToken();
          } catch {
            // Ignore revoke errors — still proceed with cleanup
          } finally {
            clearTokens();
            set(initialState);
            eventBus.emit('auth:logout', { reason: 'user_initiated' });
          }

          // Redirect to Auth0 logout (clears Auth0 session + cookie)
          if (typeof window !== 'undefined') {
            window.location.href = '/auth/logout';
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
            // Generate JWT client-side with HS256 — no backend call needed.
            // Uses flat claims (tenant_id, workspace_id, etc.) that the backend expects.
            const { generateDevToken, DEV_USER } = await import('@/lib/auth/devToken');
            const token = await generateDevToken();

            // Store token + context headers for interceptors
            setAccessToken(token);
            setTenantId(DEV_USER.tenant_id);
            setWorkspaceId(DEV_USER.workspace_id);

            // Create dev user
            const devUser = {
              user_id: DEV_USER.user_id,
              email: DEV_USER.email,
              name: 'Dev User',
              avatar_url: undefined,
              roles: ['user', 'developer', 'admin'],
              scopes: ['*'],
              tenant_id: DEV_USER.tenant_id,
              workspaces: [DEV_USER.workspace_id],
              default_workspace_id: DEV_USER.workspace_id,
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
              accessToken: token,
              expiresAt: Date.now() + 7 * 24 * 60 * 60 * 1000, // 7 days
              currentTenantId: DEV_USER.tenant_id,
              currentWorkspaceId: DEV_USER.workspace_id,
              error: null,
            });

            console.log('🔧 [AuthStore] Dev mode: Auto-authenticated as', DEV_USER.email);
            eventBus.emit('auth:login', { userId: DEV_USER.user_id });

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
            const user = mapApiUser(apiUser as unknown as ApiUser);

            set({
              user,
              isAuthenticated: true,
              isLoading: false,
              currentTenantId: user.tenant_id,
              currentWorkspaceId: user.default_workspace_id || user.workspaces[0],
            });

            // Ensure context headers are set
            setTenantId(user.tenant_id);
            setWorkspaceId(user.default_workspace_id || user.workspaces[0]);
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
          // Also clear Cyrenza token storage
          if (typeof window !== 'undefined') {
            localStorage.removeItem('cyrenza_refresh_token');
            localStorage.removeItem('cyrenza_token_expiry');
          }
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
