/**
 * Workspaces React Query Hooks
 * 
 * Data fetching hooks for workspace management and members.
 */

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { workspacesApi } from '@/lib/api';
import type {
  WorkspaceCreate,
  AddMemberRequest,
} from '@/lib/api/workspaces';

// =============================================================================
// QUERY KEYS
// =============================================================================

export const workspaceKeys = {
  all: ['workspaces'] as const,
  lists: () => [...workspaceKeys.all, 'list'] as const,
  list: (filters: { shared?: boolean }) => [...workspaceKeys.lists(), filters] as const,
  details: () => [...workspaceKeys.all, 'detail'] as const,
  detail: (id: string) => [...workspaceKeys.details(), id] as const,
  members: (id: string) => [...workspaceKeys.all, 'members', id] as const,
};

// =============================================================================
// QUERIES
// =============================================================================

/**
 * List workspaces
 */
export function useWorkspaces(options?: { shared?: boolean }) {
  return useQuery({
    queryKey: workspaceKeys.list(options || {}),
    queryFn: () => workspacesApi.list(options),
  });
}

/**
 * Get workspace details
 */
export function useWorkspace(workspaceId: string) {
  return useQuery({
    queryKey: workspaceKeys.detail(workspaceId),
    queryFn: () => workspacesApi.get(workspaceId),
    enabled: !!workspaceId,
  });
}

/**
 * List workspace members
 */
export function useWorkspaceMembers(workspaceId: string) {
  return useQuery({
    queryKey: workspaceKeys.members(workspaceId),
    queryFn: () => workspacesApi.getMembers(workspaceId),
    enabled: !!workspaceId,
  });
}

// =============================================================================
// MUTATIONS
// =============================================================================

/**
 * Create a new workspace
 */
export function useCreateWorkspace() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: WorkspaceCreate) => workspacesApi.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: workspaceKeys.lists() });
    },
  });
}

// =============================================================================
// MEMBER MUTATIONS
// =============================================================================

/**
 * Add member to workspace
 */
export function useAddWorkspaceMember() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ workspaceId, data }: { workspaceId: string; data: AddMemberRequest }) =>
      workspacesApi.addMember(workspaceId, data),
    onSuccess: (_, { workspaceId }) => {
      queryClient.invalidateQueries({ queryKey: workspaceKeys.members(workspaceId) });
      queryClient.invalidateQueries({ queryKey: workspaceKeys.detail(workspaceId) });
    },
  });
}
