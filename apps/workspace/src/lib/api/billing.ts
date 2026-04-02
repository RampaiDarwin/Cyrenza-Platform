/**
 * Cyrenza Billing API
 * 
 * Subscription, usage, and payment endpoints.
 */

import { get, post } from './client';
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
// FIELD MAPPING — Backend → Frontend
// =============================================================================

/**
 * Backend /billing/usage shape:
 *   { subscription_id, tier, seats, period_start?, period_end?,
 *     runs_included, runs_used, runs_remaining, overage_runs,
 *     usage_percentage, is_over_limit }
 * Frontend UsageSummary shape:
 *   { period_start, period_end, runs_used, runs_limit, storage_used_bytes,
 *     storage_limit_bytes, team_members, team_members_limit,
 *     workspaces_used, workspaces_limit, cost_to_date, projected_cost }
 */
function mapUsage(raw: Record<string, unknown>): UsageSummary {
  return {
    period_start: (raw.period_start as string) ?? new Date().toISOString(),
    period_end: (raw.period_end as string) ?? new Date().toISOString(),
    runs_used: (raw.runs_used as number) ?? 0,
    runs_limit: (raw.runs_included as number) ?? null,
    // Storage not tracked by backend — default to 0
    storage_used_bytes: 0,
    storage_limit_bytes: null,
    // Seat count maps to team_members
    team_members: (raw.seats as number) ?? 0,
    team_members_limit: null,
    workspaces_used: 0,
    workspaces_limit: null,
    // Cost fields not available from this endpoint
    cost_to_date: 0,
    projected_cost: 0,
  };
}

/**
 * Backend /billing/plans item shape:
 *   { tier, name, description, base_fee_dollars, per_seat_dollars,
 *     min_seats, max_seats, runs_per_seat, storage_gb_included,
 *     features, is_popular, monthly_price_dollars, annual_price_dollars,
 *     runs_included, overage_rate_dollars }
 * Frontend Plan shape:
 *   { id, name, description, price_monthly, price_yearly, features,
 *     limits: { ai_tasks, storage_gb, team_members } }
 */
function mapPlan(raw: Record<string, unknown>): Plan {
  return {
    id: (raw.tier as string) ?? '',
    name: (raw.name as string) ?? '',
    description: (raw.description as string) ?? '',
    price_monthly: (raw.monthly_price_dollars as number) ?? (raw.base_fee_dollars as number) ?? 0,
    price_yearly: (raw.annual_price_dollars as number) ?? 0,
    features: (raw.features as string[]) ?? [],
    limits: {
      ai_tasks: (raw.runs_included as number) ?? null,
      storage_gb: (raw.storage_gb_included as number) ?? null,
      team_members: (raw.max_seats as number) ?? null,
    },
  };
}

/**
 * Backend /billing/invoices shape (single cost summary, not a list):
 *   { tier, billing_cycle, runs_included, runs_used, overage_runs,
 *     base_cost_dollars, overage_cost_dollars, total_dollars, due_date }
 * We synthesise a single Invoice from it so the UI at least renders something.
 */
function mapInvoiceSummaryToList(raw: Record<string, unknown>): Invoice[] {
  if (!raw || typeof raw !== 'object') return [];
  const total = (raw.total_dollars as number) ?? 0;
  if (total === 0 && !raw.due_date) return [];
  return [{
    id: 'current',
    amount: total,
    currency: 'USD',
    status: 'pending',
    invoice_date: new Date().toISOString(),
    due_date: raw.due_date as string | undefined,
  }];
}

