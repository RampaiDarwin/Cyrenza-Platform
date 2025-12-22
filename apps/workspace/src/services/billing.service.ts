/**
 * Billing Service
 * 
 * Handles subscription and payment API calls
 */

import { apiClient } from './api-client';

export const billingService = {
  /**
   * Get all billing data at once
   */
  async getBillingData() {
    return apiClient.get('/billing');
  },

  /**
   * Get current subscription
   */
  async getSubscription() {
    return apiClient.get('/billing/subscription');
  },

  /**
   * Get usage statistics
   */
  async getUsage() {
    return apiClient.get('/billing/usage');
  },

  /**
   * List all invoices
   */
  async listInvoices() {
    return apiClient.get('/billing/invoices');
  },

  /**
   * Get payment methods
   */
  async getPaymentMethods() {
    return apiClient.get('/billing/payment-methods');
  },

  /**
   * Set default payment method
   */
  async setDefaultPaymentMethod(methodId: string) {
    return apiClient.put('/billing/payment-methods/default', { methodId });
  },

  /**
   * Add a new payment method
   */
  async addPaymentMethod(data: { type: string; cardNumber: string; expiry: string; cvc: string; name: string }) {
    return apiClient.post('/billing/payment-methods', data);
  },

  /**
   * Remove payment method
   */
  async removePaymentMethod(methodId: string) {
    return apiClient.delete(`/billing/payment-methods/${methodId}`);
  },

  /**
   * Upgrade/change plan
   */
  async updatePlan(planId: string) {
    return apiClient.post('/billing/subscription/change', { planId });
  },

  /**
   * Cancel subscription
   */
  async cancelSubscription() {
    return apiClient.post('/billing/subscription/cancel');
  },

  /**
   * Download invoice
   */
  async downloadInvoice(invoiceId: string) {
    const response = await apiClient.get<{ url: string }>(`/billing/invoices/${invoiceId}/download`);
    // Handle download logic
    if (response && response.url) {
      window.open(response.url, '_blank');
    }
    return response;
  }
};
