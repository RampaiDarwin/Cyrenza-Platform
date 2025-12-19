/**
 * React Query Hooks for User Management
 * 
 * Provides type-safe hooks for user CRUD operations with:
 * - Automatic caching and background refetching
 * - Optimistic updates for mutations
 * - Smart cache invalidation
 * - Optional polling for real-time updates
 */

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { adminApi, CreateUserRequest, UpdateUserRequest } from '../services/adminApi';
import { queryKeys, pollingIntervals } from '../lib/react-query';

// ==================== QUERIES ====================

/**
 * List users with pagination and filters
 * 
 * Features:
 * - Automatic caching (5 min stale time)
 * - Optional polling for real-time updates
 * - Search, filter by role, status, tenant
 * 
 * @param filters - Pagination and filter options
 * @param polling - Enable polling (default: false)
 * @returns Query result with users list
 * 
 * @example
 * ```tsx
 * const { data, isLoading } = useUserList({ page: 1, limit: 50 });
 * const users = data?.data || [];
 * const pagination = data?.pagination;
 * ```
 */
export function useUserList(
  filters: {
    page?: number;
    limit?: number;
    search?: string;
    role?: string;
    is_active?: boolean;
    tenant_id?: string;
  } = {},
  polling: boolean = false
) {
  return useQuery({
    queryKey: queryKeys.users.list(filters),
    queryFn: () => adminApi.listUsers(filters.page, filters.limit, {
      search: filters.search,
      role: filters.role,
      is_active: filters.is_active,
      tenant_id: filters.tenant_id,
    }),
    // Poll every 30 seconds if enabled
    refetchInterval: polling ? pollingIntervals.normal : false,
    // Keep data fresh for 5 minutes
    staleTime: 5 * 60 * 1000,
  });
}

/**
 * Get detailed user information
 * 
 * Features:
 * - Automatic caching (5 min stale time)
 * - Includes workspaces, token usage, last login
 * 
 * @param userId - User ID to fetch
 * @param enabled - Enable/disable query (default: true)
 * @returns Query result with user details
 * 
 * @example
 * ```tsx
 * const { data: user, isLoading } = useUserDetail('user_123');
 * console.log(user?.email, user?.subscription_tier);
 * ```
 */
export function useUserDetail(userId: string, enabled: boolean = true) {
  return useQuery({
    queryKey: queryKeys.users.detail(userId),
    queryFn: () => adminApi.getUser(userId),
    enabled: enabled && !!userId,
    staleTime: 5 * 60 * 1000,
  });
}

// ==================== MUTATIONS ====================

/**
 * Create new customer account (Sales-led provisioning)
 * 
 * Features:
 * - Automatic cache invalidation (refreshes user list)
 * - Returns login credentials for customer
 * 
 * @returns Mutation function and state
 * 
 * @example
 * ```tsx
 * const createUser = useCreateUser();
 * 
 * const handleSubmit = async (data) => {
 *   try {
 *     const result = await createUser.mutateAsync({
 *       email: 'john@acmecorp.com',
 *       password: 'GeneratedPassword123!',
 *       full_name: 'John Doe',
 *       workspace_name: 'Acme Corp',
 *       company_name: 'Acme Corporation',
 *       role: 'admin',
 *       subscription_tier: 'enterprise',
 *       monthly_token_limit: 999999999
 *     });
 *     
 *     console.log('User created:', result.user);
 *     console.log('Login URL:', result.login_instructions.login_url);
 *   } catch (error) {
 *     console.error('Failed to create user:', error);
 *   }
 * };
 * ```
 */
export function useCreateUser() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (userData: CreateUserRequest) => adminApi.createUser(userData),
    onSuccess: () => {
      // Invalidate all user lists to refresh data
      queryClient.invalidateQueries({ queryKey: queryKeys.users.lists() });
      queryClient.invalidateQueries({ queryKey: queryKeys.analytics.all });
    },
  });
}

/**
 * Update user details
 * 
 * Features:
 * - Optimistic updates (UI updates before server confirms)
 * - Automatic rollback on error
 * - Cache invalidation
 * 
 * @returns Mutation function and state
 * 
 * @example
 * ```tsx
 * const updateUser = useUpdateUser();
 * 
 * const handleUpdateTier = async (userId: string) => {
 *   await updateUser.mutateAsync({
 *     userId,
 *     updates: {
 *       subscription_tier: 'enterprise_plus',
 *       monthly_token_limit: 2000000000
 *     }
 *   });
 * };
 * ```
 */
export function useUpdateUser() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ userId, updates }: { userId: string; updates: Partial<UpdateUserRequest> }) =>
      adminApi.updateUser(userId, updates),
    onMutate: async ({ userId, updates }) => {
      // Cancel outgoing refetches
      await queryClient.cancelQueries({ queryKey: queryKeys.users.detail(userId) });

      // Snapshot previous value
      const previousUser = queryClient.getQueryData(queryKeys.users.detail(userId));

      // Optimistically update
      queryClient.setQueryData(queryKeys.users.detail(userId), (old: any) => ({
        ...old,
        data: { ...old?.data, ...updates },
      }));

      return { previousUser };
    },
    onError: (_error, { userId }, context) => {
      // Rollback on error
      if (context?.previousUser) {
        queryClient.setQueryData(queryKeys.users.detail(userId), context.previousUser);
      }
    },
    onSettled: (_data, _error, { userId }) => {
      // Refetch to ensure consistency
      queryClient.invalidateQueries({ queryKey: queryKeys.users.detail(userId) });
      queryClient.invalidateQueries({ queryKey: queryKeys.users.lists() });
    },
  });
}

/**
 * Delete user account (soft delete)
 * 
 * Features:
 * - Marks user as inactive
 * - Automatic cache invalidation
 * 
 * @returns Mutation function and state
 * 
 * @example
 * ```tsx
 * const deleteUser = useDeleteUser();
 * 
 * const handleDelete = async (userId: string) => {
 *   if (confirm('Are you sure you want to deactivate this user?')) {
 *     await deleteUser.mutateAsync(userId);
 *   }
 * };
 * ```
 */
export function useDeleteUser() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (userId: string) => adminApi.deleteUser(userId),
    onSuccess: (_data, userId) => {
      // Remove from cache
      queryClient.removeQueries({ queryKey: queryKeys.users.detail(userId) });
      // Refresh lists
      queryClient.invalidateQueries({ queryKey: queryKeys.users.lists() });
      queryClient.invalidateQueries({ queryKey: queryKeys.analytics.all });
    },
  });
}

/**
 * Reset user password (admin action)
 * 
 * Features:
 * - Admin can force password reset
 * - Returns success confirmation
 * 
 * @returns Mutation function and state
 * 
 * @example
 * ```tsx
 * const resetPassword = useResetUserPassword();
 * 
 * const handleReset = async (userId: string) => {
 *   const newPassword = generateSecurePassword();
 *   await resetPassword.mutateAsync({ userId, newPassword });
 *   // Show new password to admin to share with user
 * };
 * ```
 */
export function useResetUserPassword() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ userId, newPassword }: { userId: string; newPassword: string }) =>
      adminApi.resetUserPassword(userId, newPassword),
    onSuccess: () => {
      // Invalidate analytics (activity feed)
      queryClient.invalidateQueries({ queryKey: queryKeys.activity.all });
    },
  });
}
