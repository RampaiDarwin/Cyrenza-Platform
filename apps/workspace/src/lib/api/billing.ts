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

export const billingApi = {
  // =========================================================================
  // USAGE (ADMIN, OWNER)
  // =========================================================================

  /**
   * Get current billing period usage
   * @auth ADMIN, OWNER
   */
  async getUsage(): Promise<UsageSummary> {
    return get<UsageSummary>('/billing/usage');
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
  async listInvoices(page = 1, pageSize = 20): Promise<{ invoices: Invoice[]; has_more: boolean }> {
    return get('/billing/invoices', { page, page_size: pageSize });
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
    const data = await get<{ plans: Plan[] }>('/billing/plans');
    return data.plans;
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
