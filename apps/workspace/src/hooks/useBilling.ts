/**
 * Billing React Query Hooks
 * 
 * Data fetching hooks for subscriptions, usage, and payments.
 */

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { billingApi } from '@/lib/api';
import type { CreateSubscriptionRequest } from '@/lib/api/types';

// =============================================================================
// QUERY KEYS
// =============================================================================

export const billingKeys = {
  all: ['billing'] as const,
  subscription: () => [...billingKeys.all, 'subscription'] as const,
  usage: () => [...billingKeys.all, 'usage'] as const,
  usageHistory: (months?: number) => [...billingKeys.all, 'usage-history', months] as const,
  pricing: () => [...billingKeys.all, 'pricing'] as const,
  invoices: () => [...billingKeys.all, 'invoices'] as const,
  invoicePreview: () => [...billingKeys.all, 'invoice-preview'] as const,
  paymentMethods: () => [...billingKeys.all, 'payment-methods'] as const,
  portal: () => [...billingKeys.all, 'portal'] as const,
};

// =============================================================================
// QUERIES
// =============================================================================

/**
 * Get current subscription
 */
export function useSubscription() {
  return useQuery({
    queryKey: billingKeys.subscription(),
    queryFn: () => billingApi.getSubscription(),
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
}

/**
 * Get current usage
 */
export function useUsage() {
  return useQuery({
    queryKey: billingKeys.usage(),
    queryFn: () => billingApi.getUsage(),
    staleTime: 60 * 1000, // 1 minute - usage changes frequently
  });
}

/**
 * Get usage history
 */
export function useUsageHistory(months = 6) {
  return useQuery({
    queryKey: billingKeys.usageHistory(months),
    queryFn: () => billingApi.getUsageHistory(months),
    staleTime: 10 * 60 * 1000, // 10 minutes
  });
}

/**
 * Get pricing tiers
 */
export function usePricing() {
  return useQuery({
    queryKey: billingKeys.pricing(),
    queryFn: () => billingApi.getPricing(),
    staleTime: 30 * 60 * 1000, // 30 minutes - pricing rarely changes
  });
}

/**
 * Get invoice preview
 */
export function useInvoicePreview() {
  return useQuery({
    queryKey: billingKeys.invoicePreview(),
    queryFn: () => billingApi.getInvoicePreview(),
    staleTime: 5 * 60 * 1000,
  });
}

/**
 * List invoices
 */
export function useInvoices(page = 1, pageSize = 20) {
  return useQuery({
    queryKey: [...billingKeys.invoices(), page, pageSize] as const,
    queryFn: () => billingApi.listInvoices(page, pageSize),
  });
}

/**
 * List payment methods
 */
export function usePaymentMethods() {
  return useQuery({
    queryKey: billingKeys.paymentMethods(),
    queryFn: () => billingApi.listPaymentMethods(),
  });
}

// =============================================================================
// MUTATIONS
// =============================================================================

/**
 * Create subscription
 */
export function useCreateSubscription() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (request: CreateSubscriptionRequest) => billingApi.createSubscription(request),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: billingKeys.subscription() });
      queryClient.invalidateQueries({ queryKey: billingKeys.usage() });
    },
  });
}

/**
 * Upgrade subscription
 */
export function useUpgradeSubscription() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (planId: string) => billingApi.upgradeSubscription(planId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: billingKeys.subscription() });
    },
  });
}

/**
 * Cancel subscription
 */
export function useCancelSubscription() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (immediate?: boolean) => billingApi.cancelSubscription(immediate),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: billingKeys.subscription() });
    },
  });
}

/**
 * Get Stripe portal URL
 */
export function useGetPortalUrl() {
  return useMutation({
    mutationFn: (returnUrl?: string) => billingApi.getPortalUrl(returnUrl),
  });
}

/**
 * Add payment method (returns Stripe setup intent)
 */
export function useAddPaymentMethod() {
  return useMutation({
    mutationFn: () => billingApi.addPaymentMethod(),
  });
}

/**
 * Confirm payment method after setup
 * Backend: POST /v1/billing/payment-methods/confirm
 * Body: { session_id: string (required), payment_method_id?: string }
 */
export function useConfirmPaymentMethod() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ sessionId, paymentMethodId }: { sessionId: string; paymentMethodId?: string }) =>
      billingApi.confirmPaymentMethod(sessionId, paymentMethodId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: billingKeys.paymentMethods() });
    },
  });
}

/**
 * Set default payment method
 */
export function useSetDefaultPaymentMethod() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (paymentMethodId: string) => billingApi.setDefaultPaymentMethod(paymentMethodId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: billingKeys.paymentMethods() });
    },
  });
}

/**
 * Remove payment method
 */
export function useRemovePaymentMethod() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (paymentMethodId: string) => billingApi.removePaymentMethod(paymentMethodId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: billingKeys.paymentMethods() });
    },
  });
}

/**
 * Download invoice PDF
 */
export function useDownloadInvoice() {
  return useMutation({
    mutationFn: async (invoiceId: string) => {
      const blob = await billingApi.downloadInvoice(invoiceId);
      // Create download link
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `invoice-${invoiceId}.pdf`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      return blob;
    },
  });
}
