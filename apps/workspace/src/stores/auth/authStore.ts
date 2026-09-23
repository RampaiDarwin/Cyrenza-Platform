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
 */

import { create } from 'zustand';
import { persist, devtools } from 'zustand/middleware';
import { authApi } from '@/lib/api/auth';
import { workspacesApi } from '@/lib/api/workspaces';
import { resetApiClientState } from '@/lib/api/interceptors';
import { eventBus } from '@/lib/eventBus';
import type { CyrenzaSessionUser } from '@/lib/auth/session';
import type { UserProfileResponse } from '@/lib/api/auth';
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
  currentTenantId: null,
  currentWorkspaceId: null,
};

// =============================================================================
// STORE
// =============================================================================

// Helper: map API user to store user shape
// v4: GET /v1/users/me returns { user_id, email, username, role, profile: { first_name, last_name }, preferences }
function mapApiUser(apiUser: CyrenzaSessionUser | UserProfileResponse) {
  const sessionUser = apiUser as CyrenzaSessionUser;
  const userId = apiUser.user_id || sessionUser.id || '';

  // v4: profile is a nested dict; v3: first_name/last_name are top-level
  const profileFirstName = apiUser.profile?.first_name;
  const profileLastName = apiUser.profile?.last_name;
  const profileDisplayName = apiUser.profile?.display_name;
  const profileAvatarUrl = apiUser.profile?.avatar_url;
  const firstName = typeof profileFirstName === 'string'
    ? profileFirstName
    : sessionUser.first_name ?? '';
  const lastName = typeof profileLastName === 'string'
    ? profileLastName
    : sessionUser.last_name ?? '';
  const name =
    sessionUser.full_name ||
    (typeof profileDisplayName === 'string' ? profileDisplayName : '') ||
    [firstName, lastName].filter(Boolean).join(' ') ||
    apiUser.username ||
    apiUser.email?.split('@')[0] ||
    'User';

  // v4: single role string; v3: roles array
  const roles = sessionUser.roles ?? (apiUser.role ? [apiUser.role] : ['user']);
  const workspaces =
    sessionUser.workspaces ?? (sessionUser.workspace_id ? [sessionUser.workspace_id] : []);
  const rawPreferences = (
    (apiUser as UserProfileResponse).preferences || {}
  ) as Record<string, unknown>;
  const professionalPreferences = (
    rawPreferences.professional
    && typeof rawPreferences.professional === 'object'
      ? rawPreferences.professional
      : undefined
  ) as UserPreferences['professional'];

  return {
    user_id: userId,
    email: apiUser.email,
    name,
    avatar_url: typeof profileAvatarUrl === 'string'
      ? profileAvatarUrl
      : sessionUser.avatar_url ?? undefined,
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
      ...(professionalPreferences && { professional: professionalPreferences }),
    },
    created_at: apiUser.created_at || '',
  };
}

export const useAuthStore = create<AuthStore>()(
  devtools(
    persist(
      (set, get) => ({
        ...initialState,

        hydrateAuth0User: (apiUser) => {
          const user = mapApiUser(apiUser);
          const persistedWorkspaceId = get().currentWorkspaceId;
          const activeWorkspaceId = persistedWorkspaceId
            && user.workspaces.includes(persistedWorkspaceId)
            ? persistedWorkspaceId
            : user.default_workspace_id || null;
          set({
            user,
            isAuthenticated: true,
            isLoading: false,
            currentTenantId: user.tenant_id,
            currentWorkspaceId: activeWorkspaceId,
            error: null,
          });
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
        // SESSION REFRESH
        // =====================================================================

        refreshToken: async () => {
          await get().fetchUser();
        },

        /**
         * Initialize session on app startup.
         * Resolves the server-owned Auth0 session on application startup.
         */
        initSession: async () => {
          try {
            await get().initAuth0Session();
            return true;
          } catch {
            return false;
          }
        },

        // =====================================================================
        // LOGOUT
        // =====================================================================

        logout: async () => {
          resetApiClientState();
          set(initialState);
          eventBus.emit('auth:logout', { reason: 'user_initiated' });

          if (typeof window !== 'undefined') {
            window.location.assign(new URL('/auth/logout', window.location.origin).toString());
          }
        },

        // =====================================================================
        // USER ACTIONS
        // =====================================================================

        fetchUser: async () => {
          set({ isLoading: true });

          try {
            const apiUser = await authApi.me();
            const user = mapApiUser(apiUser);
            const workspaceResponse = await workspacesApi.list();
            const workspaceIds = workspaceResponse.workspaces.map(
              (workspace) => workspace.workspace_id,
            );
            const personalWorkspace = workspaceResponse.workspaces.find(
              (workspace) => workspace.is_personal,
            );
            const currentWorkspaceId = get().currentWorkspaceId;
            const defaultWorkspaceId = currentWorkspaceId
              && workspaceIds.includes(currentWorkspaceId)
              ? currentWorkspaceId
              : personalWorkspace?.workspace_id || workspaceIds[0];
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
            const updated = await authApi.updateProfile({
              preferences: { ...user.preferences, ...preferences },
            });
            const mapped = mapApiUser(updated);
            set({ user: { ...user, ...mapped, workspaces: user.workspaces } });
          } catch (error) {
            // Rollback on error
            set({ user });
            if (!isSilentError(error)) throw error;
          }
        },

        // =====================================================================
        // CONTEXT ACTIONS
        // =====================================================================

        setWorkspace: (workspaceId: string | null) => {
          if (get().currentWorkspaceId === workspaceId) {
            return;
          }
          set({ currentWorkspaceId: workspaceId });
          if (workspaceId) {
            eventBus.emit('workspace:changed', { workspaceId });
          }
        },

        // =====================================================================
        // STATE ACTIONS
        // =====================================================================

        setUser: (user) => set({ user, isAuthenticated: !!user }),
        setError: (error) => set({ error }),
        reset: () => {
          resetApiClientState();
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

// Keep the store synchronized with logout events emitted elsewhere.
if (typeof window !== 'undefined') {
  window.addEventListener('auth:logout', () => {
    useAuthStore.getState().reset();
  });
}

// Listen for auth:user_updated from settings store (decoupled via eventBus)
eventBus.on('auth:user_updated', () => {
  useAuthStore.getState().fetchUser();
});
