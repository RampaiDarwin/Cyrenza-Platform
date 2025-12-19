import { create } from 'zustand';
import { persist } from 'zustand/middleware';

// Types
export interface Plan {
  id: string;
  name: string;
  price: number;
  interval: 'monthly' | 'yearly';
  features: string[];
  limits: {
    aiTasks: number | 'unlimited';
    storage: number; // in GB
    aiEmployees: number | 'unlimited';
    projects: number | 'unlimited';
  };
  popular?: boolean;
}

export interface PaymentMethod {
  id: string;
  type: 'card' | 'bank';
  brand?: string; // visa, mastercard, amex
  last4: string;
  expiryMonth: number;
  expiryYear: number;
  isDefault: boolean;
}

export interface Invoice {
  id: string;
  date: string;
  amount: number;
  status: 'paid' | 'pending' | 'failed' | 'refunded';
  description: string;
  pdfUrl?: string;
}

export interface Usage {
  aiTasksExecuted: number;
  aiTasksLimit: number | 'unlimited';
  storageUsed: number; // in GB
  storageLimit: number; // in GB
  activeAiEmployees: number;
  aiEmployeesLimit: number | 'unlimited';
  activeProjects: number;
  projectsLimit: number | 'unlimited';
  billingPeriodStart: string;
  billingPeriodEnd: string;
}

export interface Subscription {
  id: string;
  planId: string;
  status: 'active' | 'cancelled' | 'past_due' | 'trialing';
  currentPeriodStart: string;
  currentPeriodEnd: string;
  cancelAtPeriodEnd: boolean;
  trialEnd?: string;
}

interface BillingState {
  // Data
  plans: Plan[];
  currentPlan: Plan | null;
  subscription: Subscription | null;
  paymentMethods: PaymentMethod[];
  invoices: Invoice[];
  usage: Usage | null;
  
  // Loading states
  isLoading: boolean;
  isUpdatingPlan: boolean;
  isUpdatingPayment: boolean;
  
  // Modals
  showPlanModal: boolean;
  showPaymentModal: boolean;
  showCancelModal: boolean;
  
  // Actions
  fetchBillingData: () => Promise<void>;
  selectPlan: (planId: string) => Promise<boolean>;
  cancelSubscription: () => Promise<boolean>;
  resumeSubscription: () => Promise<boolean>;
  addPaymentMethod: (paymentDetails: Partial<PaymentMethod>) => Promise<boolean>;
  removePaymentMethod: (paymentMethodId: string) => Promise<boolean>;
  setDefaultPaymentMethod: (paymentMethodId: string) => Promise<boolean>;
  downloadInvoice: (invoiceId: string) => Promise<void>;
  refreshUsage: () => Promise<void>;
  
  // Modal controls
  setShowPlanModal: (show: boolean) => void;
  setShowPaymentModal: (show: boolean) => void;
  setShowCancelModal: (show: boolean) => void;
}

// Available plans
const AVAILABLE_PLANS: Plan[] = [
  {
    id: 'free',
    name: 'Free',
    price: 0,
    interval: 'monthly',
    features: [
      '3 AI Employees',
      '5 Projects',
      '100 AI Tasks/month',
      '1 GB Storage',
      'Community Support'
    ],
    limits: {
      aiTasks: 100,
      storage: 1,
      aiEmployees: 3,
      projects: 5
    }
  },
  {
    id: 'starter',
    name: 'Starter',
    price: 29,
    interval: 'monthly',
    features: [
      '10 AI Employees',
      '25 Projects',
      '1,000 AI Tasks/month',
      '10 GB Storage',
      'Email Support',
      'Basic Analytics'
    ],
    limits: {
      aiTasks: 1000,
      storage: 10,
      aiEmployees: 10,
      projects: 25
    }
  },
  {
    id: 'pro',
    name: 'Pro',
    price: 99,
    interval: 'monthly',
    features: [
      'Unlimited AI Employees',
      'Unlimited Projects',
      'Unlimited AI Tasks',
      '100 GB Storage',
      'Priority Support',
      'Advanced Analytics',
      'Custom Workflows'
    ],
    limits: {
      aiTasks: 'unlimited',
      storage: 100,
      aiEmployees: 'unlimited',
      projects: 'unlimited'
    },
    popular: true
  },
  {
    id: 'enterprise',
    name: 'Enterprise',
    price: 299,
    interval: 'monthly',
    features: [
      'Everything in Pro',
      'Unlimited Storage',
      'Dedicated Support',
      'Custom Integrations',
      'SLA Guarantee',
      'SSO & SAML',
      'Audit Logs',
      'Custom AI Training'
    ],
    limits: {
      aiTasks: 'unlimited',
      storage: 1000,
      aiEmployees: 'unlimited',
      projects: 'unlimited'
    }
  }
];

