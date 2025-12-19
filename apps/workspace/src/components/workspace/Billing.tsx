import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { CreditCard, Download, Calendar, CheckCircle, X, Plus, Trash2, AlertCircle } from 'lucide-react';
import { useThemeStore } from '@/store/theme';
import { useBillingStore } from '@/store/billing';

export function Billing() {
  const { resolvedTheme } = useThemeStore();
  const isDark = resolvedTheme === 'dark';

  // Billing store
  const {
    subscription,
    plans,
    paymentMethods,
    invoices,
    usage,
    isLoading,
    isUpdatingPlan,
    isUpdatingPayment,
    fetchBillingData,
    selectPlan,
    cancelSubscription,
    addPaymentMethod,
    removePaymentMethod,
    setDefaultPaymentMethod,
    downloadInvoice
  } = useBillingStore();

  // Modal states
  const [showUpgradeModal, setShowUpgradeModal] = useState(false);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [showCancelModal, setShowCancelModal] = useState(false);
  const [selectedPlanId, setSelectedPlanId] = useState<string | null>(null);

  // Payment form state
  const [cardNumber, setCardNumber] = useState('');
  const [expiryDate, setExpiryDate] = useState('');
  const [cvv, setCvv] = useState('');
  const [cardholderName, setCardholderName] = useState('');

  // Toast
  const [showToast, setShowToast] = useState(false);
  const [toastMessage, setToastMessage] = useState('');

  // Fetch billing data on mount
  useEffect(() => {
    fetchBillingData();
  }, [fetchBillingData]);

  // Get current plan
  const currentPlan = plans.find(p => p.id === subscription?.planId);

  // Handle plan upgrade
  const handleUpgrade = async (planId: string) => {
    const success = await selectPlan(planId);
    if (success) {
      setShowUpgradeModal(false);
      setToastMessage('Plan updated successfully');
      setShowToast(true);
      setTimeout(() => setShowToast(false), 3000);
    }
  };

  // Handle add payment method
  const handleAddPayment = async () => {
    if (!cardNumber || !expiryDate || !cvv || !cardholderName) return;

    const [month, year] = expiryDate.split('/');
    const success = await addPaymentMethod({
      type: 'card',
      last4: cardNumber.slice(-4),
      expiryMonth: parseInt(month, 10),
      expiryYear: parseInt(`20${year}`, 10),
      brand: 'visa',
    });

    if (success) {
      setShowPaymentModal(false);
      setCardNumber('');
      setExpiryDate('');
      setCvv('');
      setCardholderName('');
      setToastMessage('Payment method added');
      setShowToast(true);
      setTimeout(() => setShowToast(false), 3000);
    }
  };

  // Handle cancel subscription
  const handleCancelSubscription = async () => {
    const success = await cancelSubscription();
    if (success) {
      setShowCancelModal(false);
      setToastMessage('Subscription cancelled');
      setShowToast(true);
      setTimeout(() => setShowToast(false), 3000);
    }
  };

  // Handle invoice download
  const handleDownloadInvoice = async (invoiceId: string) => {
    await downloadInvoice(invoiceId);
    setToastMessage('Invoice downloaded');
    setShowToast(true);
    setTimeout(() => setShowToast(false), 3000);
  };

  // Format card number input
  const formatCardNumber = (value: string) => {
    const cleaned = value.replace(/\D/g, '');
    const formatted = cleaned.replace(/(\d{4})/g, '$1 ').trim();
    return formatted.slice(0, 19);
  };

  // Format expiry date input
  const formatExpiryDate = (value: string) => {
    const cleaned = value.replace(/\D/g, '');
    if (cleaned.length >= 2) {
      return `${cleaned.slice(0, 2)}/${cleaned.slice(2, 4)}`;
    }
    return cleaned;
  };

  if (isLoading) {
    return (
      <div className={`h-full flex items-center justify-center ${isDark ? 'bg-[#121212]' : 'bg-white'}`}>
        <div className={`text-sm font-normal tracking-tighter ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
          Loading billing...
        </div>
      </div>
    );
  }

  return (
    <div className={`h-full overflow-y-auto transition-colors duration-200 ${isDark ? 'bg-[#121212]' : 'bg-white'}`}>
      <div className="w-full max-w-4xl mx-auto px-4 md:px-6 py-12 pb-6">
        {/* Header */}
        <div className="mb-8">
          <h1 className={`text-2xl font-normal tracking-tighter mb-2 ${isDark ? 'text-gray-100' : 'text-gray-900'}`}>
            Billing
          </h1>
          <p className={`text-sm font-normal tracking-tighter ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
            Manage your subscription and billing information
          </p>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
          className="space-y-1"
        >
          {/* Current Plan */}
          <div className={`p-6 border ${isDark ? 'bg-[#1a1a1a] border-[#1a1a1a]' : 'bg-[#F5F5F5] border-[#F5F5F5]'}`}>
            <div className="flex items-center gap-3 mb-4">
              <CheckCircle className={`w-5 h-5 ${isDark ? 'text-gray-400' : 'text-gray-700'}`} />
              <h2 className={`text-lg font-normal tracking-tighter ${isDark ? 'text-gray-100' : 'text-gray-900'}`}>
                Current Plan
              </h2>
            </div>
            <div className="space-y-3">
              <div className="flex items-baseline gap-2">
                <span className={`text-3xl font-normal tracking-tighter ${isDark ? 'text-gray-100' : 'text-gray-900'}`}>
                  {currentPlan?.name || 'Free'} Plan
                </span>
                <span className={`text-sm font-normal tracking-tighter ${isDark ? 'text-gray-500' : 'text-gray-600'}`}>
                  ${currentPlan?.price || 0}/{currentPlan?.interval || 'month'}
                </span>
              </div>
              <p className={`text-sm font-normal tracking-tighter ${isDark ? 'text-gray-500' : 'text-gray-600'}`}>
                {currentPlan?.features?.slice(0, 3).join(' • ') || 'Basic features'}
              </p>
              {subscription?.status === 'active' && subscription.currentPeriodEnd && (
                <p className={`text-xs font-normal tracking-tighter ${isDark ? 'text-gray-500' : 'text-gray-500'}`}>
                  Renews on {new Date(subscription.currentPeriodEnd).toLocaleDateString()}
                </p>
              )}
              <div className="flex gap-2 mt-4">
                <button 
                  onClick={() => setShowUpgradeModal(true)}
                  className={`px-4 py-2 text-sm transition-colors font-normal tracking-tighter ${
                    isDark ? 'bg-white text-black hover:bg-gray-100' : 'bg-gray-900 text-white hover:bg-gray-800'
                  }`}
                >
                  {currentPlan?.id === 'enterprise' ? 'Manage Plan' : 'Upgrade Plan'}
                </button>
                {subscription?.status === 'active' && currentPlan?.id !== 'free' && (
                  <button 
                    onClick={() => setShowCancelModal(true)}
                    className={`px-4 py-2 text-sm transition-colors font-normal tracking-tighter border ${
                      isDark 
                        ? 'border-[#3a3a3a] text-gray-400 hover:bg-[#252525]' 
                        : 'border-gray-300 text-gray-600 hover:bg-gray-50'
                    }`}
                  >
                    Cancel Subscription
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Payment Methods */}
          <div className={`p-6 border ${isDark ? 'bg-[#1a1a1a] border-[#1a1a1a]' : 'bg-[#F5F5F5] border-[#F5F5F5]'}`}>
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-3">
                <CreditCard className={`w-5 h-5 ${isDark ? 'text-gray-400' : 'text-gray-700'}`} />
                <h2 className={`text-lg font-normal tracking-tighter ${isDark ? 'text-gray-100' : 'text-gray-900'}`}>
                  Payment Methods
                </h2>
              </div>
              <button 
                onClick={() => setShowPaymentModal(true)}
                className={`flex items-center gap-1 text-sm font-normal tracking-tighter transition-colors ${
                  isDark ? 'text-gray-100 hover:text-gray-300' : 'text-gray-900 hover:text-gray-700'
                }`}
              >
                <Plus className="w-4 h-4" />
                Add
              </button>
            </div>
            
            {paymentMethods.length === 0 ? (
              <p className={`text-sm font-normal tracking-tighter ${isDark ? 'text-gray-500' : 'text-gray-500'}`}>
                No payment methods added
              </p>
            ) : (
              <div className="space-y-3">
                {paymentMethods.map((method) => (
                  <div 
                    key={method.id} 
                    className={`flex items-center justify-between py-2 ${
                      method.isDefault ? '' : ''
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <div className={`w-10 h-6 flex items-center justify-center text-xs font-normal uppercase ${
                        isDark ? 'bg-[#252525] text-gray-400' : 'bg-gray-200 text-gray-600'
                      }`}>
                        {method.brand}
                      </div>
                      <div>
                        <p className={`text-sm font-normal tracking-tighter ${isDark ? 'text-gray-100' : 'text-gray-900'}`}>
                          •••• {method.last4}
                          {method.isDefault && (
                            <span className={`ml-2 text-xs ${isDark ? 'text-gray-500' : 'text-gray-500'}`}>
                              Default
                            </span>
                          )}
                        </p>
                        <p className={`text-xs font-normal tracking-tighter ${isDark ? 'text-gray-500' : 'text-gray-600'}`}>
                          Expires {method.expiryMonth}/{method.expiryYear}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      {!method.isDefault && (
                        <button 
                          onClick={() => setDefaultPaymentMethod(method.id)}
                          className={`text-xs font-normal tracking-tighter transition-colors ${
                            isDark ? 'text-gray-500 hover:text-gray-300' : 'text-gray-500 hover:text-gray-700'
                          }`}
                        >
                          Set default
                        </button>
                      )}
                      <button 
                        onClick={() => removePaymentMethod(method.id)}
                        className={`p-1 transition-colors ${isDark ? 'hover:bg-[#252525]' : 'hover:bg-gray-200'}`}
                      >
                        <Trash2 className={`w-4 h-4 ${isDark ? 'text-gray-500' : 'text-gray-500'}`} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Billing History */}
          <div className={`p-6 border ${isDark ? 'bg-[#1a1a1a] border-[#1a1a1a]' : 'bg-[#F5F5F5] border-[#F5F5F5]'}`}>
            <div className="flex items-center gap-3 mb-4">
              <Calendar className={`w-5 h-5 ${isDark ? 'text-gray-400' : 'text-gray-700'}`} />
              <h2 className={`text-lg font-normal tracking-tighter ${isDark ? 'text-gray-100' : 'text-gray-900'}`}>
                Billing History
              </h2>
            </div>
            {invoices.length === 0 ? (
              <p className={`text-sm font-normal tracking-tighter ${isDark ? 'text-gray-500' : 'text-gray-500'}`}>
                No invoices yet
              </p>
            ) : (
              <div className="space-y-3">
                {invoices.map((invoice) => (
                  <div
                    key={invoice.id}
                    className={`flex items-center justify-between py-3 border-b last:border-0 ${
                      isDark ? 'border-[#3a3a3a]' : 'border-gray-200'
                    }`}
                  >
                    <div className="flex items-center gap-4">
                      <div>
                        <p className={`text-sm font-normal tracking-tighter ${isDark ? 'text-gray-100' : 'text-gray-900'}`}>
                          {new Date(invoice.date).toLocaleDateString('en-US', { 
                            month: 'short', 
                            day: 'numeric', 
                            year: 'numeric' 
                          })}
                        </p>
                        <p className={`text-xs font-normal tracking-tighter ${isDark ? 'text-gray-500' : 'text-gray-600'}`}>
                          Invoice #{invoice.id.slice(-6)}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-4">
                      <span className={`text-sm font-normal tracking-tighter ${isDark ? 'text-gray-100' : 'text-gray-900'}`}>
                        ${invoice.amount.toFixed(2)}
                      </span>
                      <span className={`text-xs px-2 py-1 font-normal tracking-tighter border ${
                        invoice.status === 'paid'
                          ? isDark 
                            ? 'bg-[#252525] text-gray-400 border-[#3a3a3a]' 
                            : 'bg-white text-gray-600 border-gray-200'
                          : 'bg-yellow-50 text-yellow-700 border-yellow-200'
                      }`}>
                        {invoice.status.charAt(0).toUpperCase() + invoice.status.slice(1)}
                      </span>
                      <button 
                        onClick={() => handleDownloadInvoice(invoice.id)}
                        className={`p-1 transition-colors ${isDark ? 'hover:bg-[#252525]' : 'hover:bg-gray-200'}`}
                      >
                        <Download className={`w-4 h-4 ${isDark ? 'text-gray-500' : 'text-gray-600'}`} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Usage */}
          {usage && (
          <div className={`p-6 border ${isDark ? 'bg-[#1a1a1a] border-[#1a1a1a]' : 'bg-[#F5F5F5] border-[#F5F5F5]'}`}>
            <h2 className={`text-lg font-normal tracking-tighter mb-4 ${isDark ? 'text-gray-100' : 'text-gray-900'}`}>
              Current Usage
            </h2>
            <div className="space-y-4">
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className={`text-sm font-normal tracking-tighter ${isDark ? 'text-gray-400' : 'text-gray-700'}`}>
                    AI Tasks Executed
                  </span>
                  <span className={`text-sm font-normal tracking-tighter ${isDark ? 'text-gray-100' : 'text-gray-900'}`}>
                    {usage.aiTasksExecuted.toLocaleString()} / {usage.aiTasksLimit === 'unlimited' ? 'Unlimited' : usage.aiTasksLimit.toLocaleString()}
                  </span>
                </div>
                <div className={`w-full h-2 ${isDark ? 'bg-[#3a3a3a]' : 'bg-gray-200'}`}>
                  <div 
                    className={`h-full ${isDark ? 'bg-white' : 'bg-gray-900'}`}
                    style={{ 
                      width: usage.aiTasksLimit === 'unlimited' 
                        ? '25%' 
                        : `${Math.min((usage.aiTasksExecuted / usage.aiTasksLimit) * 100, 100)}%` 
                    }}
                  />
                </div>
              </div>
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className={`text-sm font-normal tracking-tighter ${isDark ? 'text-gray-400' : 'text-gray-700'}`}>
                    Storage Used
                  </span>
                  <span className={`text-sm font-normal tracking-tighter ${isDark ? 'text-gray-100' : 'text-gray-900'}`}>
                    {usage.storageUsed.toFixed(1)} GB / {usage.storageLimit.toFixed(0)} GB
                  </span>
                </div>
                <div className={`w-full h-2 ${isDark ? 'bg-[#3a3a3a]' : 'bg-gray-200'}`}>
                  <div 
                    className={`h-full ${isDark ? 'bg-white' : 'bg-gray-900'}`}
                    style={{ width: `${Math.min((usage.storageUsed / usage.storageLimit) * 100, 100)}%` }}
                  />
                </div>
              </div>
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className={`text-sm font-normal tracking-tighter ${isDark ? 'text-gray-400' : 'text-gray-700'}`}>
                    Active Projects
                  </span>
                  <span className={`text-sm font-normal tracking-tighter ${isDark ? 'text-gray-100' : 'text-gray-900'}`}>
                    {usage.activeProjects} / {usage.projectsLimit === 'unlimited' ? 'Unlimited' : usage.projectsLimit}
                  </span>
                </div>
                <div className={`w-full h-2 ${isDark ? 'bg-[#3a3a3a]' : 'bg-gray-200'}`}>
                  <div 
                    className={`h-full ${isDark ? 'bg-white' : 'bg-gray-900'}`}
                    style={{ 
                      width: usage.projectsLimit === 'unlimited' 
                        ? '15%' 
                        : `${Math.min((usage.activeProjects / usage.projectsLimit) * 100, 100)}%` 
                    }}
                  />
                </div>
              </div>
            </div>
          </div>
          )}
        </motion.div>
      </div>

      {/* Upgrade Modal */}
      <AnimatePresence>
        {showUpgradeModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center">
            <motion.div 
              initial={{ opacity: 0 }} 
              animate={{ opacity: 1 }} 
              exit={{ opacity: 0 }} 
              onClick={() => setShowUpgradeModal(false)} 
              className="absolute inset-0 bg-black/50" 
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }} 
              animate={{ opacity: 1, scale: 1 }} 
              exit={{ opacity: 0, scale: 0.95 }} 
              onClick={(e) => e.stopPropagation()} 
              className={`relative z-10 w-full max-w-2xl p-6 max-h-[80vh] overflow-y-auto ${isDark ? 'bg-[#1a1a1a]' : 'bg-white'}`}
            >
              <div className="flex items-center justify-between mb-6">
                <h2 className={`text-lg font-normal tracking-tighter ${isDark ? 'text-gray-100' : 'text-gray-900'}`}>
                  Choose a Plan
                </h2>
                <button 
                  onClick={() => setShowUpgradeModal(false)}
                  className={`p-1 transition-colors ${isDark ? 'hover:bg-[#252525]' : 'hover:bg-gray-100'}`}
                >
                  <X className={`w-5 h-5 ${isDark ? 'text-gray-400' : 'text-gray-600'}`} />
                </button>
              </div>

              <div className="grid grid-cols-2 gap-4">
                {plans.map((plan) => (
                  <div 
                    key={plan.id}
                    className={`p-4 border cursor-pointer transition-colors ${
                      selectedPlanId === plan.id || subscription?.planId === plan.id
                        ? isDark 
                          ? 'border-white bg-[#252525]' 
                          : 'border-gray-900 bg-gray-50'
                        : isDark 
                          ? 'border-[#3a3a3a] hover:border-gray-500' 
                          : 'border-gray-200 hover:border-gray-400'
                    }`}
                    onClick={() => setSelectedPlanId(plan.id)}
                  >
                    <div className="flex items-baseline justify-between mb-2">
                      <h3 className={`text-sm font-normal tracking-tighter ${isDark ? 'text-gray-100' : 'text-gray-900'}`}>
                        {plan.name}
                      </h3>
                      {subscription?.planId === plan.id && (
                        <span className={`text-xs ${isDark ? 'text-gray-500' : 'text-gray-500'}`}>
                          Current
                        </span>
                      )}
                    </div>
                    <div className="mb-3">
                      <span className={`text-2xl font-normal tracking-tighter ${isDark ? 'text-gray-100' : 'text-gray-900'}`}>
                        ${plan.price}
                      </span>
                      <span className={`text-xs ${isDark ? 'text-gray-500' : 'text-gray-500'}`}>
                        /{plan.interval}
                      </span>
                    </div>
                    <ul className="space-y-1">
                      {plan.features.slice(0, 4).map((feature, idx) => (
                        <li 
                          key={idx} 
                          className={`text-xs font-normal tracking-tighter ${isDark ? 'text-gray-400' : 'text-gray-600'}`}
                        >
                          • {feature}
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>

              <div className="flex justify-end gap-2 mt-6">
                <button
                  onClick={() => setShowUpgradeModal(false)}
                  className={`px-3 py-1.5 text-sm font-normal tracking-tighter transition-colors border ${
                    isDark 
                      ? 'text-gray-300 bg-[#252525] border-[#3a3a3a] hover:bg-[#3a3a3a]' 
                      : 'text-gray-700 bg-white border-gray-300 hover:bg-gray-50'
                  }`}
                >
                  Cancel
                </button>
                <button
                  onClick={() => selectedPlanId && handleUpgrade(selectedPlanId)}
                  disabled={!selectedPlanId || selectedPlanId === subscription?.planId || isUpdatingPlan}
                  className={`px-3 py-1.5 text-sm font-normal tracking-tighter transition-colors disabled:opacity-50 ${
                    isDark 
                      ? 'text-black bg-white hover:bg-gray-100' 
                      : 'text-white bg-gray-900 hover:bg-gray-800'
                  }`}
                >
                  {isUpdatingPlan ? 'Processing...' : 'Confirm'}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Add Payment Modal */}
      <AnimatePresence>
        {showPaymentModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center">
            <motion.div 
              initial={{ opacity: 0 }} 
              animate={{ opacity: 1 }} 
              exit={{ opacity: 0 }} 
              onClick={() => setShowPaymentModal(false)} 
              className="absolute inset-0 bg-black/50" 
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }} 
              animate={{ opacity: 1, scale: 1 }} 
              exit={{ opacity: 0, scale: 0.95 }} 
              onClick={(e) => e.stopPropagation()} 
              className={`relative z-10 w-full max-w-md p-6 ${isDark ? 'bg-[#1a1a1a]' : 'bg-white'}`}
            >
              <div className="flex items-center justify-between mb-6">
                <h2 className={`text-lg font-normal tracking-tighter ${isDark ? 'text-gray-100' : 'text-gray-900'}`}>
                  Add Payment Method
                </h2>
                <button 
                  onClick={() => setShowPaymentModal(false)}
                  className={`p-1 transition-colors ${isDark ? 'hover:bg-[#252525]' : 'hover:bg-gray-100'}`}
                >
                  <X className={`w-5 h-5 ${isDark ? 'text-gray-400' : 'text-gray-600'}`} />
                </button>
              </div>

              <div className="space-y-4">
                <div>
                  <label className={`block text-sm font-normal tracking-tighter mb-2 ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
                    Cardholder Name
                  </label>
                  <input
                    type="text"
                    value={cardholderName}
                    onChange={(e) => setCardholderName(e.target.value)}
                    placeholder="John Doe"
                    className={`w-full px-3 py-2 text-sm border focus:outline-none focus:ring-0 transition-colors font-normal tracking-tighter ${
                      isDark 
                        ? 'bg-[#252525] border-[#3a3a3a] focus:border-gray-500 text-gray-100 placeholder:text-gray-500' 
                        : 'bg-gray-50 border-gray-200 focus:border-gray-900 text-gray-900 placeholder:text-gray-400'
                    }`}
                  />
                </div>

                <div>
                  <label className={`block text-sm font-normal tracking-tighter mb-2 ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
                    Card Number
                  </label>
                  <input
                    type="text"
                    value={cardNumber}
                    onChange={(e) => setCardNumber(formatCardNumber(e.target.value))}
                    placeholder="1234 5678 9012 3456"
                    maxLength={19}
                    className={`w-full px-3 py-2 text-sm border focus:outline-none focus:ring-0 transition-colors font-normal tracking-tighter ${
                      isDark 
                        ? 'bg-[#252525] border-[#3a3a3a] focus:border-gray-500 text-gray-100 placeholder:text-gray-500' 
                        : 'bg-gray-50 border-gray-200 focus:border-gray-900 text-gray-900 placeholder:text-gray-400'
                    }`}
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className={`block text-sm font-normal tracking-tighter mb-2 ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
                      Expiry Date
                    </label>
                    <input
                      type="text"
                      value={expiryDate}
                      onChange={(e) => setExpiryDate(formatExpiryDate(e.target.value))}
                      placeholder="MM/YY"
                      maxLength={5}
                      className={`w-full px-3 py-2 text-sm border focus:outline-none focus:ring-0 transition-colors font-normal tracking-tighter ${
                        isDark 
                          ? 'bg-[#252525] border-[#3a3a3a] focus:border-gray-500 text-gray-100 placeholder:text-gray-500' 
                          : 'bg-gray-50 border-gray-200 focus:border-gray-900 text-gray-900 placeholder:text-gray-400'
                      }`}
                    />
                  </div>
                  <div>
                    <label className={`block text-sm font-normal tracking-tighter mb-2 ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
                      CVV
                    </label>
                    <input
                      type="text"
                      value={cvv}
                      onChange={(e) => setCvv(e.target.value.replace(/\D/g, '').slice(0, 4))}
                      placeholder="123"
                      maxLength={4}
                      className={`w-full px-3 py-2 text-sm border focus:outline-none focus:ring-0 transition-colors font-normal tracking-tighter ${
                        isDark 
                          ? 'bg-[#252525] border-[#3a3a3a] focus:border-gray-500 text-gray-100 placeholder:text-gray-500' 
                          : 'bg-gray-50 border-gray-200 focus:border-gray-900 text-gray-900 placeholder:text-gray-400'
                      }`}
                    />
                  </div>
                </div>

                <div className="flex justify-end gap-2 pt-4">
                  <button
                    onClick={() => setShowPaymentModal(false)}
                    className={`px-3 py-1.5 text-sm font-normal tracking-tighter transition-colors border ${
                      isDark 
                        ? 'text-gray-300 bg-[#252525] border-[#3a3a3a] hover:bg-[#3a3a3a]' 
                        : 'text-gray-700 bg-white border-gray-300 hover:bg-gray-50'
                    }`}
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleAddPayment}
                    disabled={isUpdatingPayment || !cardNumber || !expiryDate || !cvv || !cardholderName}
                    className={`px-3 py-1.5 text-sm font-normal tracking-tighter transition-colors disabled:opacity-50 ${
                      isDark 
                        ? 'text-black bg-white hover:bg-gray-100' 
                        : 'text-white bg-gray-900 hover:bg-gray-800'
                    }`}
                  >
                    {isUpdatingPayment ? 'Adding...' : 'Add Card'}
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Cancel Subscription Modal */}
      <AnimatePresence>
        {showCancelModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center">
            <motion.div 
              initial={{ opacity: 0 }} 
              animate={{ opacity: 1 }} 
              exit={{ opacity: 0 }} 
              onClick={() => setShowCancelModal(false)} 
              className="absolute inset-0 bg-black/50" 
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }} 
              animate={{ opacity: 1, scale: 1 }} 
              exit={{ opacity: 0, scale: 0.95 }} 
              onClick={(e) => e.stopPropagation()} 
              className={`relative z-10 w-full max-w-md p-6 ${isDark ? 'bg-[#1a1a1a]' : 'bg-white'}`}
            >
              <div className="flex items-center gap-3 mb-4">
                <AlertCircle className={`w-5 h-5 ${isDark ? 'text-gray-400' : 'text-gray-600'}`} />
                <h2 className={`text-lg font-normal tracking-tighter ${isDark ? 'text-gray-100' : 'text-gray-900'}`}>
                  Cancel Subscription
                </h2>
              </div>

              <p className={`text-sm font-normal tracking-tighter mb-6 ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
                Are you sure you want to cancel your subscription? You'll lose access to premium features at the end of your current billing period.
              </p>

              <div className="flex justify-end gap-2">
                <button
                  onClick={() => setShowCancelModal(false)}
                  className={`px-3 py-1.5 text-sm font-normal tracking-tighter transition-colors border ${
                    isDark 
                      ? 'text-gray-300 bg-[#252525] border-[#3a3a3a] hover:bg-[#3a3a3a]' 
                      : 'text-gray-700 bg-white border-gray-300 hover:bg-gray-50'
                  }`}
                >
                  Keep Subscription
                </button>
                <button
                  onClick={handleCancelSubscription}
                  disabled={isUpdatingPlan}
                  className="px-3 py-1.5 text-sm font-normal tracking-tighter transition-colors bg-red-500 text-white hover:bg-red-600 disabled:opacity-50"
                >
                  {isUpdatingPlan ? 'Cancelling...' : 'Cancel Subscription'}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Toast Notification */}
      <AnimatePresence>
        {showToast && (
          <motion.div
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 50 }}
            className={`fixed bottom-6 right-6 px-4 py-3 flex items-center gap-2 ${
              isDark ? 'bg-[#252525] text-gray-100' : 'bg-gray-900 text-white'
            }`}
          >
            <CheckCircle className="w-4 h-4" />
            <span className="text-sm font-normal tracking-tighter">{toastMessage}</span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
