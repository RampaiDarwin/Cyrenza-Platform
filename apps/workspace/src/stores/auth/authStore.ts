/**
 * Cyrenza Auth Store
 *
 * Manages authentication state, user session, and workspace context.
 * 
 * Auth Flow (Auth0):
 *   1. Auth0 handles login → sets session cookie
 *   2. Browser calls the same-origin BFF
 *   3. BFF obtains/refreshes the Auth0 API token server-side
 *   4. Backend resolves org_id + sub to authoritative Cyrenza rows
 * 
 * Auth Flow (Dev):
 *   devLogin() → POST /v1/auth/login (dev@cyrenza.com) → real JWT from backend
 *   Requires: make db-seed-dev (one-time), backend running
 */

import { create } from 'zustand';
import { persist, devtools } from 'zustand/middleware';
import { authApi, workspacesApi } from '@/lib/api';
import { setAccessToken, clearTokens, setTenantId, setWorkspaceId, waitForPendingRefresh } from '@/lib/api/interceptors';
import { eventBus } from '@/lib/eventBus';
import {
  refreshLocalToken,
  revokeLocalToken,
  restoreLocalSession,
} from '@/lib/auth/localSession';
import { isAuth0Mode, isDevAuthMode } from '@/lib/auth-mode';
import type { CyrenzaSessionUser } from '@/lib/auth/session';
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
// v4: GET /v1/users/me returns { user_id, email, username, role, profile: { first_name, last_name }, preferences }
function mapApiUser(apiUser: CyrenzaSessionUser) {
  const userId = apiUser.user_id || apiUser.id || '';

  // v4: profile is a nested dict; v3: first_name/last_name are top-level
  const firstName = apiUser.profile?.first_name ?? apiUser.first_name ?? '';
  const lastName = apiUser.profile?.last_name ?? apiUser.last_name ?? '';
  const name =
    apiUser.full_name ||
    apiUser.profile?.display_name ||
    [firstName, lastName].filter(Boolean).join(' ') ||
    apiUser.username ||
    apiUser.email?.split('@')[0] ||
    'User';

  // v4: single role string; v3: roles array
  const roles = apiUser.roles ?? (apiUser.role ? [apiUser.role] : ['user']);
  const workspaces =
    apiUser.workspaces ?? (apiUser.workspace_id ? [apiUser.workspace_id] : []);

  return {
    user_id: userId,
    email: apiUser.email,
    name,
    avatar_url: apiUser.profile?.avatar_url ?? apiUser.avatar_url ?? undefined,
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

export const useAuthStore = create<AuthStore>()(
  devtools(
    persist(
      (set, get) => ({
        ...initialState,

        hydrateAuth0User: (apiUser) => {
          const user = mapApiUser(apiUser);
          set({
            user,
            isAuthenticated: true,
            isLoading: false,
            currentTenantId: user.tenant_id,
            currentWorkspaceId: user.default_workspace_id || null,
            error: null,
          });
          setTenantId(user.tenant_id);
          setWorkspaceId(user.default_workspace_id || null);
        },

        // =====================================================================
        // AUTH0 SESSION HYDRATION
        // =====================================================================

        /**
         * Resolve the Auth0 session through the BFF. No bearer token enters
         * browser JavaScript.
         */
        initAuth0Session: async () => {
          set({ isLoading: true, error: null });

          try {
            await get().fetchUser();
            const user = get().user;
            if (!user) throw new Error('Cyrenza identity is not provisioned');
            set({ isLoading: false, error: null });
            eventBus.emit('auth:login', { userId: user.user_id });
          } catch (error) {
            set({ isLoading: false, error: (error as Error).message });
            throw error;
          }
        },

        // =====================================================================
        // TOKEN REFRESH
        // =====================================================================

        refreshToken: async () => {
          if (isAuth0Mode) {
            await get().fetchUser();
            return;
          }
          try {
            const data = await refreshLocalToken();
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
          if (isAuth0Mode) {
            try {
              await get().initAuth0Session();
              return true;
            } catch {
              return false;
            }
          }

          // Restore the session by refreshing via the httpOnly refresh cookie.
          // JS can't read the cookie, so "do we have a session?" becomes "does a
          // refresh succeed?". A clean logged-out state simply throws → false.
          let data;
          try {
            data = await restoreLocalSession();
          } catch {
            return false;
          }

          set({
            accessToken: data.access_token,
            expiresAt: Date.now() + data.expires_in * 1000,
            isAuthenticated: true,
          });

          try {
            await get().fetchUser();
          } catch {
            // fetchUser failed (backend down, network error, etc.) — keep the
            // session alive; the access token was just minted. User data loads
            // on the next successful API call.
            console.warn('[AuthStore] fetchUser failed during initSession, keeping session alive');
          }

          return true;
        },

        // =====================================================================
        // LOGOUT (with Revoke)
        // =====================================================================

        logout: async () => {
          try {
            if (isDevAuthMode) await revokeLocalToken();
          } finally {
            clearTokens();
            set(initialState);
            eventBus.emit('auth:logout', { reason: 'user_initiated' });
          }

          if (typeof window !== 'undefined') {
            if (isDevAuthMode) {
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
          if (!isDevAuthMode) {
            console.warn('[AuthStore] devLogin requires NEXT_PUBLIC_AUTH_MODE=dev');
            return false;
          }

          try {
            // Wait for any in-flight token refresh to complete before clearing
            await waitForPendingRefresh();

            // Clear stale tokens — prevents the interceptor from racing with fresh login
            clearTokens();
            setTenantId(null);
            setWorkspaceId(null);

            // Dev login via our server route — it reads dev creds SERVER-SIDE
            // (so the password is never bundled into client JS) and sets the
            // refresh token as an httpOnly cookie. Backend returns flat
            // { access_token, token_type, expires_in, user_id, tenant_id }.
            const devEmail = process.env.NEXT_PUBLIC_DEV_EMAIL || 'dev@cyrenza.com';
            const loginRes = await fetch('/api/auth/dev-login', {
              method: 'POST',
              credentials: 'include', // receive the httpOnly refresh cookie
            });
            if (!loginRes.ok) {
              const body = await loginRes.json().catch(() => ({}));
              const msg = body.error || 'Dev login failed';
              console.error('[AuthStore] Dev login route error:', msg, body.detail || '');
              set({ isAuthenticated: false, error: `${msg}${body.detail ? ` — ${body.detail}` : ''}` });
              return false;
            }
            const response = await loginRes.json();

            // Make the in-memory access token available to the interceptor.
            // The refresh token is in the httpOnly cookie — nothing to store here.
            setAccessToken(response.access_token);

            // v4: login returns flat { access_token, refresh_token, user_id, tenant_id }
            // Fetch full profile from /users/me for email, role, name.
            const resp = response as unknown as Record<string, unknown>;
            const tenantId = (resp.tenant_id as string) || '';
            let userId = (resp.user_id as string) || '';
            let email = devEmail;
            let roles: string[] = ['admin'];
            let userName = '';
            const loginWorkspaceId = '';

            // Fetch user profile for full details (non-blocking fallback)
            try {
              const profile = await authApi.me();
              userId = profile.id || userId;
              email = profile.email || email;
              roles = profile.role ? [profile.role] : roles;
              userName = profile.full_name || profile.first_name || '';
            } catch {
              console.warn('[AuthStore] Could not fetch user profile after login');
            }

            // Set tenant context immediately so workspace fetch is scoped correctly
            setTenantId(tenantId);

            // Fetch workspaces to get workspace IDs.
            // v4 login doesn't include workspace_id — we get it from the list.
            let workspaceId = loginWorkspaceId;
            let workspaceIds: string[] = loginWorkspaceId ? [loginWorkspaceId] : [];
            try {
              const wsResponse = await workspacesApi.list();
              if (wsResponse.workspaces?.length > 0) {
                workspaceIds = wsResponse.workspaces.map(ws => ws.workspace_id);
                // Use first workspace if login didn't provide one
                if (!workspaceId) {
                  // Prefer personal workspace
                  const personal = wsResponse.workspaces.find(ws => ws.is_personal);
                  workspaceId = personal?.workspace_id || workspaceIds[0];
                }
                // Include the JWT workspace in the list even if backend didn't return it
                if (workspaceId && !workspaceIds.includes(workspaceId)) {
                  workspaceIds.unshift(workspaceId);
                }
              }
            } catch (wsError) {
              // Workspace fetch failed — fall back to login response's workspace_id.
              console.warn('[AuthStore] Could not fetch workspaces, using login workspace_id', wsError);
              setAccessToken(response.access_token);
              setTenantId(tenantId);
              set({ error: 'Failed to load workspaces. Some features may be unavailable.' });
            }

            setWorkspaceId(workspaceId);

            // Ensure the interceptor module has the token — this is the final
            // guarantee after any intermediate 401 handler may have cleared it.
            setAccessToken(response.access_token);

            set({
              user: {
                user_id: userId,
                email,
                name: userName || email.split('@')[0] || 'Dev User',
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
            const user = mapApiUser(apiUser as unknown as CyrenzaSessionUser);
            const workspaceResponse = await workspacesApi.list();
            const workspaceIds = workspaceResponse.workspaces.map(
              (workspace) => workspace.workspace_id,
            );
            const personalWorkspace = workspaceResponse.workspaces.find(
              (workspace) => workspace.is_personal,
            );
            const defaultWorkspaceId =
              personalWorkspace?.workspace_id || workspaceIds[0];
            const hydratedUser = {
              ...user,
              workspaces: workspaceIds,
              default_workspace_id: defaultWorkspaceId,
            };

            set({
              user: hydratedUser,
              isAuthenticated: true,
              isLoading: false,
              currentTenantId: hydratedUser.tenant_id,
              currentWorkspaceId: defaultWorkspaceId,
            });

            setTenantId(hydratedUser.tenant_id);
            setWorkspaceId(defaultWorkspaceId);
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
