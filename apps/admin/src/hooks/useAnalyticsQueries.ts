/**
 * React Query Hooks for Analytics & Monitoring
 * 
 * Provides type-safe hooks for admin dashboard analytics:
 * - Overview stats (users, tenants, revenue)
 * - Usage analytics (API calls, AI tokens)
 * - Activity feed (admin actions, system events)
 * - Smart polling for real-time updates
 */

import { useQuery, useQueryClient } from '@tanstack/react-query';
import { adminApi } from '../services/adminApi';
import { queryKeys, pollingIntervals } from '../lib/react-query';

// ==================== QUERIES ====================

/**
 * Dashboard overview stats
 * 
 * Features:
 * - Total/active users and tenants
 * - New users (today/week/month)
 * - API calls and AI tokens usage
 * - MRR, ARR, ARPU revenue metrics
 * - Smart polling (30s when enabled)
 * 
 * @param polling - Enable real-time polling (default: false)
 * @returns Query result with overview stats
 * 
 * @example
 * ```tsx
 * const { data: stats, isLoading } = useOverviewStats(true);
 * 
 * console.log('Total Users:', stats?.data.total_users);
 * console.log('Active Tenants:', stats?.data.active_tenants);
 * console.log('MRR:', stats?.data.mrr);
 * console.log('API Calls Today:', stats?.data.api_calls_today);
 * ```
 */
export function useOverviewStats(polling: boolean = false) {
  return useQuery({
    queryKey: queryKeys.analytics.overview(),
    queryFn: () => adminApi.getOverviewStats(),
    // Poll every 30 seconds if enabled (dashboard real-time updates)
    refetchInterval: polling ? pollingIntervals.normal : false,
    staleTime: 2 * 60 * 1000, // 2 minutes (fresher for dashboard)
  });
}

/**
 * Detailed usage analytics
 * 
 * Features:
 * - Total API calls and AI tokens for period
 * - Top users by usage
 * - Top AI employees by requests
 * - Daily usage breakdown
 * - Optional tenant filtering
 * 
 * @param period - Days to analyze (default: 30)
 * @param tenant_id - Optional tenant filter
 * @param polling - Enable real-time polling (default: false)
 * @returns Query result with usage analytics
 * 
 * @example
 * ```tsx
 * // Last 30 days, all tenants
 * const { data: usage } = useUsageAnalytics(30);
 * 
 * // Last 7 days, specific tenant
 * const { data: tenantUsage } = useUsageAnalytics(7, 'acme_corp');
 * 
 * console.log('Total API Calls:', usage?.data.total_api_calls);
 * console.log('Top Users:', usage?.data.top_users);
 * console.log('Top AI Employees:', usage?.data.top_ai_employees);
 * ```
 */
export function useUsageAnalytics(
  period: number = 30,
  tenant_id?: string,
  polling: boolean = false
) {
  return useQuery({
    queryKey: queryKeys.analytics.usage(period.toString(), tenant_id),
    queryFn: () => adminApi.getUsageAnalytics(period, tenant_id),
    refetchInterval: polling ? pollingIntervals.slow : false, // 60s for analytics
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
}

/**
 * Recent admin/system activity feed
 * 
 * Features:
 * - Recent admin actions (user created, tenant created, etc.)
 * - System events
 * - Actor, target, details, timestamp
 * - Optional action filtering
 * - Smart polling for real-time activity
 * 
 * @param limit - Number of activity records (default: 50)
 * @param action - Optional action filter
 * @param polling - Enable real-time polling (default: false)
 * @returns Query result with activity log
 * 
 * @example
 * ```tsx
 * // Recent 50 activities, all types
 * const { data: activity } = useActivityFeed(50, undefined, true);
 * 
 * // Only user creation events
 * const { data: userCreations } = useActivityFeed(20, 'user_created');
 * 
 * activity?.data.forEach(log => {
 *   console.log(`${log.action} by ${log.actor} at ${log.created_at}`);
 * });
 * ```
 */
export function useActivityFeed(
  limit: number = 50,
  action?: string,
  polling: boolean = false
) {
  return useQuery({
    queryKey: queryKeys.activity.feed({ limit, action }),
    queryFn: () => adminApi.getActivityFeed(limit, action),
    // Poll every 5 seconds for real-time activity updates
    refetchInterval: polling ? pollingIntervals.fast : false,
    staleTime: 1 * 60 * 1000, // 1 minute (fresher for activity feed)
  });
}

// ==================== DERIVED HOOKS ====================

/**
 * Top users by usage (derived from usage analytics)
 * 
 * Features:
 * - Extracts top users from usage analytics
 * - Sorted by API calls or AI tokens
 * - Convenient for top users table/chart
 * 
 * @param period - Days to analyze (default: 30)
 * @returns Query result with top users
 * 
 * @example
 * ```tsx
 * const { data: topUsers, isLoading } = useTopUsers(30);
 * 
 * topUsers?.forEach(user => {
 *   console.log(`${user.email}: ${user.api_calls} API calls`);
 * });
 * ```
 */
export function useTopUsers(period: number = 30) {
  const { data, ...rest } = useUsageAnalytics(period);
  
  return {
    data: data?.data?.top_users || [],
    ...rest,
  };
}

/**
 * Top AI employees by usage (derived from usage analytics)
 * 
 * Features:
 * - Extracts top AI employees from usage analytics
 * - Sorted by requests or tokens used
 * - Convenient for AI usage charts
 * 
 * @param period - Days to analyze (default: 30)
 * @returns Query result with top AI employees
 * 
 * @example
 * ```tsx
 * const { data: topAI, isLoading } = useTopAiEmployees(30);
 * 
 * topAI?.forEach(ai => {
 *   console.log(`${ai.agent_type}: ${ai.requests} requests`);
 * });
 * ```
 */
export function useTopAiEmployees(period: number = 30) {
  const { data, ...rest } = useUsageAnalytics(period);
  
  return {
    data: data?.data?.top_ai_employees || [],
    ...rest,
  };
}

/**
 * Daily usage breakdown (derived from usage analytics)
 * 
 * Features:
 * - Extracts daily usage from analytics
 * - Perfect for time-series charts
 * - API calls and AI tokens per day
 * 
 * @param period - Days to analyze (default: 30)
 * @returns Query result with daily breakdown
 * 
 * @example
 * ```tsx
 * const { data: dailyUsage } = useDailyUsage(30);
 * 
 * // Use with Recharts
 * <LineChart data={dailyUsage}>
 *   <Line dataKey="api_calls" stroke="#8884d8" />
 *   <Line dataKey="ai_tokens" stroke="#82ca9d" />
 * </LineChart>
 * ```
 */
export function useDailyUsage(period: number = 30) {
  const { data, ...rest } = useUsageAnalytics(period);
  
  return {
    data: data?.data?.daily_usage || [],
    ...rest,
  };
}

// ==================== MANUAL REFRESH ====================

/**
 * Manually refresh all analytics data
 * 
 * Use this to force refresh dashboard when needed
 * (e.g., after major admin action)
 * 
 * @example
 * ```tsx
 * const refreshAnalytics = useRefreshAnalytics();
 * 
 * const handleUserCreated = async () => {
 *   await createUser.mutateAsync(userData);
 *   refreshAnalytics(); // Force refresh dashboard
 * };
 * ```
 */
export function useRefreshAnalytics() {
  const queryClient = useQueryClient();
  
  return () => {
    queryClient.invalidateQueries({ queryKey: queryKeys.analytics.all });
    queryClient.invalidateQueries({ queryKey: queryKeys.activity.all });
  };
}
