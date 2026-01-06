/**
 * Billing Service
 * 
 * Handles usage tracking, billing, and subscription management.
 * 
 * Aligned with backend API contract:
 * - GET /billing/usage - Current period usage summary
 * - GET /billing/usage/breakdown - Detailed usage breakdown by category
 * - GET /billing/subscription - Current subscription details
 * - GET /billing/invoices - List invoices
 */

import { apiClient } from './api-client';

// ============================================================================
// Types - API Contract (snake_case as received from backend)
// ============================================================================

interface UsageAPI {
  period: {
    start: string;
    end: string;
  };
  tokens_used: number;
  api_calls: number;
  storage_gb: number;
  agent_runs: number;
  cost_estimate: number;
}

interface UsageBreakdownAPI {
  by_agent: Record<string, number>;
  by_model: Record<string, number>;
  by_day: Array<{
    date: string;
    tokens: number;
  }>;
}

interface SubscriptionAPI {
  plan: string;
  status: 'active' | 'trialing' | 'past_due' | 'canceled' | 'paused';
  current_period_end: string;
  limits: {
    tokens_per_month: number;
    storage_gb: number;
  };
}

interface InvoiceAPI {
  invoice_id: string;
  amount: number;
  currency: string;
  status: 'paid' | 'pending' | 'failed' | 'void';
  period_start: string;
  period_end: string;
  pdf_url?: string;
}

interface InvoicesResponse {
  invoices: InvoiceAPI[];
}

// ============================================================================
// Frontend Types (camelCase)
// ============================================================================

export interface UsageSummary {
  period: {
    start: string;
    end: string;
  };
  tokensUsed: number;
  apiCalls: number;
  storageGb: number;
  agentRuns: number;
  costEstimate: number;
}

export interface UsageBreakdown {
  byAgent: Record<string, number>;
  byModel: Record<string, number>;
  byDay: Array<{
    date: string;
    tokens: number;
  }>;
}

export interface Subscription {
  plan: string;
  planId: string;
  status: 'active' | 'trialing' | 'past_due' | 'canceled' | 'paused' | 'cancelled';
  currentPeriodEnd: string;
  cancelAtPeriodEnd: boolean;
  limits: {
    tokensPerMonth: number;
    storageGb: number;
  };
}

export interface Invoice {
  id: string;
  amount: number;
  currency: string;
  status: 'paid' | 'pending' | 'failed' | 'void';
  periodStart: string;
  periodEnd: string;
  pdfUrl?: string;
}

export interface Plan {
  id: string;
  name: string;
  price: number;
  interval: 'monthly' | 'yearly';
  features: string[];
  recommended?: boolean;
}

export interface PaymentMethod {
  id: string;
  type: 'card' | 'bank';
  brand: string;
  last4: string;
  expiryMonth?: number;
  expiryYear?: number;
  isDefault: boolean;
}

// ============================================================================
// Mappers
// ============================================================================

const mapUsageFromAPI = (usage: UsageAPI): UsageSummary => ({
  period: usage.period,
  tokensUsed: usage.tokens_used,
  apiCalls: usage.api_calls,
  storageGb: usage.storage_gb,
  agentRuns: usage.agent_runs,
  costEstimate: usage.cost_estimate
});

const mapBreakdownFromAPI = (breakdown: UsageBreakdownAPI): UsageBreakdown => ({
  byAgent: breakdown.by_agent,
  byModel: breakdown.by_model,
  byDay: breakdown.by_day
});

const mapSubscriptionFromAPI = (sub: SubscriptionAPI): Subscription => ({
  plan: sub.plan,
  planId: sub.plan, // Use plan as planId
  status: sub.status,
  currentPeriodEnd: sub.current_period_end,
  cancelAtPeriodEnd: false, // Default to false if not provided
  limits: {
    tokensPerMonth: sub.limits.tokens_per_month,
    storageGb: sub.limits.storage_gb
  }
});

const mapInvoiceFromAPI = (invoice: InvoiceAPI): Invoice => ({
  id: invoice.invoice_id,
  amount: invoice.amount,
  currency: invoice.currency,
  status: invoice.status,
  periodStart: invoice.period_start,
  periodEnd: invoice.period_end,
  pdfUrl: invoice.pdf_url
});

// ============================================================================
// Billing Service
// ============================================================================

