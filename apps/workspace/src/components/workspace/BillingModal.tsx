import React, { useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/overlay/dotted-dialog';
import { Button } from '@/components/ui/primitives/button';
import {
  X,
  Wallet,
  Download,
  CreditCard,
  Calendar,
  TrendingUp,
  AlertCircle
} from 'lucide-react';

interface BillingModalProps {
  isOpen: boolean;
  onClose: () => void;
}

// Plan types
const PLANS = {
  PROFESSIONAL: {
    name: 'Professional',
    baseFee: 999,
    includedRequests: 1900,
    overageRate: 1.20,
    volumeDiscount: null
  },
  BUSINESS: {
    name: 'Business',
    baseFee: 2999,
    includedRequests: 5800,
    overageRate: 0.75,
    volumeDiscount: {
      threshold: 11600,
      rate: 0.15,
      discount: 20
    }
  },
  ENTERPRISE: {
    name: 'Enterprise',
    baseFee: 9999,
    includedRequests: 19500,
    overageRate: 0.50,
    volumeDiscount: {
      threshold: 39000,
      rate: 0.15,
      discount: 30
    }
  },
  PAY_PER_USE: {
    name: 'Pay Per Use',
    baseFee: 0,
    signupFee: 60,
    pricePerRequest: 1.50,
    initialCredit: 30,
    minBalance: 8,
    autoRecharge: 10
  }
};

// PRODUCTION: Real billing data should be loaded from API
// Mock data removed - using default/empty state
const mockBillingData = {
  currentPlan: 'PAY_PER_USE', // Default to pay-per-use for new users
  billingCycle: {
    startDate: new Date().toISOString().split('T')[0],
    endDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    daysRemaining: 30
  },
  requests: {
    used: 0,
    total: 20, // Initial credit requests
    remaining: 20
  },
  wallet: {
    balance: 30.00, // Initial credit
    lastRecharge: new Date().toISOString().split('T')[0],
    autoRechargeEnabled: false,
    minBalance: 8
  },
  billingDetails: {
    cardLast4: '',
    cardBrand: '',
    email: ''
  }
};

// PRODUCTION: Invoices should be loaded from API
const mockInvoices: any[] = [];

export const BillingModal: React.FC<BillingModalProps> = ({
  isOpen,
  onClose
}) => {
  const [activeTab, setActiveTab] = useState<'overview' | 'invoices'>('overview');
  const currentPlan = PLANS[mockBillingData.currentPlan as keyof typeof PLANS];

  const requestsPercentage = (mockBillingData.requests.used / mockBillingData.requests.total) * 100;
  const isLowRequests = mockBillingData.requests.remaining < 100;

  // Type guards
  const isPaidPlan = 'includedRequests' in currentPlan;
  const hasVolumeDiscount = isPaidPlan && currentPlan.volumeDiscount !== null;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[85vh] overflow-hidden border border-border bg-card/95 backdrop-blur-sm p-0 [&>button]:hidden">
        <DialogHeader className="sr-only">
          <DialogTitle>Billing & Wallet</DialogTitle>
          <DialogDescription>Manage your billing plan and wallet</DialogDescription>
        </DialogHeader>

        <div className="flex h-[600px]">
          {/* Sidebar */}
          <div className="w-48 bg-muted border-r border-border p-3 flex-shrink-0">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-normal text-foreground tracking-[-0.025em]">Billing</h2>
              <Button variant="ghost" size="sm" onClick={onClose} aria-label="Close billing">
                <X className="w-4 h-4" />
              </Button>
            </div>

            <nav className="space-y-1">
              <button
                onClick={() => setActiveTab('overview')}
                className={`w-full flex items-center gap-2 px-2 py-1.5 text-left rounded-md transition-colors text-xs font-normal tracking-[-0.025em] ${
                  activeTab === 'overview'
                    ? 'bg-foreground text-background'
                    : 'text-muted-foreground hover:bg-accent'
                }`}
              >
                <Wallet className="w-3 h-3" />
                <span>Overview</span>
              </button>
              <button
                onClick={() => setActiveTab('invoices')}
                className={`w-full flex items-center gap-2 px-2 py-1.5 text-left rounded-md transition-colors text-xs font-normal tracking-[-0.025em] ${
                  activeTab === 'invoices'
                    ? 'bg-foreground text-background'
                    : 'text-muted-foreground hover:bg-accent'
                }`}
              >
                <CreditCard className="w-3 h-3" />
                <span>Invoices</span>
              </button>
            </nav>
          </div>

          {/* Content */}
          <div className="flex-1 p-6 overflow-y-auto">
            {activeTab === 'overview' && (
              <div className="space-y-6">
                {/* Billing Cycle */}
                <div>
                  <h3 className="text-sm font-normal text-foreground tracking-[-0.025em] mb-3">Billing Cycle</h3>
                  <div className="p-4 border border-border rounded-lg bg-muted">
                    <div className="grid grid-cols-3 gap-4">
                      <div>
                        <div className="flex items-center gap-2 mb-1">
                          <Calendar className="w-4 h-4 text-muted-foreground" />
                          <span className="text-xs text-muted-foreground font-normal tracking-[-0.025em]">Current Period</span>
                        </div>
                        <p className="text-sm font-normal text-foreground tracking-[-0.025em]">
                          {new Date(mockBillingData.billingCycle.startDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })} - {new Date(mockBillingData.billingCycle.endDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                        </p>
                      </div>
                      <div>
                        <span className="text-xs text-muted-foreground font-normal tracking-[-0.025em] block mb-1">Next Billing</span>
                        <p className="text-sm font-normal text-foreground tracking-[-0.025em]">
                          {new Date(new Date(mockBillingData.billingCycle.endDate).getTime() + 86400000).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                        </p>
                      </div>
                      <div>
                        <span className="text-xs text-muted-foreground font-normal tracking-[-0.025em] block mb-1">Days Until Renewal</span>
                        <p className="text-sm font-normal text-foreground tracking-[-0.025em]">
                          {mockBillingData.billingCycle.daysRemaining} days
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Requests Usage */}
                <div>
                  <h3 className="text-sm font-normal text-foreground tracking-[-0.025em] mb-3">Request Usage</h3>
                  <div className="p-4 border border-border rounded-lg">
                    <div className="flex items-center justify-between mb-3">
                      <div>
                        <p className="text-lg font-normal text-foreground tracking-[-0.025em]">
                          {mockBillingData.requests.used.toLocaleString()} / {mockBillingData.requests.total.toLocaleString()}
                        </p>
                        <p className="text-xs text-muted-foreground font-normal tracking-[-0.025em]">
                          {mockBillingData.requests.remaining.toLocaleString()} requests remaining
                        </p>
                      </div>
                      {isLowRequests && (
                        <div className="flex items-center gap-2 px-3 py-1 bg-yellow-100 dark:bg-yellow-900/30 rounded-full">
                          <AlertCircle className="w-3 h-3 text-yellow-700 dark:text-yellow-400" />
                          <span className="text-xs text-yellow-700 dark:text-yellow-400 font-normal tracking-[-0.025em]">Low Balance</span>
                        </div>
                      )}
                    </div>

                    {/* Progress Bar */}
                    <div className="w-full h-2 bg-muted rounded-full overflow-hidden">
                      <div
                        className={`h-full transition-all ${
                          requestsPercentage > 90 ? 'bg-red-500' :
                          requestsPercentage > 70 ? 'bg-yellow-500' :
                          'bg-green-500'
                        }`}
                        style={{ width: `${requestsPercentage}%` }}
                      />
                    </div>

                    {isPaidPlan && (
                      <div className="mt-3 pt-3 border-t border-border">
                        <p className="text-xs text-muted-foreground font-normal tracking-[-0.025em] mb-1">Overage Rate</p>
                        <p className="text-sm font-normal text-foreground tracking-[-0.025em]">
                          ${currentPlan.overageRate.toFixed(2)} per request
                        </p>
                        {hasVolumeDiscount && currentPlan.volumeDiscount && (
                          <p className="text-xs text-muted-foreground font-normal tracking-[-0.025em] mt-1">
                            {currentPlan.volumeDiscount.discount}% discount above {currentPlan.volumeDiscount.threshold.toLocaleString()} requests (${currentPlan.volumeDiscount.rate.toFixed(2)}/request)
                          </p>
                        )}
                      </div>
                    )}
                  </div>
                </div>

                {/* Current Plan */}
                <div>
                  <h3 className="text-sm font-normal text-foreground tracking-[-0.025em] mb-3">Current Plan</h3>
                  <div className="p-4 border border-border rounded-lg bg-gradient-to-br from-muted to-card">
                    <div className="flex items-start justify-between mb-3">
                      <div>
                        <h4 className="text-lg font-normal text-foreground tracking-[-0.025em]">{currentPlan.name}</h4>
                        <p className="text-xs text-muted-foreground font-normal tracking-[-0.025em]">Billed monthly</p>
                      </div>
                      <div className="text-right">
                        <p className="text-2xl font-normal text-foreground tracking-[-0.025em]">${currentPlan.baseFee?.toLocaleString()}</p>
                        <p className="text-xs text-muted-foreground font-normal tracking-[-0.025em]">/month</p>
                      </div>
                    </div>

                    <div className="space-y-2 mb-3">
                      {isPaidPlan ? (
                        <>
                          <div className="flex items-center justify-between py-1">
                            <span className="text-xs text-muted-foreground font-normal tracking-[-0.025em]">Included Requests</span>
                            <span className="text-xs text-foreground font-normal tracking-[-0.025em]">{currentPlan.includedRequests.toLocaleString()}</span>
                          </div>
                          <div className="flex items-center justify-between py-1">
                            <span className="text-xs text-muted-foreground font-normal tracking-[-0.025em]">Overage Rate</span>
                            <span className="text-xs text-foreground font-normal tracking-[-0.025em]">${currentPlan.overageRate.toFixed(2)}/request</span>
                          </div>
                          {hasVolumeDiscount && currentPlan.volumeDiscount && (
                            <div className="flex items-center justify-between py-1">
                              <span className="text-xs text-muted-foreground font-normal tracking-[-0.025em]">Volume Discount</span>
                              <span className="text-xs text-foreground font-normal tracking-[-0.025em]">{currentPlan.volumeDiscount.discount}% off</span>
                            </div>
                          )}
                        </>
                      ) : (
                        <>
                          <div className="flex items-center justify-between py-1">
                            <span className="text-xs text-muted-foreground font-normal tracking-[-0.025em]">Price Per Request</span>
                            <span className="text-xs text-foreground font-normal tracking-[-0.025em]">${currentPlan.pricePerRequest.toFixed(2)}</span>
                          </div>
                          <div className="flex items-center justify-between py-1">
                            <span className="text-xs text-muted-foreground font-normal tracking-[-0.025em]">Initial Credit</span>
                            <span className="text-xs text-foreground font-normal tracking-[-0.025em]">${currentPlan.initialCredit}</span>
                          </div>
                          <div className="flex items-center justify-between py-1">
                            <span className="text-xs text-muted-foreground font-normal tracking-[-0.025em]">Signup Fee</span>
                            <span className="text-xs text-foreground font-normal tracking-[-0.025em]">${currentPlan.signupFee}</span>
                          </div>
                        </>
                      )}
                    </div>

                    <Button variant="outline" size="sm" className="w-full h-8 text-xs font-normal tracking-[-0.025em]">
                      <TrendingUp className="w-3 h-3 mr-1" />
                      Upgrade Plan
                    </Button>
                  </div>
                </div>

                {/* Wallet Balance */}
                <div>
                  <h3 className="text-sm font-normal text-foreground tracking-[-0.025em] mb-3">Wallet Balance</h3>
                  <div className="p-4 border border-border rounded-lg bg-muted">
                    <div className="flex items-center justify-between mb-3">
                      <div>
                        <p className="text-xs text-muted-foreground font-normal tracking-[-0.025em] mb-1">Available Balance</p>
                        <p className="text-2xl font-normal text-foreground tracking-[-0.025em]">${mockBillingData.wallet.balance.toFixed(2)}</p>
                      </div>
                      <div className="flex items-center gap-2 px-3 py-1 bg-green-100 dark:bg-green-900/30 rounded-full">
                        <div className="w-2 h-2 bg-green-500 rounded-full" />
                        <span className="text-xs text-green-700 dark:text-green-400 font-normal tracking-[-0.025em]">Active</span>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3 mb-3">
                      <div>
                        <span className="text-xs text-muted-foreground font-normal tracking-[-0.025em] block mb-1">Minimum Balance</span>
                        <p className="text-sm font-normal text-foreground tracking-[-0.025em]">${mockBillingData.wallet.minBalance.toFixed(2)}</p>
                      </div>
                      <div>
                        <span className="text-xs text-muted-foreground font-normal tracking-[-0.025em] block mb-1">Last Recharge</span>
                        <p className="text-sm font-normal text-foreground tracking-[-0.025em]">
                          {new Date(mockBillingData.wallet.lastRecharge).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center justify-between p-2 bg-card rounded border border-border mb-3">
                      <div className="flex items-center gap-2">
                        <div className={`w-2 h-2 rounded-full ${mockBillingData.wallet.autoRechargeEnabled ? 'bg-green-500' : 'bg-muted-foreground/30'}`} />
                        <span className="text-xs text-foreground font-normal tracking-[-0.025em]">Auto-recharge enabled</span>
                      </div>
                      <span className="text-xs text-muted-foreground font-normal tracking-[-0.025em]">+$100 when below $100</span>
                    </div>

                    <Button size="sm" className="w-full h-8 text-xs font-normal tracking-[-0.025em]">
                      <Wallet className="w-3 h-3 mr-1" />
                      Add Funds
                    </Button>
                  </div>
                </div>

                {/* Billing Details */}
                <div>
                  <h3 className="text-sm font-normal text-foreground tracking-[-0.025em] mb-3">Billing Details</h3>
                  <div className="p-4 border border-border rounded-lg">
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-xs text-muted-foreground font-normal tracking-[-0.025em] mb-1">Payment Method</p>
                          <div className="flex items-center gap-2">
                            <CreditCard className="w-4 h-4 text-muted-foreground" />
                            <span className="text-sm font-normal text-foreground tracking-[-0.025em]">
                              {mockBillingData.billingDetails.cardBrand} •••• {mockBillingData.billingDetails.cardLast4}
                            </span>
                          </div>
                        </div>
                        <Button variant="outline" size="sm" className="h-7 text-xs font-normal tracking-[-0.025em]">
                          Update
                        </Button>
                      </div>

                      <div className="pt-3 border-t border-border">
                        <p className="text-xs text-muted-foreground font-normal tracking-[-0.025em] mb-1">Billing Email</p>
                        <p className="text-sm font-normal text-foreground tracking-[-0.025em]">{mockBillingData.billingDetails.email}</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'invoices' && (
              <div className="space-y-4">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-sm font-normal text-foreground tracking-[-0.025em]">Invoice History</h3>
                  <Button variant="outline" size="sm" className="h-7 text-xs font-normal tracking-[-0.025em]">
                    <Download className="w-3 h-3 mr-1" />
                    Download All
                  </Button>
                </div>

                {/* Invoices Table */}
                <div className="border border-border rounded-lg overflow-hidden">
                  <table className="w-full">
                    <thead className="bg-muted border-b border-border">
                      <tr>
                        <th className="text-left px-4 py-2 text-xs font-normal text-muted-foreground tracking-[-0.025em]">Invoice ID</th>
                        <th className="text-left px-4 py-2 text-xs font-normal text-muted-foreground tracking-[-0.025em]">Date</th>
                        <th className="text-left px-4 py-2 text-xs font-normal text-muted-foreground tracking-[-0.025em]">Description</th>
                        <th className="text-right px-4 py-2 text-xs font-normal text-muted-foreground tracking-[-0.025em]">Amount</th>
                        <th className="text-center px-4 py-2 text-xs font-normal text-muted-foreground tracking-[-0.025em]">Status</th>
                        <th className="text-center px-4 py-2 text-xs font-normal text-muted-foreground tracking-[-0.025em]">Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {mockInvoices.map((invoice, index) => (
                        <tr key={invoice.id + index} className="border-b border-border hover:bg-accent/50 transition-colors">
                          <td className="px-4 py-3 text-xs font-normal text-foreground tracking-[-0.025em]">{invoice.id}</td>
                          <td className="px-4 py-3 text-xs text-muted-foreground font-normal tracking-[-0.025em]">
                            {new Date(invoice.date).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })}
                          </td>
                          <td className="px-4 py-3 text-xs text-muted-foreground font-normal tracking-[-0.025em]">{invoice.description}</td>
                          <td className="px-4 py-3 text-xs font-normal text-foreground tracking-[-0.025em] text-right">
                            ${invoice.amount.toFixed(2)}
                          </td>
                          <td className="px-4 py-3 text-center">
                            <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-normal tracking-[-0.025em] ${
                              invoice.status === 'Paid'
                                ? 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400'
                                : 'bg-yellow-100 dark:bg-yellow-900/30 text-yellow-700 dark:text-yellow-400'
                            }`}>
                              {invoice.status}
                            </span>
                          </td>
                          <td className="px-4 py-3 text-center">
                            <Button variant="ghost" size="sm" className="h-6 text-xs font-normal tracking-[-0.025em]" aria-label="Download invoice">
                              <Download className="w-3 h-3" />
                            </Button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* Billing Notes */}
                <div className="p-3 border border-border rounded-lg bg-muted">
                  <p className="text-xs text-muted-foreground font-normal tracking-[-0.025em]">
                    <strong className="text-foreground">Note:</strong> All invoices include detailed breakdowns of base fees, overages, and wallet transactions.
                    Pro-rated charges apply for mid-cycle plan changes. Wallet history and overage receipts are available for download anytime.
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};
