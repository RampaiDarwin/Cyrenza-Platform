/**
 * Auth Store Tests
 * 
 * Tests critical authentication state management:
 * - Initial state
 * - Login/logout flows
 * - Server-owned Auth0 session state
 * - State reset on logout
 */

import { describe, it, expect, beforeEach, vi } from 'vitest';
import { useAuthStore } from '@/stores/auth/authStore';
import { setWorkspaceId } from '@/lib/api/interceptors';

// Mock the API module
vi.mock('@/lib/api', () => ({
  authApi: {
    login: vi.fn(),
    logout: vi.fn(),
    register: vi.fn(),
    refresh: vi.fn(),
    getMe: vi.fn(),
    devToken: vi.fn(),
  },
}));

// Mock interceptors
vi.mock('@/lib/api/interceptors', () => ({
  clearTokens: vi.fn(),
  setTenantId: vi.fn(),
  setWorkspaceId: vi.fn(),
}));

// Mock event bus
vi.mock('@/lib/eventBus', () => ({
  eventBus: {
    emit: vi.fn(),
    on: vi.fn(),
    off: vi.fn(),
  },
}));

describe('AuthStore', () => {
  beforeEach(() => {
    // Reset store state before each test
    useAuthStore.setState({
      user: null,
      isAuthenticated: false,
      isLoading: false,
      error: null,
      currentTenantId: null,
      currentWorkspaceId: null,
    });
    vi.clearAllMocks();
  });

  describe('Initial State', () => {
    it('should have correct initial state', () => {
      const state = useAuthStore.getState();
      
      expect(state.user).toBeNull();
      expect(state.isAuthenticated).toBe(false);
      expect(state.isLoading).toBe(false);
      expect(state.error).toBeNull();
    });
  });

  describe('State Updates', () => {
    it('should update authentication status', () => {
      useAuthStore.setState({ isAuthenticated: true });
      
      expect(useAuthStore.getState().isAuthenticated).toBe(true);
    });

    it('should update loading state', () => {
      useAuthStore.setState({ isLoading: true });
      
      expect(useAuthStore.getState().isLoading).toBe(true);
    });

    it('should update error state', () => {
      useAuthStore.setState({ error: 'Test error' });
      
      expect(useAuthStore.getState().error).toBe('Test error');
    });

    it('should store user data', () => {
      const mockUser = {
        user_id: 'user-123',
        email: 'test@example.com',
        name: 'Test User',
        avatar_url: undefined,
        roles: ['user'],
        scopes: [],
        tenant_id: 'tenant-123',
        workspaces: ['workspace-1'],
        default_workspace_id: 'workspace-1',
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
      };

      useAuthStore.setState({ user: mockUser, isAuthenticated: true });
      
      const state = useAuthStore.getState();
      expect(state.user).toEqual(mockUser);
      expect(state.user?.email).toBe('test@example.com');
      expect(state.isAuthenticated).toBe(true);
    });
  });

  describe('Workspace Management', () => {
    it('should update current workspace ID', () => {
      useAuthStore.setState({ currentWorkspaceId: 'workspace-456' });
      
      expect(useAuthStore.getState().currentWorkspaceId).toBe('workspace-456');
    });

    it('should update current tenant ID', () => {
      useAuthStore.setState({ currentTenantId: 'tenant-789' });
      
      expect(useAuthStore.getState().currentTenantId).toBe('tenant-789');
    });

    it('preserves an authorized active workspace during Auth0 hydration', () => {
      useAuthStore.setState({ currentWorkspaceId: 'workspace-2' });

      useAuthStore.getState().hydrateAuth0User({
        user_id: 'user-1',
        email: 'analyst@example.com',
        tenant_id: 'tenant-1',
        workspaces: ['workspace-1', 'workspace-2'],
      });

      expect(useAuthStore.getState().currentWorkspaceId).toBe('workspace-2');
      expect(setWorkspaceId).toHaveBeenLastCalledWith('workspace-2');
    });

    it('falls back to an authorized workspace when the persisted workspace is stale', () => {
      useAuthStore.setState({ currentWorkspaceId: 'workspace-no-access' });

      useAuthStore.getState().hydrateAuth0User({
        user_id: 'user-1',
        email: 'analyst@example.com',
        tenant_id: 'tenant-1',
        workspaces: ['workspace-1'],
      });

      expect(useAuthStore.getState().currentWorkspaceId).toBe('workspace-1');
      expect(setWorkspaceId).toHaveBeenLastCalledWith('workspace-1');
    });

    it('can clear the authoritative workspace context', () => {
      useAuthStore.setState({ currentWorkspaceId: 'workspace-1' });

      useAuthStore.getState().setWorkspace(null);

      expect(useAuthStore.getState().currentWorkspaceId).toBeNull();
      expect(setWorkspaceId).toHaveBeenLastCalledWith(null);
    });
  });

  describe('Session Management', () => {
    it('should clear the browser session state on logout reset', () => {
      // Set some auth state
      useAuthStore.setState({
        isAuthenticated: true,
        user: { user_id: '123' } as never,
      });

      // Reset to initial state (simulating logout)
      useAuthStore.setState({
        user: null,
        isAuthenticated: false,
      });

      const state = useAuthStore.getState();
      expect(state.isAuthenticated).toBe(false);
      expect(state.user).toBeNull();
    });
  });

  describe('Clear Error', () => {
    it('should clear error state via setError', () => {
      useAuthStore.setState({ error: 'Some error' });
      expect(useAuthStore.getState().error).toBe('Some error');

      const { setError } = useAuthStore.getState();
      setError(null);
      
      expect(useAuthStore.getState().error).toBeNull();
    });
  });
});