export const billingApi = {
  // =========================================================================
  // USAGE (ADMIN, OWNER)
  // =========================================================================

  /**
   * Get current billing period usage
   * @auth ADMIN, OWNER
   */
  async getUsage(): Promise<UsageSummary> {
    const raw = await get<Record<string, unknown>>('/billing/usage');
    return mapUsage(raw);
  },

  /**
   * Get usage history
   * @auth ADMIN, OWNER
   * @param months Number of months of history (default 6)
   */
  async getUsageHistory(months = 6): Promise<UsageHistoryItem[]> {
    const data = await get<{ history: UsageHistoryItem[] }>('/billing/usage/history', { months });
    return data.history;
  },

  // =========================================================================
  // SUBSCRIPTION
  // =========================================================================

  /**
   * Get current subscription details
   * @auth ADMIN, OWNER
   */
  async getSubscription(): Promise<Subscription | null> {
    const data = await get<{ subscription: Subscription | null }>('/billing/subscription');
    return data.subscription;
  },

  /**
   * Create new subscription
   * @auth OWNER only
   */
  async createSubscription(request: CreateSubscriptionRequest): Promise<{
    subscription: Subscription;
    checkout_url?: string;
  }> {
    return post('/billing/subscription', request);
  },

  /**
   * Upgrade to higher tier
   * @auth OWNER only
   */
  async upgradeSubscription(planId: string): Promise<Subscription> {
    return post<Subscription>('/billing/subscription/upgrade', { plan_id: planId });
  },

  /**
   * Cancel subscription
   * @auth OWNER only
   * @param immediate If true, cancel immediately; otherwise cancel at period end
   */
  async cancelSubscription(immediate = false): Promise<Subscription> {
    return post<Subscription>('/billing/subscription/cancel', { immediate });
  },

  /**
   * Resume cancelled subscription
   * Backend: POST /v1/billing/resume
   * @auth OWNER only
   */
  async resumeSubscription(): Promise<Subscription> {
    return post<Subscription>('/billing/resume', {});
  },

  // =========================================================================
  // INVOICES
  // =========================================================================

  /**
   * Preview upcoming invoice
   * @auth ADMIN, OWNER
   */
  async getInvoicePreview(): Promise<InvoicePreview> {
    return get<InvoicePreview>('/billing/invoice/preview');
  },

  /**
   * List invoices
   * Backend: GET /v1/billing/invoices
   * @auth ADMIN, OWNER
   */
  async listInvoices(_page = 1, _pageSize = 20): Promise<{ invoices: Invoice[]; has_more: boolean }> {
    // Backend returns a single billing-cost summary object, not a paginated list.
    const raw = await get<Record<string, unknown>>('/billing/invoices');
    const invoices = mapInvoiceSummaryToList(raw);
    return { invoices, has_more: false };
  },

  /**
   * Download invoice PDF
   * @auth ADMIN, OWNER
   */
  async downloadInvoice(invoiceId: string): Promise<Blob> {
    const { download } = await import('./client');
    return download(`/billing/invoices/${invoiceId}/download`);
  },

  // =========================================================================
  // PRICING (PUBLIC)
  // =========================================================================

  /**
   * Get all pricing tiers
   * @auth Public
   */
  async getPricing(): Promise<PricingTier[]> {
    const data = await get<{ tiers: PricingTier[] }>('/billing/pricing');
    return data.tiers;
  },

  /**
   * Get available plans
   * Backend: GET /v1/billing/plans
   */
  async getPlans(): Promise<Plan[]> {
    // Backend returns the plans array directly (not wrapped in { plans: [] }).
    const raw = await get<unknown>('/billing/plans');
    const items: Record<string, unknown>[] = Array.isArray(raw) ? raw : [];
    return items.map(mapPlan);
  },

  // =========================================================================
  // PORTAL (OWNER only)
  // =========================================================================

  /**
   * Get Paddle customer portal URL
   * Backend: GET /v1/billing/portal
   * @auth OWNER only
   */
  async getPortalUrl(returnUrl?: string): Promise<{ portal_url: string }> {
    return get('/billing/portal', returnUrl ? { return_url: returnUrl } : undefined);
  },

  // =========================================================================
  // PAYMENT METHODS
  // Backend: /v1/billing/payment-methods/*
  // =========================================================================

  /**
   * List payment methods
   * Backend: GET /v1/billing/payment-methods
   */
  async listPaymentMethods(): Promise<PaymentMethod[]> {
    const data = await get<{ payment_methods: PaymentMethod[] }>('/billing/payment-methods');
    return data.payment_methods;
  },

  /**
   * Setup a new payment method
   * Backend: POST /v1/billing/payment-methods/setup
   */
  async addPaymentMethod(): Promise<{ client_secret: string }> {
    return post('/billing/payment-methods/setup', {});
  },

  /**
   * Confirm payment method after setup
   * Backend: POST /v1/billing/payment-methods/confirm
   * Body: { session_id: string (required), payment_method_id?: string }
   */
  async confirmPaymentMethod(sessionId: string, paymentMethodId?: string): Promise<PaymentMethod> {
    return post<PaymentMethod>('/billing/payment-methods/confirm', {
      session_id: sessionId,
      payment_method_id: paymentMethodId,
    });
  },

  /**
   * Set default payment method
   */
  async setDefaultPaymentMethod(paymentMethodId: string): Promise<PaymentMethod> {
    return post<PaymentMethod>(`/billing/payment-methods/${paymentMethodId}/default`, {});
  },

  /**
   * Remove payment method
   */
  async removePaymentMethod(paymentMethodId: string): Promise<void> {
    const { del } = await import('./client');
    return del(`/billing/payment-methods/${paymentMethodId}`);
  },

  // =========================================================================
  // SEAT MANAGEMENT
  // =========================================================================

  /**
   * Adjust number of seats
   * Backend: POST /v1/billing/subscription/seats
   * @auth OWNER only
   */
  async adjustSeats(request: UpdateSeatsRequest): Promise<Subscription> {
    return post<Subscription>('/billing/subscription/seats', request);
  },

  // =========================================================================
  // INDUSTRY VERTICALS
  // =========================================================================

  /**
   * Add industry verticals to subscription
   * Backend: POST /v1/billing/subscription/verticals
   * @auth OWNER only
   */
  async addVerticals(request: UpdateVerticalsRequest): Promise<Subscription> {
    return post<Subscription>('/billing/subscription/verticals', request);
  },

  // =========================================================================
  // AGENT RUNS
  // =========================================================================

  /**
   * Record an agent run for billing
   * Backend: POST /v1/billing/runs
   */
  async recordRun(request: RecordRunRequest): Promise<{ run_id: string; tokens_used: number }> {
    return post('/billing/runs', request);
  },
};
