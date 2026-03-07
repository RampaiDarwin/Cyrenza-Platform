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
   * NOTE: Backend does not have /billing/resume endpoint.
   * Resuming is handled via creating a new subscription.
   */
  async resumeSubscription(): Promise<Subscription> {
    // Re-create subscription as backend doesn't support resume
    throw new Error('Resume subscription is not available. Please create a new subscription.');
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
   * NOTE: Backend doesn't have /billing/invoices. Invoices are
   * accessible through the Paddle customer portal (getPortalUrl).
   * @deprecated Use getPortalUrl() for invoice access
   */
  async listInvoices(_page = 1, _pageSize = 20): Promise<{ invoices: Invoice[]; has_more: boolean }> {
    return { invoices: [], has_more: false };
  },

  /**
   * Download invoice PDF
   * @deprecated Use getPortalUrl() for invoice access
   */
  async downloadInvoice(_invoiceId: string): Promise<Blob> {
    throw new Error('Invoices are accessible through the billing portal. Use getPortalUrl().');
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
   * NOTE: Backend doesn't have /billing/plans — uses /billing/pricing instead.
   */
  async getPlans(): Promise<Plan[]> {
    const data = await get<{ tiers: PricingTier[] }>('/billing/pricing');
    // Map pricing tiers to Plan format for backward compatibility
    return data.tiers as unknown as Plan[];
  },

  // =========================================================================
  // PORTAL (OWNER only)
  // =========================================================================

  /**
   * Get Stripe/Paddle customer portal URL
   * @auth OWNER only
   */
  async getPortalUrl(returnUrl?: string): Promise<{ portal_url: string }> {
    return post('/billing/portal', { return_url: returnUrl });
  },

  // =========================================================================
  // PAYMENT METHODS
  // =========================================================================

  // =========================================================================
  // PAYMENT METHODS
  // NOTE: Backend uses Paddle for billing, not Stripe.
  // These payment method endpoints do NOT exist on the backend.
  // Payment methods are managed through the Paddle customer portal
  // accessible via getPortalUrl() above.
  // =========================================================================

  /**
   * List payment methods
   * @deprecated Use getPortalUrl() — payment methods managed via Paddle portal
   */
  async listPaymentMethods(): Promise<PaymentMethod[]> {
    return [];
  },

  /**
   * Add payment method
   * @deprecated Use getPortalUrl() — payment methods managed via Paddle portal
   */
  async addPaymentMethod(): Promise<{ client_secret: string }> {
    throw new Error('Payment methods are managed through the billing portal. Use getPortalUrl().');
  },

  /**
   * Confirm payment method
   * @deprecated Use getPortalUrl() — payment methods managed via Paddle portal
   */
  async confirmPaymentMethod(_paymentMethodId: string, _setDefault = true): Promise<PaymentMethod> {
    throw new Error('Payment methods are managed through the billing portal. Use getPortalUrl().');
  },

  /**
   * Set default payment method
   * @deprecated Use getPortalUrl() — payment methods managed via Paddle portal
   */
  async setDefaultPaymentMethod(_paymentMethodId: string): Promise<PaymentMethod> {
    throw new Error('Payment methods are managed through the billing portal. Use getPortalUrl().');
  },

  /**
   * Remove payment method
   * @deprecated Use getPortalUrl() — payment methods managed via Paddle portal
   */
  async removePaymentMethod(_paymentMethodId: string): Promise<void> {
    throw new Error('Payment methods are managed through the billing portal. Use getPortalUrl().');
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
