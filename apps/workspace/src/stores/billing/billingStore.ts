/**
 * Cyrenza Billing Store
 *
 * Manages subscriptions, usage, invoices, and payment methods.
 */

import { create } from 'zustand';
import { devtools } from 'zustand/middleware';
import { billingApi } from '@/lib/api';
import { eventBus } from '@/lib/eventBus';
import { isSilentError } from '@/lib/api/errors';
import type {
  BillingStore,
  BillingState,
  Subscription,
  Plan,
  Usage,
  UsageMetrics,
  Invoice,
  PaymentMethod,
  ChangePlanRequest,
  AddPaymentMethodRequest,
} from './types';

// =============================================================================
// INITIAL STATE
// =============================================================================

const initialState: BillingState = {
  subscription: null,
  availablePlans: [],
  currentUsage: null,
  usageHistory: [],
  invoices: [],
  paymentMethods: [],
  isLoading: false,
  isChangingPlan: false,
  error: null,
  // Component compatibility aliases
  plans: [],
  usage: null,
  isUpdatingPlan: false,
  isUpdatingPayment: false,
};

// =============================================================================
// HELPERS
// =============================================================================

// Map API Subscription to store Subscription
function mapApiSubscription(
  apiSub: {
    id: string;
    plan_id: string;
    plan: {
      id: string;
      name: string;
      description: string;
      price_monthly: number;
      price_yearly: number;
      features: string[];
      limits: { ai_tasks: number | null; storage_gb: number | null; team_members: number | null };
    };
    status: 'active' | 'cancelled' | 'past_due' | 'trialing' | 'incomplete';
    current_period_start: string;
    current_period_end: string;
    cancel_at_period_end: boolean;
  } | null
): Subscription | null {
  if (!apiSub) return null;
  
  // Map 'incomplete' to 'past_due' for store compatibility
  const status = apiSub.status === 'incomplete' ? 'past_due' : apiSub.status;
  
  return {
    subscription_id: apiSub.id,
    plan: {
      plan_id: apiSub.plan.id,
      name: apiSub.plan.name,
      tier: 'professional', // Default tier
      price_monthly: apiSub.plan.price_monthly,
      price_yearly: apiSub.plan.price_yearly,
      currency: 'USD', // Default currency
      features: apiSub.plan.features,
      limits: apiSub.plan.limits,
    },
    status,
    current_period_start: apiSub.current_period_start,
    current_period_end: apiSub.current_period_end,
    cancel_at_period_end: apiSub.cancel_at_period_end,
  };
}

// =============================================================================
// STORE
// =============================================================================

