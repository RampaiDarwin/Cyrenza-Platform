/**
 * Cyrenza Billing UI Store
 *
 * CLIENT STATE ONLY - What the user is doing in the billing UI
 * Server state (subscription, invoices, usage) is managed by React Query hooks
 */

import { create } from 'zustand';
import { devtools } from 'zustand/middleware';

// =============================================================================
// TYPES
// =============================================================================

export type BillingTab = 'overview' | 'plans' | 'usage' | 'invoices' | 'payment';
export type BillingInterval = 'monthly' | 'yearly';

export interface BillingUIState {
  // Navigation
  activeTab: BillingTab;

  // Plan selection
  selectedPlanId: string | null;
  billingInterval: BillingInterval;
  showPlanCompare: boolean;

  // Modals
  showChangePlanModal: boolean;
  showCancelModal: boolean;
  showAddPaymentModal: boolean;
  showConfirmUpgrade: boolean;

  // Payment form
  isAddingPayment: boolean;
  paymentError: string | null;

  // Usage period selection
  usagePeriod: 'current' | 'last30' | 'last90' | 'custom';
  usageStartDate: string | null;
  usageEndDate: string | null;

  // Invoice filters
  invoiceFilter: 'all' | 'paid' | 'pending' | 'failed';
  invoiceSearchQuery: string;

  // Processing states (for optimistic UI)
  isChangingPlan: boolean;
  isCancelling: boolean;
  isDownloading: string | null; // invoice ID being downloaded
}

export interface BillingUIActions {
  // Navigation
  setActiveTab: (tab: BillingTab) => void;

  // Plan selection
  selectPlan: (planId: string | null) => void;
  setBillingInterval: (interval: BillingInterval) => void;
  setShowPlanCompare: (show: boolean) => void;

  // Modals
  openChangePlanModal: (planId?: string) => void;
  closeChangePlanModal: () => void;
  openCancelModal: () => void;
  closeCancelModal: () => void;
  openAddPaymentModal: () => void;
  closeAddPaymentModal: () => void;
  openConfirmUpgrade: (planId: string) => void;
  closeConfirmUpgrade: () => void;

  // Payment form
  setIsAddingPayment: (isAdding: boolean) => void;
  setPaymentError: (error: string | null) => void;

  // Usage period
  setUsagePeriod: (period: 'current' | 'last30' | 'last90' | 'custom') => void;
  setUsageDateRange: (start: string | null, end: string | null) => void;

  // Invoice filters
  setInvoiceFilter: (filter: 'all' | 'paid' | 'pending' | 'failed') => void;
  setInvoiceSearchQuery: (query: string) => void;

  // Processing states
  setIsChangingPlan: (isChanging: boolean) => void;
  setIsCancelling: (isCancelling: boolean) => void;
  setIsDownloading: (invoiceId: string | null) => void;

  // Reset
  reset: () => void;
}

export type BillingUIStore = BillingUIState & BillingUIActions;

// =============================================================================
// INITIAL STATE
// =============================================================================

const initialState: BillingUIState = {
  // Navigation
  activeTab: 'overview',

  // Plan selection
  selectedPlanId: null,
  billingInterval: 'monthly',
  showPlanCompare: false,

  // Modals
  showChangePlanModal: false,
  showCancelModal: false,
  showAddPaymentModal: false,
  showConfirmUpgrade: false,

  // Payment form
  isAddingPayment: false,
  paymentError: null,

  // Usage period
  usagePeriod: 'current',
  usageStartDate: null,
  usageEndDate: null,

  // Invoice filters
  invoiceFilter: 'all',
  invoiceSearchQuery: '',

  // Processing states
  isChangingPlan: false,
  isCancelling: false,
  isDownloading: null,
};

// =============================================================================
// STORE
// =============================================================================

export const useBillingUIStore = create<BillingUIStore>()(
  devtools(
    (set) => ({
      ...initialState,

      // =====================================================================
      // NAVIGATION
      // =====================================================================

      setActiveTab: (tab) => {
        set({ activeTab: tab });
      },

      // =====================================================================
      // PLAN SELECTION
      // =====================================================================

      selectPlan: (planId) => {
        set({ selectedPlanId: planId });
      },

      setBillingInterval: (interval) => {
        set({ billingInterval: interval });
      },

      setShowPlanCompare: (show) => {
        set({ showPlanCompare: show });
      },

      // =====================================================================
      // MODALS
      // =====================================================================

      openChangePlanModal: (planId) => {
        set({
          showChangePlanModal: true,
          selectedPlanId: planId || null,
        });
      },

      closeChangePlanModal: () => {
        set({
          showChangePlanModal: false,
          selectedPlanId: null,
        });
      },

      openCancelModal: () => {
        set({ showCancelModal: true });
      },

      closeCancelModal: () => {
        set({ showCancelModal: false });
      },

      openAddPaymentModal: () => {
        set({ showAddPaymentModal: true, paymentError: null });
      },

      closeAddPaymentModal: () => {
        set({ showAddPaymentModal: false, isAddingPayment: false, paymentError: null });
      },

      openConfirmUpgrade: (planId) => {
        set({ showConfirmUpgrade: true, selectedPlanId: planId });
      },

      closeConfirmUpgrade: () => {
        set({ showConfirmUpgrade: false });
      },

      // =====================================================================
      // PAYMENT FORM
      // =====================================================================

      setIsAddingPayment: (isAdding) => {
        set({ isAddingPayment: isAdding });
      },

      setPaymentError: (error) => {
        set({ paymentError: error });
      },

      // =====================================================================
      // USAGE PERIOD
      // =====================================================================

      setUsagePeriod: (period) => {
        set({ usagePeriod: period });
      },

      setUsageDateRange: (start, end) => {
        set({ usageStartDate: start, usageEndDate: end, usagePeriod: 'custom' });
      },

      // =====================================================================
      // INVOICE FILTERS
      // =====================================================================

      setInvoiceFilter: (filter) => {
        set({ invoiceFilter: filter });
      },

      setInvoiceSearchQuery: (query) => {
        set({ invoiceSearchQuery: query });
      },

      // =====================================================================
      // PROCESSING STATES
      // =====================================================================

      setIsChangingPlan: (isChanging) => {
        set({ isChangingPlan: isChanging });
      },

      setIsCancelling: (isCancelling) => {
        set({ isCancelling: isCancelling });
      },

      setIsDownloading: (invoiceId) => {
        set({ isDownloading: invoiceId });
      },

      // =====================================================================
      // RESET
      // =====================================================================

      reset: () => {
        set(initialState);
      },
    }),
    { name: 'billing-ui-store' }
  )
);
