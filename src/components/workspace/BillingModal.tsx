import React, { useState } from 'react';
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle
} from '@/components/ui/dotted-dialog';
import { Button } from '@/components/ui/button';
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

// Mock data - replace with real API calls
const mockBillingData = {
  currentPlan: 'PROFESSIONAL',
  billingCycle: {
    startDate: '2025-09-15',
    endDate: '2025-10-15',
    daysRemaining: 0
  },
  requests: {
    used: 1245,
    total: 1900,
    remaining: 655
  },
  wallet: {
    balance: 180.50,
    lastRecharge: '2025-10-10',
    autoRechargeEnabled: true,
    minBalance: 60
  },
  billingDetails: {
    cardLast4: '4242',
    cardBrand: 'Visa',
    email: 'billing@company.com'
  }
};

const mockInvoices = [
  {
    id: 'INV-2025-10',
    date: '2025-10-01',
    description: 'Monthly Subscription - Professional',
    amount: 999.00,
    status: 'Paid',
    downloadUrl: '#'
  },
  {
    id: 'INV-2025-09',
    date: '2025-09-01',
    description: 'Monthly Subscription - Professional',
    amount: 999.00,
    status: 'Paid',
    downloadUrl: '#'
  },
  {
    id: 'INV-2025-08',
    date: '2025-08-15',
    description: 'Overage Charges',
    amount: 120.00,
    status: 'Paid',
    downloadUrl: '#'
  },
  {
    id: 'INV-2025-08',
    date: '2025-08-01',
    description: 'Monthly Subscription - Professional',
    amount: 999.00,
    status: 'Paid',
    downloadUrl: '#'
  },
  {
    id: 'INV-2025-07',
    date: '2025-07-01',
    description: 'Monthly Subscription - Professional',
    amount: 999.00,
    status: 'Paid',
    downloadUrl: '#'
  }
];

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
      <DialogContent className="max-w-4xl max-h-[85vh] overflow-hidden border-0 bg-white/95 backdrop-blur-sm p-0 [&>button]:hidden">
        <DialogHeader className="sr-only">
          <DialogTitle>Billing & Wallet</DialogTitle>
        </DialogHeader>

        <div className="flex h-[600px]">
          {/* Sidebar */}
          <div className="w-48 bg-gray-50 border-r border-gray-200 p-3 flex-shrink-0">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-normal text-black tracking-tighter">Billing</h2>
              <Button variant="ghost" size="sm" onClick={onClose}>
                <X className="w-4 h-4" />
              </Button>
            </div>
            
            <nav className="space-y-1">
              <button
                onClick={() => setActiveTab('overview')}
                className={`w-full flex items-center gap-2 px-2 py-1.5 text-left rounded-md transition-colors text-xs font-normal tracking-tighter ${
                  activeTab === 'overview'
                    ? 'bg-gray-900 text-white'
                    : 'text-gray-800 hover:bg-gray-100'
                }`}
              >
                <Wallet className="w-3 h-3" />
                <span>Overview</span>
              </button>
              <button
                onClick={() => setActiveTab('invoices')}
                className={`w-full flex items-center gap-2 px-2 py-1.5 text-left rounded-md transition-colors text-xs font-normal tracking-tighter ${
                  activeTab === 'invoices'
                    ? 'bg-gray-900 text-white'
                    : 'text-gray-800 hover:bg-gray-100'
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
                  <h3 className="text-sm font-normal text-black tracking-tighter mb-3">Billing Cycle</h3>
                  <div className="p-4 border border-gray-200 rounded-lg bg-gray-50">
                    <div className="grid grid-cols-3 gap-4">
                      <div>
                        <div className="flex items-center gap-2 mb-1">
                          <Calendar className="w-4 h-4 text-gray-600" />
                          <span className="text-xs text-gray-600 font-normal tracking-tighter">Current Period</span>
                        </div>
                        <p className="text-sm font-normal text-black tracking-tighter">
                          {new Date(mockBillingData.billingCycle.startDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })} - {new Date(mockBillingData.billingCycle.endDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                        </p>
                      </div>
                      <div>
                        <span className="text-xs text-gray-600 font-normal tracking-tighter block mb-1">Next Billing</span>
                        <p className="text-sm font-normal text-black tracking-tighter">
                          {new Date(new Date(mockBillingData.billingCycle.endDate).getTime() + 86400000).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                        </p>
                      </div>
                      <div>
                        <span className="text-xs text-gray-600 font-normal tracking-tighter block mb-1">Days Until Renewal</span>
                        <p className="text-sm font-normal text-black tracking-tighter">
                          {mockBillingData.billingCycle.daysRemaining} days
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Requests Usage */}
                <div>
                  <h3 className="text-sm font-normal text-black tracking-tighter mb-3">Request Usage</h3>
                  <div className="p-4 border border-gray-200 rounded-lg">
                    <div className="flex items-center justify-between mb-3">
                      <div>
                        <p className="text-lg font-normal text-black tracking-tighter">
                          {mockBillingData.requests.used.toLocaleString()} / {mockBillingData.requests.total.toLocaleString()}
                        </p>
                        <p className="text-xs text-gray-600 font-normal tracking-tighter">
                          {mockBillingData.requests.remaining.toLocaleString()} requests remaining
                        </p>
                      </div>
                      {isLowRequests && (
                        <div className="flex items-center gap-2 px-3 py-1 bg-yellow-100 rounded-full">
                          <AlertCircle className="w-3 h-3 text-yellow-700" />
                          <span className="text-xs text-yellow-700 font-normal tracking-tighter">Low Balance</span>
                        </div>
                      )}
                    </div>
                    
                    {/* Progress Bar */}
                    <div className="w-full h-2 bg-gray-200 rounded-full overflow-hidden">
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
                      <div className="mt-3 pt-3 border-t border-gray-200">
                        <p className="text-xs text-gray-600 font-normal tracking-tighter mb-1">Overage Rate</p>
                        <p className="text-sm font-normal text-black tracking-tighter">
                          ${currentPlan.overageRate.toFixed(2)} per request
                        </p>
                        {hasVolumeDiscount && currentPlan.volumeDiscount && (
                          <p className="text-xs text-gray-600 font-normal tracking-tighter mt-1">
                            {currentPlan.volumeDiscount.discount}% discount above {currentPlan.volumeDiscount.threshold.toLocaleString()} requests (${currentPlan.volumeDiscount.rate.toFixed(2)}/request)
                          </p>
                        )}
                      </div>
                    )}
                  </div>
                </div>

                {/* Current Plan */}
                <div>
                  <h3 className="text-sm font-normal text-black tracking-tighter mb-3">Current Plan</h3>
                  <div className="p-4 border border-gray-200 rounded-lg bg-gradient-to-br from-gray-50 to-white">
                    <div className="flex items-start justify-between mb-3">
                      <div>
                        <h4 className="text-lg font-normal text-black tracking-tighter">{currentPlan.name}</h4>
                        <p className="text-xs text-gray-600 font-normal tracking-tighter">Billed monthly</p>
                      </div>
                      <div className="text-right">
                        <p className="text-2xl font-normal text-black tracking-tighter">${currentPlan.baseFee?.toLocaleString()}</p>
                        <p className="text-xs text-gray-600 font-normal tracking-tighter">/month</p>
                      </div>
                    </div>
                    
                    <div className="space-y-2 mb-3">
                      {isPaidPlan ? (
                        <>
                          <div className="flex items-center justify-between py-1">
                            <span className="text-xs text-gray-600 font-normal tracking-tighter">Included Requests</span>
                            <span className="text-xs text-black font-normal tracking-tighter">{currentPlan.includedRequests.toLocaleString()}</span>
                          </div>
                          <div className="flex items-center justify-between py-1">
                            <span className="text-xs text-gray-600 font-normal tracking-tighter">Overage Rate</span>
                            <span className="text-xs text-black font-normal tracking-tighter">${currentPlan.overageRate.toFixed(2)}/request</span>
                          </div>
                          {hasVolumeDiscount && currentPlan.volumeDiscount && (
                            <div className="flex items-center justify-between py-1">
                              <span className="text-xs text-gray-600 font-normal tracking-tighter">Volume Discount</span>
                              <span className="text-xs text-black font-normal tracking-tighter">{currentPlan.volumeDiscount.discount}% off</span>
                            </div>
                          )}
                        </>
                      ) : (
                        <>
                          <div className="flex items-center justify-between py-1">
                            <span className="text-xs text-gray-600 font-normal tracking-tighter">Price Per Request</span>
                            <span className="text-xs text-black font-normal tracking-tighter">${currentPlan.pricePerRequest.toFixed(2)}</span>
                          </div>
                          <div className="flex items-center justify-between py-1">
                            <span className="text-xs text-gray-600 font-normal tracking-tighter">Initial Credit</span>
                            <span className="text-xs text-black font-normal tracking-tighter">${currentPlan.initialCredit}</span>
                          </div>
                          <div className="flex items-center justify-between py-1">
                            <span className="text-xs text-gray-600 font-normal tracking-tighter">Signup Fee</span>
                            <span className="text-xs text-black font-normal tracking-tighter">${currentPlan.signupFee}</span>
                          </div>
                        </>
                      )}
                    </div>

                    <Button variant="outline" size="sm" className="w-full h-8 text-xs font-normal tracking-tighter">
                      <TrendingUp className="w-3 h-3 mr-1" />
                      Upgrade Plan
                    </Button>
                  </div>
                </div>

                {/* Wallet Balance */}
                <div>
                  <h3 className="text-sm font-normal text-black tracking-tighter mb-3">Wallet Balance</h3>
                  <div className="p-4 border border-gray-200 rounded-lg bg-gray-50">
                    <div className="flex items-center justify-between mb-3">
                      <div>
                        <p className="text-xs text-gray-600 font-normal tracking-tighter mb-1">Available Balance</p>
                        <p className="text-2xl font-normal text-black tracking-tighter">${mockBillingData.wallet.balance.toFixed(2)}</p>
                      </div>
                      <div className="flex items-center gap-2 px-3 py-1 bg-green-100 rounded-full">
                        <div className="w-2 h-2 bg-green-500 rounded-full" />
                        <span className="text-xs text-green-700 font-normal tracking-tighter">Active</span>
                      </div>
                    </div>
                    
                    <div className="grid grid-cols-2 gap-3 mb-3">
                      <div>
                        <span className="text-xs text-gray-600 font-normal tracking-tighter block mb-1">Minimum Balance</span>
                        <p className="text-sm font-normal text-black tracking-tighter">${mockBillingData.wallet.minBalance.toFixed(2)}</p>
                      </div>
                      <div>
                        <span className="text-xs text-gray-600 font-normal tracking-tighter block mb-1">Last Recharge</span>
                        <p className="text-sm font-normal text-black tracking-tighter">
                          {new Date(mockBillingData.wallet.lastRecharge).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center justify-between p-2 bg-white rounded border border-gray-200 mb-3">
                      <div className="flex items-center gap-2">
                        <div className={`w-2 h-2 rounded-full ${mockBillingData.wallet.autoRechargeEnabled ? 'bg-green-500' : 'bg-gray-300'}`} />
                        <span className="text-xs text-gray-800 font-normal tracking-tighter">Auto-recharge enabled</span>
                      </div>
                      <span className="text-xs text-gray-600 font-normal tracking-tighter">+$100 when below $100</span>
                    </div>

                    <Button size="sm" className="w-full h-8 text-xs font-normal tracking-tighter">
                      <Wallet className="w-3 h-3 mr-1" />
                      Add Funds
                    </Button>
                  </div>
                </div>

                {/* Billing Details */}
                <div>
                  <h3 className="text-sm font-normal text-black tracking-tighter mb-3">Billing Details</h3>
                  <div className="p-4 border border-gray-200 rounded-lg">
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-xs text-gray-600 font-normal tracking-tighter mb-1">Payment Method</p>
                          <div className="flex items-center gap-2">
                            <CreditCard className="w-4 h-4 text-gray-600" />
                            <span className="text-sm font-normal text-black tracking-tighter">
                              {mockBillingData.billingDetails.cardBrand} •••• {mockBillingData.billingDetails.cardLast4}
                            </span>
                          </div>
                        </div>
                        <Button variant="outline" size="sm" className="h-7 text-xs font-normal tracking-tighter">
                          Update
                        </Button>
                      </div>
                      
                      <div className="pt-3 border-t border-gray-200">
                        <p className="text-xs text-gray-600 font-normal tracking-tighter mb-1">Billing Email</p>
                        <p className="text-sm font-normal text-black tracking-tighter">{mockBillingData.billingDetails.email}</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'invoices' && (
              <div className="space-y-4">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-sm font-normal text-black tracking-tighter">Invoice History</h3>
                  <Button variant="outline" size="sm" className="h-7 text-xs font-normal tracking-tighter">
                    <Download className="w-3 h-3 mr-1" />
                    Download All
                  </Button>
                </div>

                {/* Invoices Table */}
                <div className="border border-gray-200 rounded-lg overflow-hidden">
                  <table className="w-full">
                    <thead className="bg-gray-50 border-b border-gray-200">
                      <tr>
                        <th className="text-left px-4 py-2 text-xs font-normal text-gray-800 tracking-tighter">Invoice ID</th>
                        <th className="text-left px-4 py-2 text-xs font-normal text-gray-800 tracking-tighter">Date</th>
                        <th className="text-left px-4 py-2 text-xs font-normal text-gray-800 tracking-tighter">Description</th>
                        <th className="text-right px-4 py-2 text-xs font-normal text-gray-800 tracking-tighter">Amount</th>
                        <th className="text-center px-4 py-2 text-xs font-normal text-gray-800 tracking-tighter">Status</th>
                        <th className="text-center px-4 py-2 text-xs font-normal text-gray-800 tracking-tighter">Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {mockInvoices.map((invoice, index) => (
                        <tr key={invoice.id + index} className="border-b border-gray-100 hover:bg-gray-50 transition-colors">
                          <td className="px-4 py-3 text-xs font-normal text-black tracking-tighter">{invoice.id}</td>
                          <td className="px-4 py-3 text-xs text-gray-800 font-normal tracking-tighter">
                            {new Date(invoice.date).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })}
                          </td>
                          <td className="px-4 py-3 text-xs text-gray-800 font-normal tracking-tighter">{invoice.description}</td>
                          <td className="px-4 py-3 text-xs font-normal text-black tracking-tighter text-right">
                            ${invoice.amount.toFixed(2)}
                          </td>
                          <td className="px-4 py-3 text-center">
                            <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-normal tracking-tighter ${
                              invoice.status === 'Paid' 
                                ? 'bg-green-100 text-green-700' 
                                : 'bg-yellow-100 text-yellow-700'
                            }`}>
                              {invoice.status}
                            </span>
                          </td>
                          <td className="px-4 py-3 text-center">
                            <Button variant="ghost" size="sm" className="h-6 text-xs font-normal tracking-tighter">
                              <Download className="w-3 h-3" />
                            </Button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* Billing Notes */}
                <div className="p-3 border border-gray-200 rounded-lg bg-gray-50">
                  <p className="text-xs text-gray-600 font-normal tracking-tighter">
                    <strong className="text-black">Note:</strong> All invoices include detailed breakdowns of base fees, overages, and wallet transactions. 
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
