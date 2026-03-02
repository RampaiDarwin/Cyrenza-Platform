/**
 * Mock Data Types
 * Shared type definitions for mock data generators.
 * These mirror the shapes the admin pages expect from the API.
 */

export interface MockUser {
  id: string;
  email: string;
  full_name: string;
  organization: string;
  role: string;
  subscription_tier: 'free' | 'business' | 'professional' | 'enterprise';
  created_at: string;
  is_active: boolean;
  last_login?: string;
}

export interface MockTenant {
  tenant_id: string;
  tenant_name: string;
  created_at: string;
  status: 'active' | 'suspended' | 'pending';
  user_count: number;
  plan: 'enterprise' | 'professional';
  admin_email: string;
  storage_used_gb: number;
}

export interface MockActivity {
  id: string;
  action: string;
  description: string;
  user_email: string;
  created_at: string;
  type: 'user' | 'tenant' | 'system' | 'security';
}

export interface MockOverviewStats {
  total_users: number;
  active_tenants: number;
  new_users_today: number;
  mrr: number;
}

export interface MockUsageAnalytics {
  api_requests: number;
  ai_tokens: number;
  active_users: number;
  revenue: number;
  daily_breakdown: { date: string; requests: number; tokens: number }[];
  top_agents: { name: string; requests: number }[];
}