// Mock data generators
const generateMockInvoices = (): Invoice[] => {
  const invoices: Invoice[] = [];
  const currentDate = new Date();
  
  for (let i = 0; i < 6; i++) {
    const invoiceDate = new Date(currentDate);
    invoiceDate.setMonth(invoiceDate.getMonth() - i);
    
    invoices.push({
      id: `inv_${Date.now()}_${i}`,
      date: invoiceDate.toISOString(),
      amount: 99.00,
      status: 'paid',
      description: 'Pro Plan - Monthly',
      pdfUrl: `/invoices/invoice_${invoiceDate.toISOString().slice(0, 7)}.pdf`
    });
  }
  
  return invoices;
};

const generateMockUsage = (): Usage => {
  const now = new Date();
  const periodStart = new Date(now.getFullYear(), now.getMonth(), 1);
  const periodEnd = new Date(now.getFullYear(), now.getMonth() + 1, 0);
  
  return {
    aiTasksExecuted: 1247,
    aiTasksLimit: 'unlimited',
    storageUsed: 24.5,
    storageLimit: 100,
    activeAiEmployees: 8,
    aiEmployeesLimit: 'unlimited',
    activeProjects: 12,
    projectsLimit: 'unlimited',
    billingPeriodStart: periodStart.toISOString(),
    billingPeriodEnd: periodEnd.toISOString()
  };
};

