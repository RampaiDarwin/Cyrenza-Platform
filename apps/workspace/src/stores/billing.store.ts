/**
 * Billing Store
 * 
 * Purpose: Plan, usage, invoices, payment method
 */

import { create } from 'zustand';
import { billingService } from '@/services';

interface Plan {
  id: string;
  name: string;
  price: number;
  interval: 'monthly' | 'yearly';
  features: string[];
  recommended?: boolean;
}

interface Subscription {
  planId: string;
  status: 'active' | 'cancelled' | 'past_due';
  currentPeriodEnd: string;
  cancelAtPeriodEnd: boolean;
}

interface Usage {
  aiTasksExecuted: number;
  aiTasksLimit: number | 'unlimited';
  storageUsed: number;
  storageLimit: number | 'unlimited';
  activeProjects: number;
  projectsLimit: number | 'unlimited';
}

interface Invoice {
  id: string;
  date: string;
  amount: number;
  status: 'paid' | 'pending' | 'failed';
}

interface PaymentMethod {
  id: string;
  type: 'card' | 'bank';
  brand: string;
  last4: string;
  expiryMonth?: number;
  expiryYear?: number;
  isDefault: boolean;
}

interface BillingState {
  // State
  subscription: Subscription | null;
  plans: Plan[];
  usage: Usage | null;
  invoices: Invoice[];
  paymentMethods: PaymentMethod[];
  isLoading: boolean;
  isUpdatingPlan: boolean;
  isUpdatingPayment: boolean;
  
  // Actions
  fetchBillingData: () => Promise<void>;
  selectPlan: (planId: string) => Promise<boolean>;
  cancelSubscription: () => Promise<boolean>;
  addPaymentMethod: (data: { type: 'card'; cardNumber: string; expiry: string; cvc: string; name: string }) => Promise<boolean>;
  removePaymentMethod: (methodId: string) => Promise<boolean>;
  setDefaultPaymentMethod: (methodId: string) => Promise<boolean>;
  downloadInvoice: (invoiceId: string) => Promise<void>;
}

export const useBillingStore = create<BillingState>((set, get) => ({
  // Initial state
  subscription: null,
  plans: [],
  usage: null,
  invoices: [],
  paymentMethods: [],
  isLoading: false,
  isUpdatingPlan: false,
  isUpdatingPayment: false,

  // Actions
  fetchBillingData: async () => {
    set({ isLoading: true });
    try {
      const data = await billingService.getBillingData() as unknown as {
        subscription: Subscription | null;
        plans: Plan[];
        usage: Usage | null;
        invoices: Invoice[];
        paymentMethods: PaymentMethod[];
      };
      set({
        subscription: data.subscription,
        plans: data.plans || [],
        usage: data.usage,
        invoices: data.invoices || [],
        paymentMethods: data.paymentMethods || []
      });
    } catch (error) {
      console.error('Failed to fetch billing data:', error);
    } finally {
      set({ isLoading: false });
    }
  },
  
  selectPlan: async (planId: string) => {
    set({ isUpdatingPlan: true });
    try {
      await billingService.updatePlan(planId);
      await get().fetchBillingData();
      return true;
    } catch (error) {
      console.error('Failed to update plan:', error);
      return false;
    } finally {
      set({ isUpdatingPlan: false });
    }
  },
  
  cancelSubscription: async () => {
    set({ isUpdatingPlan: true });
    try {
      await billingService.cancelSubscription();
      await get().fetchBillingData();
      return true;
    } catch (error) {
      console.error('Failed to cancel subscription:', error);
      return false;
    } finally {
      set({ isUpdatingPlan: false });
    }
  },
  
  addPaymentMethod: async (data) => {
    set({ isUpdatingPayment: true });
    try {
      await billingService.addPaymentMethod(data);
      await get().fetchBillingData();
      return true;
    } catch (error) {
      console.error('Failed to add payment method:', error);
      return false;
    } finally {
      set({ isUpdatingPayment: false });
    }
  },
  
  removePaymentMethod: async (methodId: string) => {
    set({ isUpdatingPayment: true });
    try {
      await billingService.removePaymentMethod(methodId);
      await get().fetchBillingData();
      return true;
    } catch (error) {
      console.error('Failed to remove payment method:', error);
      return false;
    } finally {
      set({ isUpdatingPayment: false });
    }
  },
  
  setDefaultPaymentMethod: async (methodId: string) => {
    set({ isUpdatingPayment: true });
    try {
      await billingService.setDefaultPaymentMethod(methodId);
      await get().fetchBillingData();
      return true;
    } catch (error) {
      console.error('Failed to set default payment method:', error);
      return false;
    } finally {
      set({ isUpdatingPayment: false });
    }
  },
  
  downloadInvoice: async (invoiceId: string) => {
    try {
      await billingService.downloadInvoice(invoiceId);
    } catch (error) {
      console.error('Failed to download invoice:', error);
    }
  }
}));