export const useBillingStore = create<BillingStore>()(
  devtools(
    (set, get) => ({
      ...initialState,

      // =====================================================================
      // SUBSCRIPTION ACTIONS
      // =====================================================================

      fetchSubscription: async () => {
        set({ isLoading: true, error: null });

        try {
          const apiSub = await billingApi.getSubscription();
          const subscription = mapApiSubscription(apiSub);

          set({ subscription, isLoading: false });
        } catch (error) {
          set({ isLoading: false, error: (error as Error).message });
          if (!isSilentError(error)) throw error;
        }
      },

      fetchPlans: async () => {
        set({ isLoading: true, error: null });

        try {
          const apiPlans = await billingApi.getPlans();

          const plans: Plan[] = apiPlans.map((p) => ({
            plan_id: p.id,
            name: p.name,
            tier: 'professional', // Default tier since API doesn't provide it
            price_monthly: p.price_monthly,
            price_yearly: p.price_yearly,
            currency: 'USD', // Default currency
            features: p.features,
            limits: p.limits,
          }));

          set({ availablePlans: plans, isLoading: false });
        } catch (error) {
          set({ isLoading: false, error: (error as Error).message });
          if (!isSilentError(error)) throw error;
        }
      },

      changePlan: async (request: ChangePlanRequest) => {
        set({ isChangingPlan: true, error: null });

        try {
          const apiSub = await billingApi.upgradeSubscription(request.plan_id);
          // Map the changed subscription - the upgradeSubscription API returns just the Subscription
          const subscription: Subscription = {
            subscription_id: apiSub.id,
            plan: {
              plan_id: apiSub.plan.id,
              name: apiSub.plan.name,
              tier: 'professional',
              price_monthly: apiSub.plan.price_monthly,
              price_yearly: apiSub.plan.price_yearly,
              currency: 'USD',
              features: apiSub.plan.features,
              limits: apiSub.plan.limits,
            },
            status: apiSub.status === 'incomplete' ? 'past_due' : apiSub.status,
            current_period_start: apiSub.current_period_start,
            current_period_end: apiSub.current_period_end,
            cancel_at_period_end: apiSub.cancel_at_period_end,
          };

          set({ subscription, isChangingPlan: false });

          eventBus.emit('billing:plan_changed', { fromPlan: '', toPlan: request.plan_id });
        } catch (error) {
          set({ isChangingPlan: false, error: (error as Error).message });
          if (!isSilentError(error)) throw error;
        }
      },

      cancelSubscription: async () => {
        set({ isLoading: true, error: null });

        try {
          await billingApi.cancelSubscription();

          const { subscription } = get();
          if (subscription) {
            set({
              subscription: { ...subscription, cancel_at_period_end: true },
              isLoading: false,
            });
          }
          return true;
        } catch (error) {
          set({ isLoading: false, error: (error as Error).message });
          return false;
        }
      },

      resumeSubscription: async () => {
        set({ isLoading: true, error: null });

        try {
          await billingApi.resumeSubscription();

          const { subscription } = get();
          if (subscription) {
            set({
              subscription: {
                ...subscription,
                cancel_at_period_end: false,
                cancelled_at: undefined,
              },
              isLoading: false,
            });
          }
        } catch (error) {
          set({ isLoading: false, error: (error as Error).message });
          if (!isSilentError(error)) throw error;
        }
      },

      // =====================================================================
      // USAGE ACTIONS
      // =====================================================================

      fetchUsage: async () => {
        set({ isLoading: true, error: null });

        try {
          const apiUsage = await billingApi.getUsage();

          const usage: Usage = {
            ai_tasks_used: apiUsage.runs_used,
            ai_tasks_limit: apiUsage.runs_limit,
            storage_used_bytes: apiUsage.storage_used_bytes,
            storage_limit_bytes: apiUsage.storage_limit_bytes,
            team_members: apiUsage.team_members,
            team_members_limit: apiUsage.team_members_limit,
          };

          set({ currentUsage: usage, isLoading: false });
        } catch (error) {
          set({ isLoading: false, error: (error as Error).message });
          if (!isSilentError(error)) throw error;
        }
      },

      fetchUsageHistory: async () => {
        // Note: Usage history API not available - use current usage only
        set({ usageHistory: [] });
      },

      // =====================================================================
      // INVOICE ACTIONS
      // =====================================================================

      fetchInvoices: async () => {
        set({ isLoading: true, error: null });

        try {
          const response = await billingApi.listInvoices();

          const invoices: Invoice[] = response.invoices.map((inv) => ({
            invoice_id: inv.id,
            status: inv.status,
            amount: inv.amount,
            currency: inv.currency,
            invoice_date: inv.invoice_date,
            pdf_url: inv.pdf_url,
            created_at: inv.invoice_date,
            // Component compatibility aliases
            id: inv.id,
            date: inv.invoice_date,
          }));

          set({ invoices, isLoading: false });
        } catch (error) {
          set({ isLoading: false, error: (error as Error).message });
          if (!isSilentError(error)) throw error;
        }
      },

      downloadInvoice: async (invoiceId: string) => {
        try {
          const invoice = get().invoices.find((inv) => inv.invoice_id === invoiceId);

          if (invoice?.pdf_url) {
            window.open(invoice.pdf_url, '_blank');
          } else {
            const response = await billingApi.downloadInvoice(invoiceId);

            const blob = new Blob([response], { type: 'application/pdf' });
            const url = window.URL.createObjectURL(blob);

            const link = document.createElement('a');
            link.href = url;
            link.download = `invoice-${invoiceId}.pdf`;
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            window.URL.revokeObjectURL(url);
          }
        } catch (error) {
          set({ error: (error as Error).message });
          if (!isSilentError(error)) throw error;
        }
      },

      // =====================================================================
      // PAYMENT METHOD ACTIONS
      // =====================================================================

      fetchPaymentMethods: async () => {
        set({ isLoading: true, error: null });

        try {
          const apiMethods = await billingApi.listPaymentMethods();

          const paymentMethods: PaymentMethod[] = apiMethods.map((pm) => ({
            payment_method_id: pm.id,
            type: pm.type,
            is_default: pm.is_default,
            card: pm.brand && pm.last4 ? {
              brand: pm.brand,
              last4: pm.last4,
              exp_month: pm.exp_month || 0,
              exp_year: pm.exp_year || 0,
            } : undefined,
            created_at: new Date().toISOString(),
            // Component compatibility aliases
            id: pm.id,
            isDefault: pm.is_default,
            brand: pm.brand,
            last4: pm.last4,
            expiryMonth: pm.exp_month,
            expiryYear: pm.exp_year,
          }));

          set({ paymentMethods, isLoading: false });
        } catch (error) {
          set({ isLoading: false, error: (error as Error).message });
          if (!isSilentError(error)) throw error;
        }
      },

      addPaymentMethod: async (_request: AddPaymentMethodRequest) => {
        set({ isLoading: true, isUpdatingPayment: true, error: null });

        try {
          // The addPaymentMethod API returns a client_secret for Stripe setup
          // We need to use this with Stripe.js on the frontend
          await billingApi.addPaymentMethod();
          
          // Refresh payment methods
          await get().fetchPaymentMethods();
          
          set({ isLoading: false, isUpdatingPayment: false });
          return true;
        } catch (error) {
          set({ isLoading: false, isUpdatingPayment: false, error: (error as Error).message });
          return false;
        }
      },

      removePaymentMethod: async (paymentMethodId: string) => {
        const { paymentMethods } = get();

        // Optimistic delete
        const newMethods = paymentMethods.filter((pm) => pm.payment_method_id !== paymentMethodId);
        set({ paymentMethods: newMethods });

        try {
          await billingApi.removePaymentMethod(paymentMethodId);
        } catch (error) {
          // Rollback
          set({ paymentMethods });
          if (!isSilentError(error)) throw error;
        }
      },

      setDefaultPaymentMethod: async (paymentMethodId: string) => {
        const { paymentMethods } = get();

        // Optimistic update
        const newMethods = paymentMethods.map((pm) => ({
          ...pm,
          is_default: pm.payment_method_id === paymentMethodId,
        }));

        set({ paymentMethods: newMethods });

        try {
          await billingApi.setDefaultPaymentMethod(paymentMethodId);
        } catch (error) {
          // Rollback
          set({ paymentMethods });
          if (!isSilentError(error)) throw error;
        }
      },

      // =====================================================================
      // STATE ACTIONS
      // =====================================================================

      setError: (error) => set({ error }),

      reset: () => set(initialState),

      // =====================================================================
      // COMPONENT COMPATIBILITY ACTIONS
      // =====================================================================

      fetchBillingData: async () => {
        const { fetchSubscription, fetchPlans, fetchUsage, fetchInvoices, fetchPaymentMethods } = get();
        set({ isLoading: true });
        try {
          await Promise.all([
            fetchSubscription(),
            fetchPlans(),
            fetchUsage(),
            fetchInvoices(),
            fetchPaymentMethods(),
          ]);
          // Sync compatibility aliases
          const { availablePlans, currentUsage, subscription } = get();
          
          // Map plans with id alias
          const plansWithId = availablePlans.map(p => ({
            ...p,
            id: p.plan_id,
          }));
          
          // Map subscription with compatibility aliases
          const mappedSubscription = subscription ? {
            ...subscription,
            planId: subscription.plan.plan_id,
            currentPeriodEnd: subscription.current_period_end,
          } : null;
          
          set({
            plans: plansWithId,
            usage: currentUsage,
            subscription: mappedSubscription,
            isLoading: false,
          });
        } catch (error) {
          set({ isLoading: false, error: (error as Error).message });
        }
      },

      selectPlan: async (planId: string) => {
        set({ isUpdatingPlan: true });
        try {
          await get().changePlan({ plan_id: planId, billing_period: 'monthly' });
          set({ isUpdatingPlan: false });
          return true;
        } catch (error) {
          set({ isUpdatingPlan: false, error: (error as Error).message });
          return false;
        }
      },
    }),
    { name: 'BillingStore' }
  )
);

// =============================================================================
// SELECTORS
// =============================================================================

export const selectSubscription = (state: BillingStore) => state.subscription;

export const selectCurrentPlan = (state: BillingStore) => state.subscription?.plan || null;

export const selectPlanTier = (state: BillingStore) =>
  state.subscription?.plan.tier || 'free';

export const selectIsTrialing = (state: BillingStore) =>
  state.subscription?.status === 'trialing';

export const selectIsPastDue = (state: BillingStore) =>
  state.subscription?.status === 'past_due';

export const selectCurrentUsage = (state: BillingStore) => state.currentUsage;

export const selectUsagePercentage = (metric: keyof UsageMetrics) =>
  (state: BillingStore) => {
    if (!state.currentUsage?.metrics) return 0;
    const metricData = state.currentUsage.metrics[metric];
    return metricData?.percentage || 0;
  };

export const selectDefaultPaymentMethod = (state: BillingStore) =>
  state.paymentMethods.find((pm) => pm.is_default) || null;

export const selectUnpaidInvoices = (state: BillingStore) =>
  state.invoices.filter((inv) => inv.status === 'open');

// =============================================================================
// EVENT LISTENERS
// =============================================================================

eventBus.on('auth:logout', () => {
  useBillingStore.getState().reset();
});