export const useBillingStore = create<BillingState>()(
  persist(
    (set, get) => ({
      // Initial state
      plans: AVAILABLE_PLANS,
      currentPlan: AVAILABLE_PLANS.find(p => p.id === 'pro') || null,
      subscription: {
        id: 'sub_mock_123',
        planId: 'pro',
        status: 'active',
        currentPeriodStart: new Date(new Date().getFullYear(), new Date().getMonth(), 1).toISOString(),
        currentPeriodEnd: new Date(new Date().getFullYear(), new Date().getMonth() + 1, 0).toISOString(),
        cancelAtPeriodEnd: false
      },
      paymentMethods: [
        {
          id: 'pm_mock_1',
          type: 'card',
          brand: 'visa',
          last4: '4242',
          expiryMonth: 12,
          expiryYear: 2025,
          isDefault: true
        }
      ],
      invoices: generateMockInvoices(),
      usage: generateMockUsage(),
      
      isLoading: false,
      isUpdatingPlan: false,
      isUpdatingPayment: false,
      
      showPlanModal: false,
      showPaymentModal: false,
      showCancelModal: false,

      // Fetch all billing data
      fetchBillingData: async () => {
        set({ isLoading: true });
        
        try {
          // In production, this would be an API call
          // await api.get('/billing');
          
          // Simulate API delay
          await new Promise(resolve => setTimeout(resolve, 500));
          
          // For now, just refresh the usage
          set({
            usage: generateMockUsage(),
            invoices: generateMockInvoices(),
            isLoading: false
          });
        } catch (error) {
          console.error('Failed to fetch billing data:', error);
          set({ isLoading: false });
        }
      },

      // Change subscription plan
      selectPlan: async (planId: string) => {
        const { plans, currentPlan } = get();
        const newPlan = plans.find(p => p.id === planId);
        
        if (!newPlan || newPlan.id === currentPlan?.id) {
          return false;
        }
        
        set({ isUpdatingPlan: true });
        
        try {
          // In production: await api.post('/billing/subscription', { planId });
          await new Promise(resolve => setTimeout(resolve, 1000));
          
          const now = new Date();
          set({
            currentPlan: newPlan,
            subscription: {
              id: `sub_${Date.now()}`,
              planId: newPlan.id,
              status: 'active',
              currentPeriodStart: now.toISOString(),
              currentPeriodEnd: new Date(now.getFullYear(), now.getMonth() + 1, now.getDate()).toISOString(),
              cancelAtPeriodEnd: false
            },
            usage: {
              ...get().usage!,
              aiTasksLimit: newPlan.limits.aiTasks,
              storageLimit: newPlan.limits.storage,
              aiEmployeesLimit: newPlan.limits.aiEmployees,
              projectsLimit: newPlan.limits.projects
            },
            isUpdatingPlan: false,
            showPlanModal: false
          });
          
          return true;
        } catch (error) {
          console.error('Failed to update plan:', error);
          set({ isUpdatingPlan: false });
          return false;
        }
      },

      // Cancel subscription
      cancelSubscription: async () => {
        set({ isUpdatingPlan: true });
        
        try {
          // In production: await api.post('/billing/subscription/cancel');
          await new Promise(resolve => setTimeout(resolve, 1000));
          
          set(state => ({
            subscription: state.subscription ? {
              ...state.subscription,
              cancelAtPeriodEnd: true
            } : null,
            isUpdatingPlan: false,
            showCancelModal: false
          }));
          
          return true;
        } catch (error) {
          console.error('Failed to cancel subscription:', error);
          set({ isUpdatingPlan: false });
          return false;
        }
      },

      // Resume cancelled subscription
      resumeSubscription: async () => {
        set({ isUpdatingPlan: true });
        
        try {
          // In production: await api.post('/billing/subscription/resume');
          await new Promise(resolve => setTimeout(resolve, 1000));
          
          set(state => ({
            subscription: state.subscription ? {
              ...state.subscription,
              cancelAtPeriodEnd: false
            } : null,
            isUpdatingPlan: false
          }));
          
          return true;
        } catch (error) {
          console.error('Failed to resume subscription:', error);
          set({ isUpdatingPlan: false });
          return false;
        }
      },

      // Add payment method
      addPaymentMethod: async (paymentDetails: Partial<PaymentMethod>) => {
        set({ isUpdatingPayment: true });
        
        try {
          // In production: await api.post('/billing/payment-methods', paymentDetails);
          await new Promise(resolve => setTimeout(resolve, 1000));
          
          const newPaymentMethod: PaymentMethod = {
            id: `pm_${Date.now()}`,
            type: paymentDetails.type || 'card',
            brand: paymentDetails.brand || 'visa',
            last4: paymentDetails.last4 || '0000',
            expiryMonth: paymentDetails.expiryMonth || 12,
            expiryYear: paymentDetails.expiryYear || 2026,
            isDefault: get().paymentMethods.length === 0
          };
          
          set(state => ({
            paymentMethods: [...state.paymentMethods, newPaymentMethod],
            isUpdatingPayment: false,
            showPaymentModal: false
          }));
          
          return true;
        } catch (error) {
          console.error('Failed to add payment method:', error);
          set({ isUpdatingPayment: false });
          return false;
        }
      },

      // Remove payment method
      removePaymentMethod: async (paymentMethodId: string) => {
        set({ isUpdatingPayment: true });
        
        try {
          // In production: await api.delete(`/billing/payment-methods/${paymentMethodId}`);
          await new Promise(resolve => setTimeout(resolve, 500));
          
          set(state => ({
            paymentMethods: state.paymentMethods.filter(pm => pm.id !== paymentMethodId),
            isUpdatingPayment: false
          }));
          
          return true;
        } catch (error) {
          console.error('Failed to remove payment method:', error);
          set({ isUpdatingPayment: false });
          return false;
        }
      },

      // Set default payment method
      setDefaultPaymentMethod: async (paymentMethodId: string) => {
        set({ isUpdatingPayment: true });
        
        try {
          // In production: await api.post(`/billing/payment-methods/${paymentMethodId}/default`);
          await new Promise(resolve => setTimeout(resolve, 500));
          
          set(state => ({
            paymentMethods: state.paymentMethods.map(pm => ({
              ...pm,
              isDefault: pm.id === paymentMethodId
            })),
            isUpdatingPayment: false
          }));
          
          return true;
        } catch (error) {
          console.error('Failed to set default payment method:', error);
          set({ isUpdatingPayment: false });
          return false;
        }
      },

      // Download invoice
      downloadInvoice: async (invoiceId: string) => {
        const invoice = get().invoices.find(inv => inv.id === invoiceId);
        
        if (!invoice) {
          console.error('Invoice not found');
          return;
        }
        
        try {
          // In production: const response = await api.get(`/billing/invoices/${invoiceId}/download`);
          // Then create blob and download
          
          // For now, simulate download
          console.log(`Downloading invoice: ${invoiceId}`);
          
          // Create a mock PDF download
          const invoiceDate = new Date(invoice.date);
          const filename = `Cyrenza_Invoice_${invoiceDate.toISOString().slice(0, 7)}.pdf`;
          
          // In production, you'd get the actual PDF blob from the API
          // For demo, we'll just show an alert
          alert(`Invoice downloaded: ${filename}\n\nIn production, this would download the actual PDF from: ${invoice.pdfUrl}`);
          
        } catch (error) {
          console.error('Failed to download invoice:', error);
        }
      },

      // Refresh usage data
      refreshUsage: async () => {
        try {
          // In production: const response = await api.get('/billing/usage');
          await new Promise(resolve => setTimeout(resolve, 300));
          
          set({ usage: generateMockUsage() });
        } catch (error) {
          console.error('Failed to refresh usage:', error);
        }
      },

      // Modal controls
      setShowPlanModal: (show: boolean) => set({ showPlanModal: show }),
      setShowPaymentModal: (show: boolean) => set({ showPaymentModal: show }),
      setShowCancelModal: (show: boolean) => set({ showCancelModal: show })
    }),
    {
      name: 'cyrenza-billing',
      partialize: (state) => ({
        // Only persist these fields
        currentPlan: state.currentPlan,
        subscription: state.subscription,
        paymentMethods: state.paymentMethods
      })
    }
  )
);

// Helper functions
export const formatCurrency = (amount: number): string => {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD'
  }).format(amount);
};

export const formatDate = (dateString: string): string => {
  return new Date(dateString).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric'
  });
};

export const formatStorage = (gb: number): string => {
  if (gb >= 1000) {
    return `${(gb / 1000).toFixed(1)} TB`;
  }
  return `${gb} GB`;
};

export const getUsagePercentage = (used: number, limit: number | 'unlimited'): number => {
  if (limit === 'unlimited') return 0;
  return Math.min((used / limit) * 100, 100);
};
