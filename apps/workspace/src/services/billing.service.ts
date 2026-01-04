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
  status: 'active' | 'trialing' | 'past_due' | 'canceled' | 'paused';
  currentPeriodEnd: string;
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
  status: sub.status,
  currentPeriodEnd: sub.current_period_end,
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
   * Get all billing data at once (usage + subscription)
   * Convenience method that fetches both
   */
  async getBillingData(): Promise<{
    usage: UsageSummary;
    subscription: Subscription;
  }> {
    const [usage, subscription] = await Promise.all([
      this.getUsage(),
      this.getSubscription(),
    ]);
    return { usage, subscription };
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
  async downloadInvoice(invoice: Invoice): Promise<void> {
    if (invoice.pdfUrl) {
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
