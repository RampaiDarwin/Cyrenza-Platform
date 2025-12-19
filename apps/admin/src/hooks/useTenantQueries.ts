/**
 * React Query Hooks for Tenant Management
 * 
 * Provides type-safe hooks for enterprise tenant operations with:
 * - Multi-tenancy support (isolated database schemas)
 * - Tenant creation, validation, backup, deletion
 * - Automatic caching and cache invalidation
 */

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { adminApi, CreateTenantRequest } from '../services/adminApi';
import { queryKeys, pollingIntervals } from '../lib/react-query';

// ==================== QUERIES ====================

/**
 * List all enterprise tenants
 * 
 * Features:
 * - Automatic caching (5 min stale time)
 * - Optional polling for real-time updates
 * - Filter by status (active/inactive)
 * 
 * @param filters - Pagination and filter options
 * @param polling - Enable polling (default: false)
 * @returns Query result with tenants list
 * 
 * @example
 * ```tsx
 * const { data, isLoading } = useTenantList({ page: 1, limit: 50 });
 * const tenants = data?.data || [];
 * ```
 */
export function useTenantList(
  filters: {
    page?: number;
    limit?: number;
    status?: string;
  } = {},
  polling: boolean = false
) {
  return useQuery({
    queryKey: queryKeys.tenants.list(filters),
    queryFn: () => adminApi.listTenants(filters.page, filters.limit, filters.status),
    // Poll every 30 seconds if enabled
    refetchInterval: polling ? pollingIntervals.normal : false,
    staleTime: 5 * 60 * 1000,
  });
}

/**
 * Get detailed tenant information
 * 
 * Features:
 * - Includes user count, storage, API usage
 * - Schema name and isolation details
 * 
 * @param tenantId - Tenant ID to fetch
 * @param enabled - Enable/disable query (default: true)
 * @returns Query result with tenant details
 * 
 * @example
 * ```tsx
 * const { data: tenant, isLoading } = useTenantDetail('acme_corp');
 * console.log(tenant?.schema_name); // tenant_acme_corp
 * console.log(tenant?.user_count); // 25
 * ```
 */
export function useTenantDetail(tenantId: string, enabled: boolean = true) {
  return useQuery({
    queryKey: queryKeys.tenants.detail(tenantId),
    queryFn: () => adminApi.getTenant(tenantId),
    enabled: enabled && !!tenantId,
    staleTime: 5 * 60 * 1000,
  });
}

/**
 * Validate tenant data isolation (security test)
 * 
 * Features:
 * - Tests schema isolation
 * - Verifies RLS policies
 * - Checks cross-tenant access blocking
 * - Manual trigger (not cached)
 * 
 * @param tenantId - Tenant ID to validate
 * @returns Query result with validation tests
 * 
 * @example
 * ```tsx
 * const { data, refetch, isLoading } = useTenantValidation('acme_corp', false);
 * 
 * const handleValidate = async () => {
 *   const result = await refetch();
 *   if (result.data?.all_tests_passed) {
 *     alert('Tenant isolation validated ✅');
 *   }
 * };
 * ```
 */
export function useTenantValidation(tenantId: string, enabled: boolean = false) {
  return useQuery({
    queryKey: queryKeys.tenants.validation(tenantId),
    queryFn: () => adminApi.validateTenantIsolation(tenantId),
    enabled: enabled && !!tenantId,
    // Don't cache validation results (always fresh)
    staleTime: 0,
    gcTime: 0,
  });
}

// ==================== MUTATIONS ====================

/**
 * Create enterprise tenant with isolated database schema
 * 
 * Features:
 * - Creates dedicated PostgreSQL schema
 * - Creates all 37 tables in isolated schema
 * - Sets up tenant metadata
 * - Enables full data isolation
 * 
 * @returns Mutation function and state
 * 
 * @example
 * ```tsx
 * const createTenant = useCreateTenant();
 * 
 * const handleSubmit = async (data) => {
 *   try {
 *     const result = await createTenant.mutateAsync({
 *       tenant_id: 'acme_corp',
 *       tenant_name: 'Acme Corporation',
 *       admin_email: 'admin@acmecorp.com',
 *       plan: 'enterprise'
 *     });
 *     
 *     console.log('Tenant created:', result.data.schema_name);
 *   } catch (error) {
 *     console.error('Failed to create tenant:', error);
 *   }
 * };
 * ```
 */
export function useCreateTenant() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (tenantData: CreateTenantRequest) => adminApi.createTenant(tenantData),
    onSuccess: () => {
      // Invalidate all tenant lists to refresh data
      queryClient.invalidateQueries({ queryKey: queryKeys.tenants.lists() });
      queryClient.invalidateQueries({ queryKey: queryKeys.analytics.all });
      queryClient.invalidateQueries({ queryKey: queryKeys.activity.all });
    },
  });
}

/**
 * Create encrypted backup of tenant data
 * 
 * Features:
 * - Exports all tenant data
 * - Encrypts backup file
 * - Stores in cloud storage
 * - Returns backup file details
 * 
 * @returns Mutation function and state
 * 
 * @example
 * ```tsx
 * const backupTenant = useBackupTenant();
 * 
 * const handleBackup = async (tenantId: string) => {
 *   try {
 *     const result = await backupTenant.mutateAsync(tenantId);
 *     console.log('Backup created:', result.data.backup_file);
 *     console.log('Size:', result.data.size_mb, 'MB');
 *   } catch (error) {
 *     console.error('Backup failed:', error);
 *   }
 * };
 * ```
 */
export function useBackupTenant() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (tenantId: string) => adminApi.backupTenant(tenantId),
    onSuccess: () => {
      // Log activity
      queryClient.invalidateQueries({ queryKey: queryKeys.activity.all });
    },
  });
}

/**
 * Delete tenant and ALL data (PERMANENT)
 * 
 * ⚠️ WARNING: This is PERMANENT deletion
 * - Drops entire PostgreSQL schema
 * - Deletes all tenant data
 * - Cannot be undone
 * - Requires confirmation
 * 
 * @returns Mutation function and state
 * 
 * @example
 * ```tsx
 * const deleteTenant = useDeleteTenant();
 * 
 * const handleDelete = async (tenantId: string) => {
 *   const confirmed = confirm(
 *     `⚠️ PERMANENT DELETION\n\n` +
 *     `This will delete tenant "${tenantId}" and ALL data.\n` +
 *     `This action CANNOT be undone.\n\n` +
 *     `Type the tenant ID to confirm: ${tenantId}`
 *   );
 *   
 *   if (confirmed) {
 *     const reason = prompt('Reason for deletion:');
 *     if (reason) {
 *       await deleteTenant.mutateAsync({ tenantId, reason });
 *     }
 *   }
 * };
 * ```
 */
export function useDeleteTenant() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ tenantId, reason }: { tenantId: string; reason: string }) =>
      adminApi.deleteTenant(tenantId, reason),
    onSuccess: (_data, { tenantId }) => {
      // Remove from cache
      queryClient.removeQueries({ queryKey: queryKeys.tenants.detail(tenantId) });
      queryClient.removeQueries({ queryKey: queryKeys.tenants.validation(tenantId) });
      // Refresh lists
      queryClient.invalidateQueries({ queryKey: queryKeys.tenants.lists() });
      queryClient.invalidateQueries({ queryKey: queryKeys.analytics.all });
      queryClient.invalidateQueries({ queryKey: queryKeys.activity.all });
    },
  });
}