export const billingService = {
  // ==========================================================================
  // Usage
  // ==========================================================================

  /**
   * Get current period usage summary
   * GET /billing/usage
   */
  async getUsage(period?: 'current_month'): Promise<UsageSummary> {
    const response = await apiClient.get<UsageAPI>('/billing/usage', {
      params: period ? { period } : undefined
    });
    return mapUsageFromAPI(response);
  },

  /**
   * Get detailed usage breakdown by category
   * GET /billing/usage/breakdown
   */
  async getUsageBreakdown(): Promise<UsageBreakdown> {
    const response = await apiClient.get<UsageBreakdownAPI>('/billing/usage/breakdown');
    return mapBreakdownFromAPI(response);
  },

  // ==========================================================================
  // Subscription
  // ==========================================================================

  /**
   * Get current subscription details
   * GET /billing/subscription
   */
  async getSubscription(): Promise<Subscription> {
    const response = await apiClient.get<SubscriptionAPI>('/billing/subscription');
    return mapSubscriptionFromAPI(response);
  },

  /**
   * Get all billing data at once (usage + subscription + invoices)
   * Convenience method that fetches all billing info
   */
  async getBillingData(): Promise<{
    usage: UsageSummary;
    subscription: Subscription;
    invoices: Invoice[];
    plans: Plan[];
    paymentMethods: PaymentMethod[];
  }> {
    const [usage, subscription, invoices] = await Promise.all([
      this.getUsage(),
      this.getSubscription(),
      this.listInvoices(),
    ]);
    // Plans and payment methods would come from backend, return empty for now
    return { usage, subscription, invoices, plans: [], paymentMethods: [] };
  },

  // ==========================================================================
  // Plan Management
  // ==========================================================================

  /**
   * Update subscription plan
   * POST /billing/subscription/plan
   */
  async updatePlan(planId: string): Promise<void> {
    await apiClient.post('/billing/subscription/plan', { plan_id: planId });
  },

  /**
   * Cancel subscription
   * POST /billing/subscription/cancel
   */
  async cancelSubscription(): Promise<void> {
    await apiClient.post('/billing/subscription/cancel', {});
  },

  // ==========================================================================
  // Payment Methods
  // ==========================================================================

  /**
   * Add payment method
   * POST /billing/payment-methods
   */
  async addPaymentMethod(data: { type: 'card'; cardNumber: string; expiry: string; cvc: string; name: string }): Promise<void> {
    await apiClient.post('/billing/payment-methods', {
      type: data.type,
      card_number: data.cardNumber,
      expiry: data.expiry,
      cvc: data.cvc,
      name: data.name,
    });
  },

  /**
   * Remove payment method
   * DELETE /billing/payment-methods/:id
   */
  async removePaymentMethod(methodId: string): Promise<void> {
    await apiClient.delete(`/billing/payment-methods/${methodId}`);
  },

  /**
   * Set default payment method
   * POST /billing/payment-methods/:id/default
   */
  async setDefaultPaymentMethod(methodId: string): Promise<void> {
    await apiClient.post(`/billing/payment-methods/${methodId}/default`, {});
  },

  // ==========================================================================
  // Invoices
  // ==========================================================================

  /**
   * List all invoices
   * GET /billing/invoices
   */
  async listInvoices(): Promise<Invoice[]> {
    const response = await apiClient.get<InvoicesResponse>('/billing/invoices');
    return response.invoices.map(mapInvoiceFromAPI);
  },

  /**
   * Download invoice PDF by opening its URL
   */
  async downloadInvoice(invoiceId: string): Promise<void> {
    // Fetch invoice list to get the PDF URL
    const invoices = await this.listInvoices();
    const invoice = invoices.find(inv => inv.id === invoiceId);
    if (invoice?.pdfUrl) {
      window.open(invoice.pdfUrl, '_blank');
    }
  },

  // ==========================================================================
  // Helpers
  // ==========================================================================

  /**
   * Format cost for display
   */
  formatCost(amount: number, currency: string = 'USD'): string {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency,
    }).format(amount);
  },

  /**
   * Format storage size for display
   */
  formatStorage(gb: number): string {
    if (gb >= 1000) {
      return `${(gb / 1000).toFixed(1)} TB`;
    }
    return `${gb.toFixed(1)} GB`;
  },
};
