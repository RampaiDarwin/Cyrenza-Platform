/**
 * Cyrenza Billing API (v4)
 *
 * v4 has a single endpoint: GET /billing/usage?workspace_id=...
 * Returns: { tenant_id, period_start, period_end, total_tokens, total_cost_usd,
 *            total_events, by_agent, by_model }
 *
 * All other billing endpoints (subscriptions, invoices, payment methods, plans)
 * are not available in v4.
 */

import { get } from './client';
import { getWorkspaceId } from './interceptors';
import type {
  Plan,
  Subscription,
  UsageSummary,
  UsageHistoryItem,
  Invoice,
  InvoicePreview,
  PaymentMethod,
  PricingTier,
  CreateSubscriptionRequest,
  RecordRunRequest,
  UpdateSeatsRequest,
  UpdateVerticalsRequest,
} from './types';

// =============================================================================
// FIELD MAPPING — v4 Backend → Frontend
// =============================================================================

/**
 * v4 /billing/usage returns:
 *   { tenant_id, period_start, period_end, total_tokens, total_cost_usd,
 *     total_events, by_agent: Record<string, { tokens, cost, events }>,
 *     by_model: Record<string, { tokens, cost, events }> }
 */
function mapUsage(raw: Record<string, unknown>): UsageSummary {
  const tier = (raw.usage_tier as UsageSummary['usage_tier']) ?? 'no_quota';
  return {
    period_start: (raw.period_start as string) ?? new Date().toISOString(),
    period_end: (raw.period_end as string) ?? new Date().toISOString(),
    runs_used: (raw.total_events as number) ?? (raw.runs_used as number) ?? 0,
    runs_limit: (raw.runs_included as number) ?? null,
    storage_used_bytes: 0,
    storage_limit_bytes: null,
    team_members: (raw.seats as number) ?? 0,
    team_members_limit: null,
    workspaces_used: 0,
    workspaces_limit: null,
    cost_to_date: (raw.total_cost_usd as number) ?? 0,
    projected_cost: 0,
    // 2026-05-11 — cost-transparency fields from /billing/usage.
    total_tokens: (raw.total_tokens as number) ?? 0,
    monthly_token_limit: (raw.monthly_token_limit as number) ?? 0,
    usage_percent: (raw.usage_percent as number) ?? 0,
    usage_tier: tier,
  };
}

// =============================================================================
// V4 STUB HELPER
// =============================================================================

function v4Stub(name: string): never {
  console.warn(`[v4] billingApi.${name} is not available in Cyrenza v4`);
  throw new Error(`[v4] ${name} endpoint removed`);
}

export const billingApi = {
  /**
   * Get current billing period usage.
   * v4: GET /billing/usage?workspace_id=...
   */
  async getUsage(): Promise<UsageSummary> {
    const wsId = getWorkspaceId();
    const params: Record<string, unknown> = {};
    if (wsId) params.workspace_id = wsId;
    const raw = await get<Record<string, unknown>>('/billing/usage', params);
    return mapUsage(raw);
  },

  // =========================================================================
  // STUBBED ENDPOINTS (not available in v4)
  // =========================================================================

  async getUsageHistory(_months?: number): Promise<UsageHistoryItem[]> {
    console.warn('[v4] Usage history not available');
    return [];
  },

  async getSubscription(): Promise<Subscription | null> {
    console.warn('[v4] Subscriptions not available');
    return null;
  },

  async createSubscription(_request: CreateSubscriptionRequest): Promise<{ subscription: Subscription; checkout_url?: string }> {
    return v4Stub('createSubscription');
  },

  async upgradeSubscription(_planId: string): Promise<Subscription> {
    return v4Stub('upgradeSubscription');
  },

  async cancelSubscription(_immediate?: boolean): Promise<Subscription> {
    return v4Stub('cancelSubscription');
  },

  async resumeSubscription(): Promise<Subscription> {
    return v4Stub('resumeSubscription');
  },

  async getInvoicePreview(): Promise<InvoicePreview> {
    return v4Stub('getInvoicePreview');
  },

  async listInvoices(): Promise<{ invoices: Invoice[]; has_more: boolean }> {
    console.warn('[v4] Invoices not available');
    return { invoices: [], has_more: false };
  },

  async downloadInvoice(_invoiceId: string): Promise<Blob> {
    return v4Stub('downloadInvoice');
  },

  async getPricing(): Promise<PricingTier[]> {
    console.warn('[v4] Pricing not available');
    return [];
  },

  async getPlans(): Promise<Plan[]> {
    console.warn('[v4] Plans not available');
    return [];
  },

  async getPortalUrl(_returnUrl?: string): Promise<{ portal_url: string }> {
    return v4Stub('getPortalUrl');
  },

  async listPaymentMethods(): Promise<PaymentMethod[]> {
    console.warn('[v4] Payment methods not available');
    return [];
  },

  async addPaymentMethod(): Promise<{ client_secret: string }> {
    return v4Stub('addPaymentMethod');
  },

  async confirmPaymentMethod(_sessionId: string): Promise<PaymentMethod> {
    return v4Stub('confirmPaymentMethod');
  },

  async setDefaultPaymentMethod(_paymentMethodId: string): Promise<PaymentMethod> {
    return v4Stub('setDefaultPaymentMethod');
  },

  async removePaymentMethod(_paymentMethodId: string): Promise<void> {
    return v4Stub('removePaymentMethod');
  },

  async adjustSeats(_request: UpdateSeatsRequest): Promise<Subscription> {
    return v4Stub('adjustSeats');
  },

  async addVerticals(_request: UpdateVerticalsRequest): Promise<Subscription> {
    return v4Stub('addVerticals');
  },

  async recordRun(_request: RecordRunRequest): Promise<{ run_id: string; tokens_used: number }> {
    return v4Stub('recordRun');
  },
};
