/**
 * useBillingData Hook
 *
 * Bridges React Query (server state) with Zustand UI store (client state)
 * for billing components.
 */

import { useMemo, useCallback } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import {
  useSubscription,
  useUsage,
  usePricing,
  useInvoices,
  usePaymentMethods,
  useUpgradeSubscription,
  useCancelSubscription,
  useAddPaymentMethod,
  useDownloadInvoice,
  billingKeys,
} from './useBilling';
import { useBillingUIStore } from '@/stores';

// =============================================================================
// TYPES
// =============================================================================

export interface PlanDisplay {
  id: string;
  name: string;
  description?: string;
  priceMonthly: number;
  priceYearly: number;
  features: string[];
  limits: {
    ai_tasks: number | null;
    storage_gb: number | null;
    team_members: number | null;
  };
  isCurrentPlan: boolean;
  isPopular?: boolean;
}

// =============================================================================
// HOOK
// =============================================================================

export function useBillingData() {
  const queryClient = useQueryClient();

  // ---------------------------------------------------------------------------
  // SERVER STATE (React Query)
  // ---------------------------------------------------------------------------

  const {
    data: subscription,
    isLoading: isLoadingSubscription,
    error: subscriptionError,
    refetch: refetchSubscription,
  } = useSubscription();

  const {
    data: usage,
    isLoading: isLoadingUsage,
    error: usageError,
  } = useUsage();

  const {
    data: pricing,
    isLoading: isLoadingPricing,
  } = usePricing();

  const {
    data: invoices,
    isLoading: isLoadingInvoices,
  } = useInvoices();

  const {
    data: paymentMethods,
    isLoading: isLoadingPaymentMethods,
  } = usePaymentMethods();

  // ---------------------------------------------------------------------------
  // CLIENT STATE (Zustand UI Store)
  // ---------------------------------------------------------------------------

  const {
    activeTab,
    setActiveTab,
    selectedPlanId,
    selectPlan,
    billingInterval,
    setBillingInterval,
    showPlanCompare,
    setShowPlanCompare,
    showChangePlanModal,
    openChangePlanModal,
    closeChangePlanModal,
    showCancelModal,
    openCancelModal,
    closeCancelModal,
    showAddPaymentModal,
    openAddPaymentModal,
    closeAddPaymentModal,
    showConfirmUpgrade,
    openConfirmUpgrade,
    closeConfirmUpgrade,
    isAddingPayment,
    setIsAddingPayment,
    paymentError,
    setPaymentError,
    usagePeriod,
    setUsagePeriod,
    invoiceFilter,
    setInvoiceFilter,
    invoiceSearchQuery,
    setInvoiceSearchQuery,
    isChangingPlan,
    setIsChangingPlan,
    isCancelling,
    setIsCancelling,
    isDownloading,
    setIsDownloading,
  } = useBillingUIStore();

  // ---------------------------------------------------------------------------
  // MUTATIONS
  // ---------------------------------------------------------------------------

  const upgradeMutation = useUpgradeSubscription();
  const cancelMutation = useCancelSubscription();
  const addPaymentMutation = useAddPaymentMethod();
  const downloadInvoiceMutation = useDownloadInvoice();

  // ---------------------------------------------------------------------------
  // COMPUTED DATA
  // ---------------------------------------------------------------------------

  const currentPlan = useMemo(() => {
    return subscription?.plan || null;
  }, [subscription]);

  const plans = useMemo((): PlanDisplay[] => {
    if (!pricing || pricing.length === 0) return [];
    
    return pricing.map((tier) => ({
      id: tier.id,
      name: tier.name,
      description: tier.description,
      priceMonthly: tier.price_monthly,
      priceYearly: tier.price_yearly,
      features: tier.features || [],
      limits: {
        ai_tasks: tier.limits?.runs_per_month || null,
        storage_gb: tier.limits?.storage_gb || null,
        team_members: tier.limits?.team_members || null,
      },
      isCurrentPlan: currentPlan?.id === tier.id,
      isPopular: tier.is_popular || tier.name.toLowerCase() === 'professional',
    }));
  }, [pricing, currentPlan]);

  const selectedPlan = useMemo(() => {
    return plans.find((p) => p.id === selectedPlanId) || null;
  }, [plans, selectedPlanId]);

  const displayPrice = useCallback((plan: PlanDisplay) => {
    return billingInterval === 'monthly' ? plan.priceMonthly : plan.priceYearly / 12;
  }, [billingInterval]);

  const usagePercentage = useMemo(() => {
    if (!usage || !currentPlan?.limits) return {};
    
    const limits = currentPlan.limits;
    return {
      aiTasks: limits.ai_tasks ? (usage.runs_used / limits.ai_tasks) * 100 : 0,
      storage: limits.storage_gb ? ((usage.storage_used_bytes / (1024 * 1024 * 1024)) / limits.storage_gb) * 100 : 0,
      teamMembers: limits.team_members ? (usage.team_members / limits.team_members) * 100 : 0,
    };
  }, [usage, currentPlan]);

  const filteredInvoices = useMemo(() => {
    if (!invoices?.invoices) return [];
    
    let filtered = [...invoices.invoices];
    
    // Filter by status
    if (invoiceFilter !== 'all') {
      filtered = filtered.filter((inv) => inv.status === invoiceFilter);
    }
    
    // Filter by search query (search by ID or line item descriptions)
    if (invoiceSearchQuery) {
      const query = invoiceSearchQuery.toLowerCase();
      filtered = filtered.filter((inv) => 
        inv.id?.toLowerCase().includes(query) ||
        inv.line_items?.some((item) => item.description?.toLowerCase().includes(query))
      );
    }
    
    return filtered;
  }, [invoices, invoiceFilter, invoiceSearchQuery]);

  const defaultPaymentMethod = useMemo(() => {
    return paymentMethods?.find((pm) => pm.is_default) || null;
  }, [paymentMethods]);

  // ---------------------------------------------------------------------------
  // ACTIONS
  // ---------------------------------------------------------------------------

  const changePlan = useCallback(async (planId: string) => {
    setIsChangingPlan(true);
    try {
      await upgradeMutation.mutateAsync(planId);
      closeChangePlanModal();
      closeConfirmUpgrade();
    } finally {
      setIsChangingPlan(false);
    }
  }, [upgradeMutation, setIsChangingPlan, closeChangePlanModal, closeConfirmUpgrade]);

  const cancelSubscription = useCallback(async (immediate?: boolean) => {
    setIsCancelling(true);
    try {
      await cancelMutation.mutateAsync(immediate);
      closeCancelModal();
    } finally {
      setIsCancelling(false);
    }
  }, [cancelMutation, setIsCancelling, closeCancelModal]);

  const addPaymentMethod = useCallback(async () => {
    setIsAddingPayment(true);
    setPaymentError(null);
    try {
      // This returns a Stripe client_secret for the frontend to complete setup
      const result = await addPaymentMutation.mutateAsync();
      return result;
    } catch (error) {
      setPaymentError((error as Error).message);
      throw error;
    } finally {
      setIsAddingPayment(false);
    }
  }, [addPaymentMutation, setIsAddingPayment, setPaymentError]);

  const downloadInvoice = useCallback(async (invoiceId: string) => {
    setIsDownloading(invoiceId);
    try {
      await downloadInvoiceMutation.mutateAsync(invoiceId);
    } finally {
      setIsDownloading(null);
    }
  }, [downloadInvoiceMutation, setIsDownloading]);

  const refresh = useCallback(() => {
    refetchSubscription();
    queryClient.invalidateQueries({ queryKey: billingKeys.all });
  }, [refetchSubscription, queryClient]);

  // ---------------------------------------------------------------------------
  // RETURN
  // ---------------------------------------------------------------------------

  return {
    // Server State
    subscription,
    currentPlan,
    usage,
    usagePercentage,
    plans,
    selectedPlan,
    invoices: filteredInvoices,
    paymentMethods: paymentMethods || [],
    defaultPaymentMethod,
    isLoading: isLoadingSubscription || isLoadingPricing,
    isLoadingSubscription,
    isLoadingUsage,
    isLoadingPricing,
    isLoadingInvoices,
    isLoadingPaymentMethods,
    error: subscriptionError || usageError,

    // Client State
    activeTab,
    billingInterval,
    showPlanCompare,
    showChangePlanModal,
    showCancelModal,
    showAddPaymentModal,
    showConfirmUpgrade,
    selectedPlanId,
    isAddingPayment,
    paymentError,
    usagePeriod,
    invoiceFilter,
    invoiceSearchQuery,
    isChangingPlan,
    isCancelling,
    isDownloading,

    // Navigation
    setActiveTab,

    // Plan Selection
    selectPlan,
    setBillingInterval,
    setShowPlanCompare,
    displayPrice,

    // Modal Actions
    openChangePlanModal,
    closeChangePlanModal,
    openCancelModal,
    closeCancelModal,
    openAddPaymentModal,
    closeAddPaymentModal,
    openConfirmUpgrade,
    closeConfirmUpgrade,

    // Usage
    setUsagePeriod,

    // Invoice Filters
    setInvoiceFilter,
    setInvoiceSearchQuery,

    // Actions
    changePlan,
    cancelSubscription,
    addPaymentMethod,
    downloadInvoice,
    refresh,

    // Mutation States
    isUpgrading: upgradeMutation.isPending,
  };
}
