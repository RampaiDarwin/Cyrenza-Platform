/**
 * Cyrenza Billing Store Types
 */

// =============================================================================
// SUBSCRIPTION
// =============================================================================

export type SubscriptionStatus =
  | 'active'
  | 'trialing'
  | 'past_due'
  | 'cancelled';

export type PlanTier = 'free' | 'starter' | 'professional' | 'enterprise';

export interface Subscription {
  subscription_id: string;
  tenant_id?: string;
  plan: Plan;
  status: SubscriptionStatus;
  current_period_start: string;
  current_period_end: string;
  cancel_at_period_end: boolean;
  cancelled_at?: string;
  trial_end?: string;
  created_at?: string;
  // Component compatibility aliases
  planId?: string;
  currentPeriodEnd?: string;
}

export interface Plan {
  plan_id: string;
  name: string;
  tier?: PlanTier;
  price_monthly: number;
  price_yearly: number;
  currency?: string;
  features: string[];
  limits: PlanLimits;
  // Component compatibility alias
  id?: string;
}

export interface PlanLimits {
  ai_tasks: number | null;
  storage_gb: number | null;
  team_members: number | null;
  workspaces?: number;
  members_per_workspace?: number;
  storage_bytes?: number;
  api_calls_per_month?: number;
  agents?: number;
  workflows?: number;
  sources?: number;
}

// =============================================================================
// USAGE
// =============================================================================

export interface Usage {
  ai_tasks_used: number;
  ai_tasks_limit: number | null;
  storage_used_bytes: number;
  storage_limit_bytes: number | null;
  team_members: number;
  team_members_limit: number | null;
  period_start?: string;
  period_end?: string;
  metrics?: UsageMetrics;
}

export interface UsageMetrics {
  api_calls?: UsageMetric;
  storage_bytes?: UsageMetric;
  tokens_used?: UsageMetric;
  agent_executions?: UsageMetric;
  workflow_runs?: UsageMetric;
}

export interface UsageMetric {
  used: number;
  limit: number;
  percentage: number;
}

// =============================================================================
// INVOICE
// =============================================================================

export type InvoiceStatus = 'draft' | 'open' | 'paid' | 'pending' | 'failed' | 'void' | 'uncollectible';

export interface Invoice {
  invoice_id: string;
  tenant_id?: string;
  subscription_id?: string;
  status: InvoiceStatus;
  amount: number;
  currency: string;
  period_start?: string;
  period_end?: string;
  due_date?: string;
  invoice_date: string;
  paid_at?: string;
  pdf_url?: string;
  created_at: string;
  // Component compatibility aliases
  id?: string;
  date?: string;
}

// =============================================================================
// PAYMENT METHOD
// =============================================================================

export type PaymentMethodType = 'card' | 'bank' | 'bank_account' | 'paypal';

export interface PaymentMethod {
  payment_method_id: string;
  type: PaymentMethodType;
  is_default: boolean;
  card?: {
    brand: string;
    last4: string;
    exp_month: number;
    exp_year: number;
  };
  bank_account?: {
    bank_name: string;
    last4: string;
  };
  created_at: string;
  // Component compatibility aliases
  id?: string;
  isDefault?: boolean;
  brand?: string;
  last4?: string;
  expiryMonth?: number;
  expiryYear?: number;
}

// =============================================================================
// BILLING REQUESTS
// =============================================================================

export interface ChangePlanRequest {
  plan_id: string;
  billing_period: 'monthly' | 'yearly';
}

export interface AddPaymentMethodRequest {
  type: PaymentMethodType;
  token?: string;
  set_default?: boolean;
  // Component compatibility - card details
  cardNumber?: string;
  expiry?: string;
  cvc?: string;
  name?: string;
}

// =============================================================================
// BILLING STORE
// =============================================================================

export interface BillingState {
  // Subscription
  subscription: Subscription | null;
  availablePlans: Plan[];

  // Usage
  currentUsage: Usage | null;
  usageHistory: Usage[];

  // Invoices
  invoices: Invoice[];

  // Payment methods
  paymentMethods: PaymentMethod[];

  // Loading
  isLoading: boolean;
  isChangingPlan: boolean;
  error: string | null;
  
  // Component compatibility aliases
  plans: Plan[];
  usage: Usage | null;
  isUpdatingPlan: boolean;
  isUpdatingPayment: boolean;
}

export interface BillingActions {
  // Subscription actions
  fetchSubscription: () => Promise<void>;
  fetchPlans: () => Promise<void>;
  changePlan: (request: ChangePlanRequest) => Promise<void>;
  cancelSubscription: () => Promise<boolean>;
  resumeSubscription: () => Promise<void>;

  // Usage actions
  fetchUsage: () => Promise<void>;
  fetchUsageHistory: () => Promise<void>;

  // Invoice actions
  fetchInvoices: () => Promise<void>;
  downloadInvoice: (invoiceId: string) => Promise<void>;

  // Payment method actions
  fetchPaymentMethods: () => Promise<void>;
  addPaymentMethod: (request: AddPaymentMethodRequest) => Promise<boolean>;
  removePaymentMethod: (paymentMethodId: string) => Promise<void>;
  setDefaultPaymentMethod: (paymentMethodId: string) => Promise<void>;

  // State actions
  setError: (error: string | null) => void;
  reset: () => void;
  
  // Component compatibility aliases
  fetchBillingData: () => Promise<void>;
  selectPlan: (planId: string) => Promise<boolean>;
}

export type BillingStore = BillingState & BillingActions;
