import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { CreditCard, Download, Calendar, CheckCircle2, X, Plus, Trash2, AlertCircle } from 'lucide-react';
import { useBillingStore } from '@/stores';

export function Billing() {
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
  const currentPlan = plans.find((p: { plan_id: string; id?: string }) => 
    (p.id || p.plan_id) === (subscription?.planId || subscription?.plan?.plan_id)
  );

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

    const success = await addPaymentMethod({
      type: 'card',
      cardNumber: cardNumber,
      expiry: expiryDate,
      cvc: cvv,
      name: cardholderName,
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
      <div className="h-full flex items-center justify-center bg-background">
        <div className="text-sm font-normal tracking-tighter text-muted-foreground">
          Loading billing...
        </div>
      </div>
    );
  }

  return (
    <div className="h-full overflow-y-auto transition-colors duration-200 bg-background">
      <div className="w-full max-w-4xl mx-auto px-4 md:px-6 py-12 pb-6">
        {/* Description */}
        <p className="text-sm font-normal tracking-tighter text-muted-foreground mb-6">
          View and manage your subscription, payment methods, and billing history.
        </p>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
          className="space-y-1"
        >
          {/* Current Plan */}
          <div className="p-6 border bg-card border-card">
            <div className="flex items-center gap-3 mb-4">
              <CheckCircle2 className="w-5 h-5 text-muted-foreground" />
              <h2 className="text-lg font-normal tracking-tighter text-foreground">
                Current Plan
              </h2>
            </div>
            <div className="space-y-3">
              <div className="flex items-baseline gap-2">
                <span className="text-3xl font-normal tracking-tighter text-foreground">
                  {currentPlan?.name || 'Free'} Plan
                </span>
                <span className="text-sm font-normal tracking-tighter text-muted-foreground">
                  ${currentPlan?.price_monthly || 0}/month
                </span>
              </div>
              <p className="text-sm font-normal tracking-tighter text-muted-foreground">
                {currentPlan?.features?.slice(0, 3).join(' • ') || 'Basic features'}
              </p>
              {subscription?.status === 'active' && subscription.current_period_end && (
                <p className="text-xs font-normal tracking-tighter text-muted-foreground">
                  Renews on {new Date(subscription.current_period_end).toLocaleDateString()}
                </p>
              )}
              <div className="flex gap-2 mt-4">
                <button 
                  onClick={() => setShowUpgradeModal(true)}
                  className="px-4 py-2 text-sm transition-colors font-normal tracking-tighter bg-foreground text-background hover:opacity-90"
                >
                  {currentPlan?.id === 'enterprise' ? 'Manage Plan' : 'Upgrade Plan'}
                </button>
                {subscription?.status === 'active' && currentPlan?.id !== 'free' && (
                  <button 
                    onClick={() => setShowCancelModal(true)}
                    className="px-4 py-2 text-sm transition-colors font-normal tracking-tighter border border-border text-muted-foreground hover:bg-accent"
                  >
                    Cancel Subscription
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Payment Methods */}
          <div className="p-6 border bg-card border-card">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-3">
                <CreditCard className="w-5 h-5 text-muted-foreground" />
                <h2 className="text-lg font-normal tracking-tighter text-foreground">
                  Payment Methods
                </h2>
              </div>
              <button 
                onClick={() => setShowPaymentModal(true)}
                className="flex items-center gap-1 text-sm font-normal tracking-tighter transition-colors text-foreground hover:text-muted-foreground"
              >
                <Plus className="w-4 h-4" />
                Add
              </button>
            </div>
            
            {paymentMethods.length === 0 ? (
              <p className="text-sm font-normal tracking-tighter text-muted-foreground">
                No payment methods added
              </p>
            ) : (
              <div className="space-y-3">
                {paymentMethods.map((method) => (
                  <div 
                    key={method.id || method.payment_method_id} 
                    className="flex items-center justify-between py-2"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-6 flex items-center justify-center text-xs font-normal uppercase bg-muted text-muted-foreground">
                        {method.brand || method.card?.brand}
                      </div>
                      <div>
                        <p className="text-sm font-normal tracking-tighter text-foreground">
                          •••• {method.last4 || method.card?.last4}
                          {(method.isDefault || method.is_default) && (
                            <span className="ml-2 text-xs text-muted-foreground">
                              Default
                            </span>
                          )}
                        </p>
                        <p className="text-xs font-normal tracking-tighter text-muted-foreground">
                          Expires {method.expiryMonth || method.card?.exp_month}/{method.expiryYear || method.card?.exp_year}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      {!(method.isDefault || method.is_default) && (
                        <button 
                          onClick={() => setDefaultPaymentMethod(method.id || method.payment_method_id)}
                          className="text-xs font-normal tracking-tighter transition-colors text-muted-foreground hover:text-foreground"
                        >
                          Set default
                        </button>
                      )}
                      <button 
                        onClick={() => removePaymentMethod(method.id || method.payment_method_id)}
                        className="p-1 transition-colors hover:bg-accent"
                      >
                        <Trash2 className="w-4 h-4 text-muted-foreground" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Billing History */}
          <div className="p-6 border bg-card border-card">
            <div className="flex items-center gap-3 mb-4">
              <Calendar className="w-5 h-5 text-muted-foreground" />
              <h2 className="text-lg font-normal tracking-tighter text-foreground">
                Billing History
              </h2>
            </div>
            {invoices.length === 0 ? (
              <p className="text-sm font-normal tracking-tighter text-muted-foreground">
                No invoices yet
              </p>
            ) : (
              <div className="space-y-3">
                {invoices.map((invoice) => (
                  <div
                    key={invoice.id || invoice.invoice_id}
                    className="flex items-center justify-between py-3 border-b last:border-0 border-border"
                  >
                    <div className="flex items-center gap-4">
                      <div>
                        <p className="text-sm font-normal tracking-tighter text-foreground">
                          {new Date(invoice.date || invoice.invoice_date).toLocaleDateString('en-US', { 
                            month: 'short', 
                            day: 'numeric', 
                            year: 'numeric' 
                          })}
                        </p>
                        <p className="text-xs font-normal tracking-tighter text-muted-foreground">
                          Invoice #{(invoice.id || invoice.invoice_id).slice(-6)}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-4">
                      <span className="text-sm font-normal tracking-tighter text-foreground">
                        ${invoice.amount.toFixed(2)}
                      </span>
                      <span className={`text-xs px-2 py-1 font-normal tracking-tighter border ${
                        invoice.status === 'paid'
                          ? 'bg-muted text-muted-foreground border-border'
                          : 'bg-yellow-50 text-yellow-700 border-yellow-200'
                      }`}>
                        {invoice.status.charAt(0).toUpperCase() + invoice.status.slice(1)}
                      </span>
                      <button 
                        onClick={() => handleDownloadInvoice(invoice.id || invoice.invoice_id)}
                        className="p-1 transition-colors hover:bg-accent"
                      >
                        <Download className="w-4 h-4 text-muted-foreground" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Usage */}
          {usage && (
          <div className="p-6 border bg-card border-card">
            <h2 className="text-lg font-normal tracking-tighter mb-4 text-foreground">
              Current Usage
            </h2>
            <div className="space-y-4">
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-normal tracking-tighter text-muted-foreground">
                    AI Tasks Executed
                  </span>
                  <span className="text-sm font-normal tracking-tighter text-foreground">
                    {usage.ai_tasks_used.toLocaleString()} / {usage.ai_tasks_limit === null ? 'Unlimited' : usage.ai_tasks_limit.toLocaleString()}
                  </span>
                </div>
                <div className="w-full h-2 bg-muted">
                  <div 
                    className="h-full bg-foreground"
                    style={{ 
                      width: usage.ai_tasks_limit === null 
                        ? '25%' 
                        : `${Math.min((usage.ai_tasks_used / usage.ai_tasks_limit) * 100, 100)}%` 
                    }}
                  />
                </div>
              </div>
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-normal tracking-tighter text-muted-foreground">
                    Storage Used
                  </span>
                  <span className="text-sm font-normal tracking-tighter text-foreground">
                    {(usage.storage_used_bytes / (1024 * 1024 * 1024)).toFixed(1)} GB / {usage.storage_limit_bytes === null ? 'Unlimited' : `${(usage.storage_limit_bytes / (1024 * 1024 * 1024)).toFixed(1)} GB`}
                  </span>
                </div>
                <div className="w-full h-2 bg-muted">
                  <div 
                    className="h-full bg-foreground"
                    style={{ width: usage.storage_limit_bytes === null ? '25%' : `${Math.min((usage.storage_used_bytes / usage.storage_limit_bytes) * 100, 100)}%` }}
                  />
                </div>
              </div>
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-normal tracking-tighter text-muted-foreground">
                    Team Members
                  </span>
                  <span className="text-sm font-normal tracking-tighter text-foreground">
                    {usage.team_members} / {usage.team_members_limit === null ? 'Unlimited' : usage.team_members_limit}
                  </span>
                </div>
                <div className="w-full h-2 bg-muted">
                  <div 
                    className="h-full bg-foreground"
                    style={{ 
                      width: usage.team_members_limit === null 
                        ? '15%' 
                        : `${Math.min((usage.team_members / usage.team_members_limit) * 100, 100)}%` 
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
              className="relative z-10 w-full max-w-2xl p-6 max-h-[80vh] overflow-y-auto bg-card"
            >
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-lg font-normal tracking-tighter text-foreground">
                  Choose a Plan
                </h2>
                <button 
                  onClick={() => setShowUpgradeModal(false)}
                  className="p-1 transition-colors hover:bg-accent"
                >
                  <X className="w-5 h-5 text-muted-foreground" />
                </button>
              </div>

              <div className="grid grid-cols-2 gap-4">
                {plans.map((plan) => {
                  const planId = plan.id || plan.plan_id;
                  const currentPlanId = subscription?.planId || subscription?.plan?.plan_id;
                  return (
                  <div 
                    key={planId}
                    className={`p-4 border cursor-pointer transition-colors ${
                      selectedPlanId === planId || currentPlanId === planId
                        ? 'border-foreground bg-muted'
                        : 'border-border hover:border-muted-foreground'
                    }`}
                    onClick={() => setSelectedPlanId(planId)}
                  >
                    <div className="flex items-baseline justify-between mb-2">
                      <h3 className="text-sm font-normal tracking-tighter text-foreground">
                        {plan.name}
                      </h3>
                      {currentPlanId === planId && (
                        <span className="text-xs text-muted-foreground">
                          Current
                        </span>
                      )}
                    </div>
                    <div className="mb-3">
                      <span className="text-2xl font-normal tracking-tighter text-foreground">
                        ${plan.price_monthly}
                      </span>
                      <span className="text-xs text-muted-foreground">
                        /month
                      </span>
                    </div>
                    <ul className="space-y-1">
                      {plan.features.slice(0, 4).map((feature: string, idx: number) => (
                        <li 
                          key={idx} 
                          className="text-xs font-normal tracking-tighter text-muted-foreground"
                        >
                          • {feature}
                        </li>
                      ))}
                    </ul>
                  </div>
                  );
                })}
              </div>

              <div className="flex justify-end gap-2 mt-6">
                <button
                  onClick={() => setShowUpgradeModal(false)}
                  className="px-3 py-1.5 text-sm font-normal tracking-tighter transition-colors border text-muted-foreground bg-muted border-border hover:bg-accent"
                >
                  Cancel
                </button>
                <button
                  onClick={() => selectedPlanId && handleUpgrade(selectedPlanId)}
                  disabled={!selectedPlanId || selectedPlanId === subscription?.planId || isUpdatingPlan}
                  className="px-3 py-1.5 text-sm font-normal tracking-tighter transition-colors disabled:opacity-50 bg-foreground text-background hover:opacity-90"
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
              className="relative z-10 w-full max-w-md p-6 bg-card"
            >
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-lg font-normal tracking-tighter text-foreground">
                  Add Payment Method
                </h2>
                <button 
                  onClick={() => setShowPaymentModal(false)}
                  className="p-1 transition-colors hover:bg-accent"
                >
                  <X className="w-5 h-5 text-muted-foreground" />
                </button>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-normal tracking-tighter mb-2 text-muted-foreground">
                    Cardholder Name
                  </label>
                  <input
                    type="text"
                    value={cardholderName}
                    onChange={(e) => setCardholderName(e.target.value)}
                    placeholder="John Doe"
                    className="w-full px-3 py-2 text-sm border focus:outline-none focus:ring-0 transition-colors font-normal tracking-tighter bg-muted border-border focus:border-foreground text-foreground placeholder:text-muted-foreground"
                  />
                </div>

                <div>
                  <label className="block text-sm font-normal tracking-tighter mb-2 text-muted-foreground">
                    Card Number
                  </label>
                  <input
                    type="text"
                    value={cardNumber}
                    onChange={(e) => setCardNumber(formatCardNumber(e.target.value))}
                    placeholder="1234 5678 9012 3456"
                    maxLength={19}
                    className="w-full px-3 py-2 text-sm border focus:outline-none focus:ring-0 transition-colors font-normal tracking-tighter bg-muted border-border focus:border-foreground text-foreground placeholder:text-muted-foreground"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-normal tracking-tighter mb-2 text-muted-foreground">
                      Expiry Date
                    </label>
                    <input
                      type="text"
                      value={expiryDate}
                      onChange={(e) => setExpiryDate(formatExpiryDate(e.target.value))}
                      placeholder="MM/YY"
                      maxLength={5}
                      className="w-full px-3 py-2 text-sm border focus:outline-none focus:ring-0 transition-colors font-normal tracking-tighter bg-muted border-border focus:border-foreground text-foreground placeholder:text-muted-foreground"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-normal tracking-tighter mb-2 text-muted-foreground">
                      CVV
                    </label>
                    <input
                      type="text"
                      value={cvv}
                      onChange={(e) => setCvv(e.target.value.replace(/\D/g, '').slice(0, 4))}
                      placeholder="123"
                      maxLength={4}
                      className="w-full px-3 py-2 text-sm border focus:outline-none focus:ring-0 transition-colors font-normal tracking-tighter bg-muted border-border focus:border-foreground text-foreground placeholder:text-muted-foreground"
                    />
                  </div>
                </div>

                <div className="flex justify-end gap-2 pt-4">
                  <button
                    onClick={() => setShowPaymentModal(false)}
                    className="px-3 py-1.5 text-sm font-normal tracking-tighter transition-colors border text-muted-foreground bg-muted border-border hover:bg-accent"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleAddPayment}
                    disabled={isUpdatingPayment || !cardNumber || !expiryDate || !cvv || !cardholderName}
                    className="px-3 py-1.5 text-sm font-normal tracking-tighter transition-colors disabled:opacity-50 bg-foreground text-background hover:opacity-90"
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
              className="relative z-10 w-full max-w-md p-6 bg-card"
            >
              <div className="flex items-center gap-3 mb-4">
                <AlertCircle className="w-5 h-5 text-muted-foreground" />
                <h2 className="text-lg font-normal tracking-tighter text-foreground">
                  Cancel Subscription
                </h2>
              </div>

              <p className="text-sm font-normal tracking-tighter mb-6 text-muted-foreground">
                Are you sure you want to cancel your subscription? You'll lose access to premium features at the end of your current billing period.
              </p>

              <div className="flex justify-end gap-2">
                <button
                  onClick={() => setShowCancelModal(false)}
                  className="px-3 py-1.5 text-sm font-normal tracking-tighter transition-colors border text-muted-foreground bg-muted border-border hover:bg-accent"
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
            className="fixed bottom-6 right-6 px-4 py-3 flex items-center gap-2 bg-foreground text-background"
          >
            <CheckCircle2 className="w-4 h-4" />
            <span className="text-sm font-normal tracking-tighter">{toastMessage}</span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
