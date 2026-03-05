import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { CreditCard, Download, Calendar, CheckCircle2, X, Plus, Trash2, AlertCircle } from 'lucide-react';
import { useBillingData } from '@/hooks';
import type { PaymentMethod } from '@/lib/api/types';

export function Billing() {
  // Use hybrid billing hook - combines React Query (server) + Zustand (UI)
  const {
    subscription,
    currentPlan,
    plans,
    paymentMethods,
    invoices,
    usage,
    isLoading,
    isChangingPlan,
    isAddingPayment,
    changePlan,
    cancelSubscription: cancelSubscriptionAction,
    addPaymentMethod: addPaymentAction,
    downloadInvoice: downloadInvoiceAction,
    showChangePlanModal,
    openChangePlanModal,
    closeChangePlanModal,
    showCancelModal,
    openCancelModal,
    closeCancelModal,
    showAddPaymentModal,
    openAddPaymentModal,
    closeAddPaymentModal,
    displayPrice,
  } = useBillingData();

  // Legacy modal states (can be migrated to UI store later)
  const [selectedPlanIdLocal, setSelectedPlanIdLocal] = useState<string | null>(null);

  // Payment form state
  const [cardNumber, setCardNumber] = useState('');
  const [expiryDate, setExpiryDate] = useState('');
  const [cvv, setCvv] = useState('');
  const [cardholderName, setCardholderName] = useState('');

  // Toast
  const [showToast, setShowToast] = useState(false);
  const [toastMessage, setToastMessage] = useState('');

  // Handle plan upgrade
  const handleUpgrade = async (planId: string) => {
    try {
      await changePlan(planId);
      setToastMessage('Plan updated successfully');
      setShowToast(true);
      setTimeout(() => setShowToast(false), 3000);
    } catch (error) {
      console.error('Failed to upgrade plan:', error);
    }
  };

  // Handle add payment method
  const handleAddPayment = async () => {
    if (!cardNumber || !expiryDate || !cvv || !cardholderName) return;

    try {
      // In real implementation, you'd tokenize the card first with Stripe
      // The addPaymentAction returns a setup intent for Stripe Elements
      await addPaymentAction();
      closeAddPaymentModal();
      setCardNumber('');
      setExpiryDate('');
      setCvv('');
      setCardholderName('');
      setToastMessage('Payment method added');
      setShowToast(true);
      setTimeout(() => setShowToast(false), 3000);
    } catch (error) {
      console.error('Failed to add payment method:', error);
    }
  };

  // Handle cancel subscription
  const handleCancelSubscription = async () => {
    try {
      await cancelSubscriptionAction();
      setToastMessage('Subscription cancelled');
      setShowToast(true);
      setTimeout(() => setShowToast(false), 3000);
    } catch (error) {
      console.error('Failed to cancel subscription:', error);
    }
  };

  // Handle invoice download
  const handleDownloadInvoice = async (invoiceId: string) => {
    await downloadInvoiceAction(invoiceId);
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
                  onClick={() => openChangePlanModal()}
                  className="px-4 py-2 text-sm transition-colors font-normal tracking-tighter bg-foreground text-background hover:opacity-90"
                >
                  {currentPlan?.id === 'enterprise' ? 'Manage Plan' : 'Upgrade Plan'}
                </button>
                {subscription?.status === 'active' && currentPlan?.id !== 'free' && (
                  <button 
                    onClick={openCancelModal}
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
                onClick={openAddPaymentModal}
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
                {paymentMethods.map((method: PaymentMethod) => (
                  <div 
                    key={method.id} 
                    className="flex items-center justify-between py-2"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-6 flex items-center justify-center text-xs font-normal uppercase bg-muted text-muted-foreground">
                        {method.brand}
                      </div>
                      <div>
                        <p className="text-sm font-normal tracking-tighter text-foreground">
                          •••• {method.last4}
                          {method.is_default && (
                            <span className="ml-2 text-xs text-muted-foreground">
                              Default
                            </span>
                          )}
                        </p>
                        <p className="text-xs font-normal tracking-tighter text-muted-foreground">
                          Expires {method.exp_month}/{method.exp_year}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <button 
                        className="p-1 transition-colors hover:bg-accent"
                        title="Remove payment method"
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
                    key={invoice.id}
                    className="flex items-center justify-between py-3 border-b last:border-0 border-border"
                  >
                    <div className="flex items-center gap-4">
                      <div>
                        <p className="text-sm font-normal tracking-tighter text-foreground">
                          {new Date(invoice.invoice_date).toLocaleDateString('en-US', { 
                            month: 'short', 
                            day: 'numeric', 
                            year: 'numeric' 
                          })}
                        </p>
                        <p className="text-xs font-normal tracking-tighter text-muted-foreground">
                          Invoice #{invoice.id.slice(-6)}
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
                        onClick={() => handleDownloadInvoice(invoice.id)}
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
                    Runs Executed
                  </span>
                  <span className="text-sm font-normal tracking-tighter text-foreground">
                    {usage.runs_used.toLocaleString()} / {usage.runs_limit === null ? 'Unlimited' : usage.runs_limit.toLocaleString()}
                  </span>
                </div>
                <div className="w-full h-2 bg-muted">
                  <div 
                    className="h-full bg-foreground"
                    style={{ 
                      width: usage.runs_limit === null 
                        ? '25%' 
                        : `${Math.min((usage.runs_used / usage.runs_limit) * 100, 100)}%` 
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
        {showChangePlanModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center">
            <motion.div 
              initial={{ opacity: 0 }} 
              animate={{ opacity: 1 }} 
              exit={{ opacity: 0 }} 
              onClick={closeChangePlanModal} 
              className="absolute inset-0 bg-black/50" 
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }} 
              animate={{ opacity: 1, scale: 1 }} 
              exit={{ opacity: 0, scale: 0.95 }} 
              onClick={(e: React.MouseEvent) => e.stopPropagation()} 
              className="relative z-10 w-full max-w-2xl p-6 max-h-[80vh] overflow-y-auto bg-card"
            >
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-lg font-normal tracking-tighter text-foreground">
                  Choose a Plan
                </h2>
                <button 
                  onClick={closeChangePlanModal}
                  className="p-1 transition-colors hover:bg-accent"
                >
                  <X className="w-5 h-5 text-muted-foreground" />
                </button>
              </div>

              <div className="grid grid-cols-2 gap-4">
                {plans.map((plan) => {
                  const isCurrentPlan = plan.isCurrentPlan;
                  return (
                  <div 
                    key={plan.id}
                    className={`p-4 border cursor-pointer transition-colors ${
                      selectedPlanIdLocal === plan.id || isCurrentPlan
                        ? 'border-foreground bg-muted'
                        : 'border-border hover:border-muted-foreground'
                    }`}
                    onClick={() => setSelectedPlanIdLocal(plan.id)}
                  >
                    <div className="flex items-baseline justify-between mb-2">
                      <h3 className="text-sm font-normal tracking-tighter text-foreground">
                        {plan.name}
                      </h3>
                      {plan.isCurrentPlan && (
                        <span className="text-xs text-muted-foreground">
                          Current
                        </span>
                      )}
                    </div>
                    <div className="mb-3">
                      <span className="text-2xl font-normal tracking-tighter text-foreground">
                        ${displayPrice(plan)}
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
                  onClick={closeChangePlanModal}
                  className="px-3 py-1.5 text-sm font-normal tracking-tighter transition-colors border text-muted-foreground bg-muted border-border hover:bg-accent"
                >
                  Cancel
                </button>
                <button
                  onClick={() => selectedPlanIdLocal && handleUpgrade(selectedPlanIdLocal)}
                  disabled={!selectedPlanIdLocal || isChangingPlan}
                  className="px-3 py-1.5 text-sm font-normal tracking-tighter transition-colors disabled:opacity-50 bg-foreground text-background hover:opacity-90"
                >
                  {isChangingPlan ? 'Processing...' : 'Confirm'}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Add Payment Modal */}
      <AnimatePresence>
        {showAddPaymentModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center">
            <motion.div 
              initial={{ opacity: 0 }} 
              animate={{ opacity: 1 }} 
              exit={{ opacity: 0 }} 
              onClick={closeAddPaymentModal} 
              className="absolute inset-0 bg-black/50" 
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }} 
              animate={{ opacity: 1, scale: 1 }} 
              exit={{ opacity: 0, scale: 0.95 }} 
              onClick={(e: React.MouseEvent) => e.stopPropagation()} 
              className="relative z-10 w-full max-w-md p-6 bg-card"
            >
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-lg font-normal tracking-tighter text-foreground">
                  Add Payment Method
                </h2>
                <button 
                  onClick={closeAddPaymentModal}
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
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) => setCardholderName(e.target.value)}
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
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) => setCardNumber(formatCardNumber(e.target.value))}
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
                      onChange={(e: React.ChangeEvent<HTMLInputElement>) => setExpiryDate(formatExpiryDate(e.target.value))}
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
                      onChange={(e: React.ChangeEvent<HTMLInputElement>) => setCvv(e.target.value.replace(/\D/g, '').slice(0, 4))}
                      placeholder="123"
                      maxLength={4}
                      className="w-full px-3 py-2 text-sm border focus:outline-none focus:ring-0 transition-colors font-normal tracking-tighter bg-muted border-border focus:border-foreground text-foreground placeholder:text-muted-foreground"
                    />
                  </div>
                </div>

                <div className="flex justify-end gap-2 pt-4">
                  <button
                    onClick={closeAddPaymentModal}
                    className="px-3 py-1.5 text-sm font-normal tracking-tighter transition-colors border text-muted-foreground bg-muted border-border hover:bg-accent"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleAddPayment}
                    disabled={isAddingPayment || !cardNumber || !expiryDate || !cvv || !cardholderName}
                    className="px-3 py-1.5 text-sm font-normal tracking-tighter transition-colors disabled:opacity-50 bg-foreground text-background hover:opacity-90"
                  >
                    {isAddingPayment ? 'Adding...' : 'Add Card'}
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
              onClick={closeCancelModal} 
              className="absolute inset-0 bg-black/50" 
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }} 
              animate={{ opacity: 1, scale: 1 }} 
              exit={{ opacity: 0, scale: 0.95 }} 
              onClick={(e: React.MouseEvent) => e.stopPropagation()} 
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
                  onClick={closeCancelModal}
                  className="px-3 py-1.5 text-sm font-normal tracking-tighter transition-colors border text-muted-foreground bg-muted border-border hover:bg-accent"
                >
                  Keep Subscription
                </button>
                <button
                  onClick={handleCancelSubscription}
                  disabled={isChangingPlan}
                  className="px-3 py-1.5 text-sm font-normal tracking-tighter transition-colors bg-red-500 text-white hover:bg-red-600 disabled:opacity-50"
                >
                  {isChangingPlan ? 'Cancelling...' : 'Cancel Subscription'}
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
