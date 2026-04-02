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
 *   devLogin() → POST /v1/auth/login (dev@cyrenza.com) → real JWT from backend
 *   Requires: make db-seed-dev (one-time), backend running
 */

import { create } from 'zustand';
import { persist, devtools } from 'zustand/middleware';
import { authApi, workspacesApi } from '@/lib/api';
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

          if (typeof window !== 'undefined') {
            const isDev = process.env.NODE_ENV === 'development';
            if (isDev) {
              // Dev mode: no Auth0 — just reload to trigger fresh devLogin
              window.location.href = '/';
            } else {
              // Production: redirect to Auth0 logout (clears session + cookie)
              window.location.href = '/auth/logout';
            }
          }
        },

        // =====================================================================
        // DEV AUTH (Development Only)
        // =====================================================================

        devLogin: async () => {
          const isDev = process.env.NODE_ENV === 'development';
          if (!isDev) {
            console.warn('[AuthStore] devLogin only works in dev mode');
            return false;
          }

          try {
            // Clear any stale tokens first — prevents the interceptor from attempting
            // a refresh with an expired refresh token (which fires auth:logout and
            // races with the fresh login below).
            // Use the setter to clear BOTH localStorage and in-memory module variable.
            clearTokens();
            setTenantId(null);
            setWorkspaceId(null);

            // Real backend login — requires `make db-seed-dev` first.
            // Backend returns { access_token, token_type, expires_in, refresh_token, user }
            // user shape: { id, email, tenant_id, workspace_id, roles, tier }
            const devEmail = process.env.NEXT_PUBLIC_DEV_EMAIL || 'dev@cyrenza.com';
            const devPassword = process.env.NEXT_PUBLIC_DEV_PASSWORD;
            if (!devPassword) {
              console.error('[AuthStore] NEXT_PUBLIC_DEV_PASSWORD not set. Add it to .env.local for dev login.');
              set({ isAuthenticated: false, error: 'Dev credentials not configured. Set NEXT_PUBLIC_DEV_PASSWORD in .env.local' });
              return false;
            }
            const response = await authApi.login({
              email: devEmail,
              password: devPassword,
            });

            // authApi.login() already stores access_token via setAccessToken().
            // Store refresh token for the Cyrenza refresh flow if present.
            if (response.refresh_token) {
              localStorage.setItem('cyrenza_refresh_token', response.refresh_token);
              const expiresAt = Date.now() + response.expires_in * 1000;
              localStorage.setItem('cyrenza_token_expiry', expiresAt.toString());
            }

            // Use the user object from the response.
            // Backend returns flat shape { id, email, tenant_id, workspace_id, roles, tier }
            // which differs from the frontend User type — map what's available.
            const backendUser = (response as unknown as Record<string, unknown>).user as Record<string, unknown> | undefined;
            const tenantId = (backendUser?.tenant_id as string) || '';
            const loginWorkspaceId = (backendUser?.workspace_id as string) || '';
            const roles: string[] = (backendUser?.roles as string[]) || ['admin'];
            const userId = (backendUser?.id as string) || '';
            const email = (backendUser?.email as string) || 'dev@cyrenza.com';

            // Set tenant context immediately so workspace fetch is scoped correctly
            setTenantId(tenantId);

            // Always use the JWT's workspace_id as the active workspace.
            // The backend upload endpoint reads workspace from the JWT, NOT from the
            // X-Cy-Workspace header. If we switch to a different workspace here, uploads
            // go to the JWT's workspace but list queries go to the header's workspace,
            // making files invisible.
            const workspaceId = loginWorkspaceId;
            let workspaceIds: string[] = loginWorkspaceId ? [loginWorkspaceId] : [];
            try {
              const wsResponse = await workspacesApi.list();
              if (wsResponse.workspaces?.length > 0) {
                workspaceIds = wsResponse.workspaces.map(ws => ws.workspace_id);
                // Include the JWT workspace in the list even if backend didn't return it
                if (loginWorkspaceId && !workspaceIds.includes(loginWorkspaceId)) {
                  workspaceIds.unshift(loginWorkspaceId);
                }
              }
            } catch {
              // Workspace fetch failed — fall back to login response's workspace_id.
              console.warn('[AuthStore] Could not fetch workspaces, using login workspace_id');
              setAccessToken(response.access_token);
              setTenantId(tenantId);
            }

            setWorkspaceId(workspaceId);

            // Ensure the interceptor module has the token — this is the final
            // guarantee after any intermediate 401 handler may have cleared it.
            setAccessToken(response.access_token);

            set({
              user: {
                user_id: userId,
                email,
                name: email.split('@')[0] || 'Dev User',
                avatar_url: undefined,
                roles,
                scopes: ['read', 'write', 'agent:execute', 'agent:admin', 'workspace:manage', 'billing:read'],
                tenant_id: tenantId,
                workspaces: workspaceIds,
                default_workspace_id: workspaceId,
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
              },
              isAuthenticated: true,
              isLoading: false,
              accessToken: response.access_token,
              expiresAt: Date.now() + response.expires_in * 1000,
              currentTenantId: tenantId,
              currentWorkspaceId: workspaceId,
              error: null,
            });

            // Dev login successful
            eventBus.emit('auth:login', { userId });

            return true;
          } catch (error) {
            const err = error as { message?: string; status?: number; code?: string; response?: { data?: unknown } };
            const status = err.status;
            const message = err.message || 'Unknown error';
            const responseData = err.response?.data;
            const errorDetail = status
              ? `${status}: ${message}`
              : message;
            console.warn('[AuthStore] Dev login failed:', errorDetail, 'Response:', responseData, error);
            set({ isAuthenticated: false, error: errorDetail });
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
          clearTokens(); // clears access_token, refresh_token, workspace_id, tenant_id, etc.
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

// Listen for auth:user_updated from settings store (decoupled via eventBus)
eventBus.on('auth:user_updated', () => {
  useAuthStore.getState().fetchUser();
});
