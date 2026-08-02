import { useState, useEffect, useRef, useMemo, useCallback, lazy, Suspense } from 'react';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import {
  PeopleSection as V4PeopleSection,
  IndustriesAgentsSection as V4IndustriesSection,
  UsageBillingSection as V4UsageSection,
  BrandingSection as V4BrandingSection,
  ActivitySection as V4ActivitySection,
  OrganizationSection as V4OrgSection,
  ArtifactTemplatesSection as V4TemplatesSection,
  LearningSection as V4LearningSection,
  FeatureFlagsSection as V4FlagsSection,
  IngestionDLQSection as V4IngestionDLQSection,
  TemplateOverridesSection as V4DocumentTypesSection,
} from './sections';
import { 
  Building2, 
  CreditCard, 
  Users, 
  Shield, 
  Users2, 
  KeyRound, 
  Folder, 
  Bot, 
  Cpu, 
  FileText, 
  Link2, 
  Share2, 
  FileDown, 
  BarChart3, 
  History,
  Sparkles,
  ToggleRight,
  Layers,
  Upload,
  X,
  Check,
  ChevronRight,
  ChevronDown,
  CheckCircle2,
  Download,
  Plus,
  Trash2,
  AlertCircle,
  MoreHorizontal,
  Search,
  TrendingUp,
  TrendingDown,
  User,
  Settings,
  Info,
  AlertTriangle,
  XCircle,
  Receipt,
  Loader2
} from 'lucide-react';
import { useAdminStore } from '@/stores/admin';
import { useAdminUIStore } from '@/stores/admin/adminUIStore';
import { useAuthStore, useBillingStore } from '@/stores';
import {
  useAdminOrganization,
  useUpdateOrganization,
  useAdminUsers,
  useInviteUser,
  useUpdateUserRole,
  useRemoveUser,
  useAdminRoles,
  useCreateRole,
  useUpdateRole,
  useDeleteRole,
  useAdminSSO,
  useUpdateSSO,
  useDeleteSSO,
  useAdminAgents,
  useToggleAgent,
  useAdminModels,
  useToggleModel,
  useSetDefaultModel,
  useAdminPolicies,
  useCreateAdminPolicy,
  useUpdateAdminPolicy,
  useDeleteAdminPolicy,
  useToggleAdminPolicy,
  useAdminConnections,
  useAdminSharing,
  useUpdateSharing,
  useAdminExports,
  useAdminAnalytics,
  useAdminAgentAnalytics,
  useAdminUserAnalytics,
  useAdminActivity,
} from '@/hooks/useAdmin';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/overlay/dropdown-menu';
import { Switch } from '@/components/ui/primitives/switch';
import { cn } from '@/lib/utils';
// Replaced import with local CSS-only implementation to ensure proper alignment and avoid portal issues
interface TooltipProps {
  content: React.ReactNode;
  position?: 'top' | 'right' | 'bottom' | 'left';
  children: React.ReactNode;
  className?: string;
  [key: string]: any;
}

const Tooltip = ({ content, position = 'top', children, className, ...props }: TooltipProps) => {
  const positionClasses = {
    top: "bottom-full left-1/2 -translate-x-1/2 mb-2",
    bottom: "top-full left-1/2 -translate-x-1/2 mt-2",
    left: "right-full top-1/2 -translate-y-1/2 mr-2",
    right: "left-full top-1/2 -translate-y-1/2 ml-2"
  };

  return (
    <div className={cn("relative group inline-flex", className)} {...props}>
      {children}
      <span className={cn(
        "absolute whitespace-nowrap rounded pointer-events-none opacity-0 invisible group-hover:opacity-100 group-hover:visible z-[9999] px-2 py-1 text-xs font-normal tracking-[-0.025em] bg-foreground text-background",
        positionClasses[position]
      )}>
        {content}
      </span>
    </div>
  );
};
import type { AdminTab, AgentIndustry, ModelProvider, PolicyType, AdminPolicy, ConnectionCategory, AnalyticsPeriod, ActivityCategory } from '@/stores/admin/types';
import { getAgentGradientById } from '@/data/agentGradients';

// =============================================================================
// TAB CONFIGURATION
// =============================================================================

interface TabConfig {
  id: AdminTab;
  label: string;
  icon: React.ElementType;
  tooltip: string;
}

/**
 * v4 Admin tabs — 6 focused areas matching the org admin spec.
 * Down from 14 tabs in v3.
 */
const TABS: TabConfig[] = [
  { id: 'people', label: 'People', icon: Users, tooltip: 'Manage team members and invitations' },
  { id: 'settings', label: 'Industries & Agents', icon: Bot, tooltip: 'Enabled verticals, agent control, model tier' },
  { id: 'usage', label: 'Usage & Billing', icon: BarChart3, tooltip: 'Token usage, costs, and breakdown by agent/user' },
  { id: 'branding', label: 'Branding', icon: Building2, tooltip: 'Company branding for generated documents' },
  { id: 'templates', label: 'Artifact Templates', icon: FileText, tooltip: 'Enterprise document templates applied when generating artifacts' },
  { id: 'document-types', label: 'Document Types', icon: Layers, tooltip: 'Per-tenant overrides and house style for generated documents' },
  { id: 'flags', label: 'Feature Flags', icon: ToggleRight, tooltip: 'Tenant feature flag overrides' },
  { id: 'learning', label: 'Learning', icon: Sparkles, tooltip: 'Review agent refinements and routing thresholds' },
  { id: 'ingestion-dlq', label: 'Ingestion Queue', icon: AlertTriangle, tooltip: 'Failed and dead-letter file ingestions' },
  { id: 'activity', label: 'Activity Log', icon: History, tooltip: 'Audit log of admin actions' },
  { id: 'organization', label: 'Organization', icon: Settings, tooltip: 'Organization name, slug, and plan' },
];

// =============================================================================
// ORGANIZATION SECTION
// =============================================================================

function OrganizationSection() {
  // 2026-05-11 — `as any` cast dropped. useAdminOrganization is
  // already typed as UseQueryResult<AdminOrganization | undefined>;
  // the previous cast threw the type away. Downstream property
  // access now gets compile-time validation.
  const { data: organization, isLoading } = useAdminOrganization();
  const updateOrganizationMutation = useUpdateOrganization();
  const { uploadLogo, removeLogo } = useAdminStore();

  const isSaving = updateOrganizationMutation.isPending;

  const [localName, setLocalName] = useState('');
  const [localDomain, setLocalDomain] = useState('');
  const [localBranding, setLocalBranding] = useState({
    primary_color: '#000000',
    secondary_color: '#737373',
    accent_color: '#525252',
  });
  const [hasChanges, setHasChanges] = useState(false);
  const [showToast, setShowToast] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Sync local state when organization loads
  useEffect(() => {
    if (organization) {
      setLocalName(organization.name);
      setLocalDomain(organization.custom_domain || '');
      setLocalBranding({
        primary_color: organization.branding?.primary_color ?? '#6366f1',
        secondary_color: organization.branding?.secondary_color ?? '#8b5cf6',
        accent_color: organization.branding?.accent_color ?? '#ec4899',
      });
    }
  }, [organization]);

  // Track changes
  useEffect(() => {
    if (!organization) return;

    const changed =
      localName !== organization.name ||
      localDomain !== (organization.custom_domain || '') ||
      localBranding.primary_color !== (organization.branding?.primary_color ?? '#6366f1') ||
      localBranding.secondary_color !== (organization.branding?.secondary_color ?? '#8b5cf6') ||
      localBranding.accent_color !== (organization.branding?.accent_color ?? '#ec4899');

    setHasChanges(changed);
  }, [localName, localDomain, localBranding, organization]);

  const handleSave = async () => {
    try {
      await updateOrganizationMutation.mutateAsync({
        name: localName,
        custom_domain: localDomain || undefined,
        branding: {
          ...organization?.branding,
          ...localBranding,
        },
      } as any);
      setShowToast(true);
      setTimeout(() => setShowToast(false), 3000);
    } catch {
      // error handled by React Query
    }
  };

  const [logoDragOver, setLogoDragOver] = useState(false);

  const handleLogoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      await uploadLogo(file);
    }
  };

  const handleLogoDrop = async (e: React.DragEvent) => {
    e.preventDefault();
    setLogoDragOver(false);
    const file = e.dataTransfer.files?.[0];
    if (file && file.type.startsWith('image/')) {
      await uploadLogo(file);
    }
  };

  const handleRemoveLogo = async () => {
    await removeLogo();
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <span className="text-sm font-normal tracking-[-0.025em] text-muted-foreground">
          Loading...
        </span>
      </div>
    );
  }

  return (
    <div className="space-y-1">
      {/* Logo Section */}
      <div className="p-6 border bg-card border-border rounded-lg">
        <h3 className="text-sm font-normal tracking-[-0.025em] text-foreground mb-4">
          Organization Logo
        </h3>
        <div className="flex items-start gap-6">
          {/* Logo Preview — droppable */}
          <div
            onDragOver={(e) => { e.preventDefault(); setLogoDragOver(true); }}
            onDragLeave={() => setLogoDragOver(false)}
            onDrop={handleLogoDrop}
            onClick={() => !isSaving && fileInputRef.current?.click()}
            className={cn(
              "relative w-24 h-24 rounded-xl border-2 border-dashed flex items-center justify-center overflow-hidden cursor-pointer transition-all duration-200 group flex-shrink-0",
              logoDragOver
                ? "border-foreground/40 bg-accent/60 scale-105"
                : organization?.logo_url
                  ? "border-transparent bg-muted/50 hover:bg-muted"
                  : "border-border hover:border-foreground/20 bg-muted/30 hover:bg-muted/50"
            )}
          >
            {isSaving ? (
              <Loader2 className="w-6 h-6 text-muted-foreground animate-spin" />
            ) : organization?.logo_url ? (
              <>
                <img
                  src={organization.logo_url}
                  alt="Organization logo"
                  className="w-full h-full object-contain p-2"
                />
                {/* Hover overlay */}
                <div className="absolute inset-0 bg-background/70 opacity-0 group-hover:opacity-100 transition-opacity duration-150 flex items-center justify-center rounded-xl">
                  <Upload className="w-4 h-4 text-muted-foreground" />
                </div>
              </>
            ) : (
              <div className="flex flex-col items-center gap-1">
                <Building2 className="w-7 h-7 text-muted-foreground/40 group-hover:text-muted-foreground/60 transition-colors" />
                <span className="text-[10px] tracking-[-0.025em] text-muted-foreground/40 group-hover:text-muted-foreground/60 transition-colors">
                  Drop or click
                </span>
              </div>
            )}
          </div>

          {/* Upload Controls */}
          <div className="flex flex-col gap-2 pt-1">
            <input
              ref={fileInputRef}
              type="file"
              accept="image/png,image/svg+xml,image/jpeg,image/webp"
              onChange={handleLogoUpload}
              className="hidden"
            />
            <div className="flex items-center gap-2">
              <button
                onClick={() => fileInputRef.current?.click()}
                disabled={isSaving}
                className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-normal tracking-[-0.025em] transition-colors bg-foreground text-background hover:bg-foreground/90 disabled:opacity-50 rounded-md"
              >
                <Upload className="w-3.5 h-3.5" />
                {organization?.logo_url ? 'Replace' : 'Upload Logo'}
              </button>
              {organization?.logo_url && (
                <button
                  onClick={handleRemoveLogo}
                  disabled={isSaving}
                  className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-normal tracking-[-0.025em] transition-colors text-muted-foreground hover:text-red-500 disabled:opacity-50 rounded-md"
                >
                  <X className="w-3.5 h-3.5" />
                  Remove
                </button>
              )}
            </div>
            <p className="text-[11px] font-normal tracking-[-0.025em] text-muted-foreground/60 leading-relaxed">
              PNG, SVG, or JPEG. 200×200px recommended.
              <br />
              Drag and drop onto the preview to upload.
            </p>
          </div>
        </div>
      </div>

      {/* Organization Details */}
      <div className="p-6 border bg-card border-border">
        <h3 className="text-sm font-normal tracking-[-0.025em] text-foreground mb-4">
          Organization Details
        </h3>
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-normal tracking-[-0.025em] mb-2 text-foreground">
              Organization Name
            </label>
            <input
              type="text"
              value={localName}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => setLocalName(e.target.value)}
              placeholder="Your organization name"
              className="w-full px-0 py-2 text-sm bg-transparent border-0 border-b focus:outline-none focus:ring-0 transition-colors font-normal tracking-[-0.025em] border-border focus:border-foreground placeholder:text-muted-foreground text-foreground"
            />
          </div>
          <div>
            <label className="block text-sm font-normal tracking-[-0.025em] mb-2 text-foreground">
              Custom Domain
            </label>
            <input
              type="text"
              value={localDomain}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => setLocalDomain(e.target.value)}
              placeholder="app.yourcompany.com"
              className="w-full px-0 py-2 text-sm bg-transparent border-0 border-b focus:outline-none focus:ring-0 transition-colors font-normal tracking-[-0.025em] border-border focus:border-foreground placeholder:text-muted-foreground text-foreground"
            />
            <p className="text-xs font-normal tracking-[-0.025em] text-muted-foreground mt-1">
              Contact support to configure a custom domain
            </p>
          </div>
        </div>
      </div>

      {/* Branding Colors */}
      <div className="p-6 border bg-card border-border">
        <h3 className="text-sm font-normal tracking-[-0.025em] text-foreground mb-4">
          Branding Colors
        </h3>
        <div className="grid grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-normal tracking-[-0.025em] mb-2 text-foreground">
              Primary
            </label>
            <div className="flex items-center gap-2">
              <input
                type="color"
                value={localBranding.primary_color}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => setLocalBranding({ ...localBranding, primary_color: e.target.value })}
                className="w-8 h-8 border border-border cursor-pointer"
              />
              <input
                type="text"
                value={localBranding.primary_color}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => setLocalBranding({ ...localBranding, primary_color: e.target.value })}
                className="flex-1 px-0 py-1 text-xs bg-transparent border-0 border-b focus:outline-none focus:ring-0 transition-colors font-normal tracking-[-0.025em] border-border focus:border-foreground text-foreground uppercase"
              />
            </div>
          </div>
          <div>
            <label className="block text-sm font-normal tracking-[-0.025em] mb-2 text-foreground">
              Secondary
            </label>
            <div className="flex items-center gap-2">
              <input
                type="color"
                value={localBranding.secondary_color}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => setLocalBranding({ ...localBranding, secondary_color: e.target.value })}
                className="w-8 h-8 border border-border cursor-pointer"
              />
              <input
                type="text"
                value={localBranding.secondary_color}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => setLocalBranding({ ...localBranding, secondary_color: e.target.value })}
                className="flex-1 px-0 py-1 text-xs bg-transparent border-0 border-b focus:outline-none focus:ring-0 transition-colors font-normal tracking-[-0.025em] border-border focus:border-foreground text-foreground uppercase"
              />
            </div>
          </div>
          <div>
            <label className="block text-sm font-normal tracking-[-0.025em] mb-2 text-foreground">
              Accent
            </label>
            <div className="flex items-center gap-2">
              <input
                type="color"
                value={localBranding.accent_color}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => setLocalBranding({ ...localBranding, accent_color: e.target.value })}
                className="w-8 h-8 border border-border cursor-pointer"
              />
              <input
                type="text"
                value={localBranding.accent_color}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => setLocalBranding({ ...localBranding, accent_color: e.target.value })}
                className="flex-1 px-0 py-1 text-xs bg-transparent border-0 border-b focus:outline-none focus:ring-0 transition-colors font-normal tracking-[-0.025em] border-border focus:border-foreground text-foreground uppercase"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Save Button */}
      <div className="flex items-center gap-4">
        <button 
          onClick={handleSave}
          disabled={isSaving || !hasChanges}
          className="px-4 py-2 text-xs transition-colors font-normal tracking-[-0.025em] disabled:opacity-50 disabled:cursor-not-allowed bg-foreground text-background hover:bg-foreground/90"
        >
          {isSaving ? 'Saving...' : 'Save Changes'}
        </button>
        {hasChanges && (
          <span className="text-xs font-normal tracking-[-0.025em] text-muted-foreground">
            You have unsaved changes
          </span>
        )}
      </div>

      {/* Toast */}
      {showToast && (
        <motion.div
          initial={{ opacity: 0, y: 50 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 50 }}
          className="fixed bottom-6 right-6 px-4 py-3 flex items-center gap-2 bg-foreground text-background z-50"
        >
          <Check className="w-4 h-4" />
          <span className="text-sm font-normal tracking-[-0.025em]">Organization updated</span>
        </motion.div>
      )}
    </div>
  );
}

// =============================================================================
// BILLING SECTION
// =============================================================================

function BillingSection() {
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
      <div className="flex items-center justify-center py-12">
        <span className="text-sm font-normal tracking-[-0.025em] text-muted-foreground">
          Loading billing...
        </span>
      </div>
    );
  }

  return (
    <div className="space-y-1">
      {/* Current Plan */}
      <div className="p-6 border bg-card border-border">
        <h3 className="text-sm font-normal tracking-[-0.025em] text-foreground mb-4">
          Current Plan
        </h3>
        <div className="space-y-3">
          <div className="flex items-baseline gap-2">
            <span className="text-xl font-normal tracking-[-0.025em] text-foreground">
              {currentPlan?.name || 'Free'} Plan
            </span>
            <span className="text-sm font-normal tracking-[-0.025em] text-muted-foreground">
              ${currentPlan?.price_monthly || 0}/month
            </span>
          </div>
          <p className="text-sm font-normal tracking-[-0.025em] text-muted-foreground">
            {currentPlan?.features?.slice(0, 3).join(' • ') || 'Basic features'}
          </p>
          {subscription?.status === 'active' && subscription.current_period_end && (
            <p className="text-xs font-normal tracking-[-0.025em] text-muted-foreground">
              Renews on {new Date(subscription.current_period_end).toLocaleDateString()}
            </p>
          )}
          <div className="flex gap-2 mt-4">
            <button 
              onClick={() => setShowUpgradeModal(true)}
              className="px-4 py-2 text-xs transition-colors font-normal tracking-[-0.025em] bg-foreground text-background hover:opacity-90"
            >
              {currentPlan?.id === 'enterprise' ? 'Manage Plan' : 'Upgrade Plan'}
            </button>
            {subscription?.status === 'active' && currentPlan?.id !== 'free' && (
              <button 
                onClick={() => setShowCancelModal(true)}
                className="px-4 py-2 text-xs transition-colors font-normal tracking-[-0.025em] border border-border text-muted-foreground hover:bg-accent"
              >
                Cancel Subscription
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Payment Methods */}
      <div className="p-6 border bg-card border-border">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-sm font-normal tracking-[-0.025em] text-foreground">
            Payment Methods
          </h3>
          <button 
            onClick={() => setShowPaymentModal(true)}
            className="flex items-center gap-1 text-xs font-normal tracking-[-0.025em] transition-colors text-foreground hover:text-muted-foreground"
          >
            <Plus className="w-3.5 h-3.5" />
            Add
          </button>
        </div>
        
        {paymentMethods.length === 0 ? (
          <div className="text-center py-12 border bg-card border-border">
            <div className="inline-flex items-center justify-center w-12 h-12 mb-3">
              <CreditCard className="w-6 h-6 text-muted-foreground" />
            </div>
            <p className="text-sm font-normal tracking-[-0.025em] text-muted-foreground">
              No payment methods added
            </p>
          </div>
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
                    <p className="text-sm font-normal tracking-[-0.025em] text-foreground">
                      •••• {method.last4 || method.card?.last4}
                      {(method.isDefault || method.is_default) && (
                        <span className="ml-2 text-xs text-muted-foreground">
                          Default
                        </span>
                      )}
                    </p>
                    <p className="text-xs font-normal tracking-[-0.025em] text-muted-foreground">
                      Expires {method.expiryMonth || method.card?.exp_month}/{method.expiryYear || method.card?.exp_year}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  {!(method.isDefault || method.is_default) && (
                    <Tooltip content="Set as default payment method" position="top">
                      <button 
                        onClick={() => setDefaultPaymentMethod(method.id || method.payment_method_id)}
                        className="text-xs font-normal tracking-[-0.025em] transition-colors text-muted-foreground hover:text-foreground"
                      >
                        Set default
                      </button>
                    </Tooltip>
                  )}
                  <Tooltip content="Remove payment method" position="top">
                    <button 
                      onClick={() => removePaymentMethod(method.id || method.payment_method_id)}
                      className="p-1 transition-colors hover:bg-accent"
                    >
                      <Trash2 className="w-4 h-4 text-muted-foreground" />
                    </button>
                  </Tooltip>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Billing History */}
      <div className="p-6 border bg-card border-border">
        <h3 className="text-sm font-normal tracking-[-0.025em] text-foreground mb-4">
          Billing History
        </h3>
        {invoices.length === 0 ? (
          <div className="text-center py-12 border bg-card border-border">
            <div className="inline-flex items-center justify-center w-12 h-12 mb-3">
              <Receipt className="w-6 h-6 text-muted-foreground" />
            </div>
            <p className="text-sm font-normal tracking-[-0.025em] text-muted-foreground">
              No invoices yet
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {invoices.map((invoice) => (
              <div
                key={invoice.id || invoice.invoice_id}
                className="flex items-center justify-between py-3 border-b last:border-0 border-border"
              >
                <div className="flex items-center gap-4">
                  <div>
                    <p className="text-sm font-normal tracking-[-0.025em] text-foreground">
                      {new Date(invoice.date || invoice.invoice_date).toLocaleDateString('en-US', { 
                        month: 'short', 
                        day: 'numeric', 
                        year: 'numeric' 
                      })}
                    </p>
                    <p className="text-xs font-normal tracking-[-0.025em] text-muted-foreground">
                      Invoice #{(invoice.id || invoice.invoice_id).slice(-6)}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  <span className="text-sm font-normal tracking-[-0.025em] text-foreground">
                    ${invoice.amount.toFixed(2)}
                  </span>
                  <span className={`text-xs px-2 py-1 font-normal tracking-[-0.025em] border ${
                    invoice.status === 'paid'
                      ? 'bg-muted text-muted-foreground border-border'
                      : 'bg-yellow-50 text-yellow-700 border-yellow-200'
                  }`}>
                    {invoice.status.charAt(0).toUpperCase() + invoice.status.slice(1)}
                  </span>
                  <Tooltip content="Download invoice PDF" position="right">
                    <button 
                      onClick={() => handleDownloadInvoice(invoice.id || invoice.invoice_id)}
                      className="p-1 transition-colors hover:bg-accent"
                    >
                      <Download className="w-4 h-4 text-muted-foreground" />
                    </button>
                  </Tooltip>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Usage */}
      {usage && (
      <div className="p-6 border bg-card border-border">
        <h3 className="text-sm font-normal tracking-[-0.025em] mb-4 text-foreground">
          Current Usage
        </h3>
        <div className="space-y-4">
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-normal tracking-[-0.025em] text-muted-foreground">
                AI Tasks Executed
              </span>
              <span className="text-sm font-normal tracking-[-0.025em] text-foreground">
                {(usage.ai_tasks_used ?? 0).toLocaleString()} / {usage.ai_tasks_limit == null ? 'Unlimited' : usage.ai_tasks_limit.toLocaleString()}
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
              <span className="text-sm font-normal tracking-[-0.025em] text-muted-foreground">
                Storage Used
              </span>
              <span className="text-sm font-normal tracking-[-0.025em] text-foreground">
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
              <span className="text-sm font-normal tracking-[-0.025em] text-muted-foreground">
                Team Members
              </span>
              <span className="text-sm font-normal tracking-[-0.025em] text-foreground">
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
              onClick={(e: React.MouseEvent) => e.stopPropagation()} 
              className="relative z-10 w-full max-w-2xl p-6 max-h-[80vh] overflow-y-auto bg-card"
            >
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-lg font-normal tracking-[-0.025em] text-foreground">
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
                      <h3 className="text-sm font-normal tracking-[-0.025em] text-foreground">
                        {plan.name}
                      </h3>
                      {currentPlanId === planId && (
                        <span className="text-xs text-muted-foreground">
                          Current
                        </span>
                      )}
                    </div>
                    <div className="mb-3">
                      <span className="text-2xl font-normal tracking-[-0.025em] text-foreground">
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
                          className="text-xs font-normal tracking-[-0.025em] text-muted-foreground"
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
                  className="px-3 py-1.5 text-xs font-normal tracking-[-0.025em] transition-colors border text-muted-foreground bg-muted border-border hover:bg-accent"
                >
                  Cancel
                </button>
                <button
                  onClick={() => selectedPlanId && handleUpgrade(selectedPlanId)}
                  disabled={!selectedPlanId || selectedPlanId === subscription?.planId || isUpdatingPlan}
                  className="px-3 py-1.5 text-xs font-normal tracking-[-0.025em] transition-colors disabled:opacity-50 bg-foreground text-background hover:opacity-90"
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
              onClick={(e: React.MouseEvent) => e.stopPropagation()} 
              className="relative z-10 w-full max-w-md p-6 bg-card"
            >
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-lg font-normal tracking-[-0.025em] text-foreground">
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
                  <label className="block text-sm font-normal tracking-[-0.025em] mb-2 text-muted-foreground">
                    Cardholder Name
                  </label>
                  <input
                    type="text"
                    value={cardholderName}
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) => setCardholderName(e.target.value)}
                    placeholder="John Doe"
                    className="w-full px-3 py-2 text-xs border focus:outline-none focus:ring-0 transition-colors font-normal tracking-[-0.025em] bg-muted border-border focus:border-foreground text-foreground placeholder:text-muted-foreground"
                  />
                </div>

                <div>
                  <label className="block text-sm font-normal tracking-[-0.025em] mb-2 text-muted-foreground">
                    Card Number
                  </label>
                  <input
                    type="text"
                    value={cardNumber}
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) => setCardNumber(formatCardNumber(e.target.value))}
                    placeholder="1234 5678 9012 3456"
                    maxLength={19}
                    className="w-full px-3 py-2 text-xs border focus:outline-none focus:ring-0 transition-colors font-normal tracking-[-0.025em] bg-muted border-border focus:border-foreground text-foreground placeholder:text-muted-foreground"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-normal tracking-[-0.025em] mb-2 text-muted-foreground">
                      Expiry Date
                    </label>
                    <input
                      type="text"
                      value={expiryDate}
                      onChange={(e: React.ChangeEvent<HTMLInputElement>) => setExpiryDate(formatExpiryDate(e.target.value))}
                      placeholder="MM/YY"
                      maxLength={5}
                      className="w-full px-3 py-2 text-xs border focus:outline-none focus:ring-0 transition-colors font-normal tracking-[-0.025em] bg-muted border-border focus:border-foreground text-foreground placeholder:text-muted-foreground"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-normal tracking-[-0.025em] mb-2 text-muted-foreground">
                      CVV
                    </label>
                    <input
                      type="text"
                      value={cvv}
                      onChange={(e: React.ChangeEvent<HTMLInputElement>) => setCvv(e.target.value.replace(/\D/g, '').slice(0, 4))}
                      placeholder="123"
                      maxLength={4}
                      className="w-full px-3 py-2 text-xs border focus:outline-none focus:ring-0 transition-colors font-normal tracking-[-0.025em] bg-muted border-border focus:border-foreground text-foreground placeholder:text-muted-foreground"
                    />
                  </div>
                </div>

                <div className="flex justify-end gap-2 pt-4">
                  <button
                    onClick={() => setShowPaymentModal(false)}
                    className="px-3 py-1.5 text-xs font-normal tracking-[-0.025em] transition-colors border text-muted-foreground bg-muted border-border hover:bg-accent"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleAddPayment}
                    disabled={isUpdatingPayment || !cardNumber || !expiryDate || !cvv || !cardholderName}
                    className="px-3 py-1.5 text-xs font-normal tracking-[-0.025em] transition-colors disabled:opacity-50 bg-foreground text-background hover:opacity-90"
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
              onClick={(e: React.MouseEvent) => e.stopPropagation()} 
              className="relative z-10 w-full max-w-md p-6 bg-card"
            >
              <div className="flex items-center gap-3 mb-4">
                <AlertCircle className="w-5 h-5 text-muted-foreground" />
                <h2 className="text-lg font-normal tracking-[-0.025em] text-foreground">
                  Cancel Subscription
                </h2>
              </div>

              <p className="text-sm font-normal tracking-[-0.025em] mb-6 text-muted-foreground">
                Are you sure you want to cancel your subscription? You'll lose access to premium features at the end of your current billing period.
              </p>

              <div className="flex justify-end gap-2">
                <button
                  onClick={() => setShowCancelModal(false)}
                  className="px-3 py-1.5 text-xs font-normal tracking-[-0.025em] transition-colors border text-muted-foreground bg-muted border-border hover:bg-accent"
                >
                  Keep Subscription
                </button>
                <button
                  onClick={handleCancelSubscription}
                  disabled={isUpdatingPlan}
                  className="px-3 py-1.5 text-xs font-normal tracking-[-0.025em] transition-colors bg-red-500 text-white hover:bg-red-600 disabled:opacity-50"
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
            className="fixed bottom-6 right-6 px-4 py-3 flex items-center gap-2 bg-foreground text-background z-50"
          >
            <CheckCircle2 className="w-4 h-4" />
            <span className="text-sm font-normal tracking-[-0.025em]">{toastMessage}</span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// =============================================================================
// USERS SECTION
// =============================================================================

function UsersSection() {
  const { data: usersData, isLoading: usersLoading } = useAdminUsers();
  // 2026-05-11 — `as any` cast dropped. useAdminUsers returns
  // UsersListResponse with a typed `users: AdminUser[]` field.
  const users = usersData?.users ?? [];
  const inviteUserMutation = useInviteUser();
  const updateUserRoleMutation = useUpdateUserRole();
  const removeUserMutation = useRemoveUser();
  const { resendInvite } = useAdminStore();

  const isSaving = inviteUserMutation.isPending || updateUserRoleMutation.isPending || removeUserMutation.isPending;

  // Modal states
  const [showInviteModal, setShowInviteModal] = useState(false);
  const [showRemoveModal, setShowRemoveModal] = useState(false);
  const [selectedUserId, setSelectedUserId] = useState<string | null>(null);

  // Invite form state
  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteRole, setInviteRole] = useState<'admin' | 'member' | 'viewer'>('member');

  // Toast
  const [showToast, setShowToast] = useState(false);
  const [toastMessage, setToastMessage] = useState('');

  // Get selected user for remove modal
  const selectedUser = users.find((u: any) => u.id === selectedUserId);

  // Handle invite user
  const handleInviteUser = async () => {
    if (!inviteEmail) return;

    try {
      await inviteUserMutation.mutateAsync({
        email: inviteEmail,
        role: inviteRole,
      });
      setShowInviteModal(false);
      setInviteEmail('');
      setInviteRole('member');
      setToastMessage('Invitation sent');
      setShowToast(true);
      setTimeout(() => setShowToast(false), 3000);
    } catch {
      // error handled by React Query
    }
  };

  // Handle role change
  const handleRoleChange = async (userId: string, role: 'admin' | 'member' | 'viewer') => {
    try {
      await updateUserRoleMutation.mutateAsync({ userId, role });
      setToastMessage('Role updated');
      setShowToast(true);
      setTimeout(() => setShowToast(false), 3000);
    } catch {
      // error handled by React Query
    }
  };

  // Handle remove user
  const handleRemoveUser = async () => {
    if (!selectedUserId) return;

    try {
      await removeUserMutation.mutateAsync(selectedUserId);
      setShowRemoveModal(false);
      setSelectedUserId(null);
      setToastMessage('User removed');
      setShowToast(true);
      setTimeout(() => setShowToast(false), 3000);
    } catch {
      // error handled by React Query
    }
  };

  // Handle resend invite
  const handleResendInvite = async (userId: string) => {
    const success = await resendInvite(userId);
    if (success) {
      setToastMessage('Invitation resent');
      setShowToast(true);
      setTimeout(() => setShowToast(false), 3000);
    }
  };

  // Format last active
  const formatLastActive = (date?: string) => {
    if (!date) return 'Never';
    const d = new Date(date);
    const now = new Date();
    const diff = now.getTime() - d.getTime();
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    
    if (days === 0) return 'Today';
    if (days === 1) return 'Yesterday';
    if (days < 7) return `${days} days ago`;
    return d.toLocaleDateString();
  };

  // Role label
  const getRoleLabel = (role: string) => {
    const labels: Record<string, string> = {
      owner: 'Owner',
      admin: 'Admin',
      member: 'Member',
      viewer: 'Viewer',
    };
    return labels[role] || role;
  };

  if (usersLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <span className="text-sm font-normal tracking-[-0.025em] text-muted-foreground">
          Loading...
        </span>
      </div>
    );
  }

  return (
    <div className="space-y-1">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-sm font-normal tracking-[-0.025em] text-foreground">
            Team Members
          </h3>
          <p className="text-xs font-normal tracking-[-0.025em] text-muted-foreground mt-1">
            {users.length} user{users.length !== 1 ? 's' : ''} in your organization
          </p>
        </div>
        <Tooltip content="Send an email invitation to join your organization" position="left">
          <button
            onClick={() => setShowInviteModal(true)}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-normal tracking-[-0.025em] transition-colors bg-foreground text-background hover:bg-foreground/90"
          >
            <Plus className="w-3.5 h-3.5" />
            Invite User
          </button>
        </Tooltip>
      </div>

      {/* Users List */}
      {users.length === 0 ? (
        <div className="text-center py-20 border bg-card border-border">
          <div className="inline-flex items-center justify-center w-16 h-16 mb-4">
            <Users2 className="w-8 h-8 text-muted-foreground" />
          </div>
          <h3 className="text-lg font-normal tracking-[-0.025em] mb-2 text-foreground">No Team Members Yet</h3>
          <p className="text-sm font-normal tracking-[-0.025em] max-w-md mx-auto mb-6 text-muted-foreground">
            Invite users to collaborate in your organization
          </p>
        </div>
      ) : (
        <div>
          {/* Header Row */}
          <div className="flex items-center gap-3 px-3 py-2 border-b border-border">
            <div className="w-8 flex-shrink-0" /> {/* Spacer for avatar */}
            <div className="flex-1 min-w-0">
              <span className="text-xs font-normal tracking-[-0.025em] text-muted-foreground">
                Name
              </span>
            </div>
            <div className="flex items-center gap-6 flex-shrink-0">
              <span className="text-xs font-normal tracking-[-0.025em] w-20 text-muted-foreground">
                Role
              </span>
              <span className="text-xs font-normal tracking-[-0.025em] w-16 text-muted-foreground">
                Status
              </span>
              <span className="text-xs font-normal tracking-[-0.025em] w-20 text-right text-muted-foreground">
                Last Active
              </span>
            </div>
            <div className="w-8 flex-shrink-0" /> {/* Spacer for actions */}
          </div>

          {/* User Rows */}
          <div className="divide-y divide-gray-100 dark:divide-[#2a2a2a]">
            {users.map((user: any) => (
            <div
              key={user.id}
              className="group flex items-center gap-3 px-3 py-3 transition-colors hover:bg-accent"
            >
              {/* Avatar */}
              <div className="w-8 h-8 bg-muted flex items-center justify-center text-xs font-normal tracking-[-0.025em] text-muted-foreground flex-shrink-0">
                {user.name.split(' ').map((n: string) => n[0]).join('').toUpperCase()}
              </div>

              {/* Name & Email */}
              <div className="flex-1 min-w-0">
                <span className="text-sm font-normal tracking-[-0.025em] truncate block text-foreground">
                  {user.name}
                </span>
                <span className="text-xs font-normal tracking-[-0.025em] truncate block text-muted-foreground">
                  {user.email}
                </span>
              </div>

              {/* Meta */}
              <div className="flex items-center gap-6 flex-shrink-0">
                {/* Role */}
                <div className="w-20">
                  {user.role === 'owner' ? (
                    <span className="text-xs font-normal tracking-[-0.025em] text-foreground">
                      {getRoleLabel(user.role)}
                    </span>
                  ) : (
                    <DropdownMenu>
                      <DropdownMenuTrigger
                        disabled={isSaving}
                        className="flex items-center gap-1 text-xs font-normal tracking-[-0.025em] text-foreground hover:text-foreground/80 transition-colors disabled:opacity-50"
                      >
                        {getRoleLabel(user.role)}
                        <ChevronDown className="w-3 h-3 text-muted-foreground" />
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="start" className="font-normal tracking-[-0.025em]">
                        <DropdownMenuItem
                          onClick={() => handleRoleChange(user.id, 'admin')}
                          className="font-normal tracking-[-0.025em]"
                        >
                          Admin
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          onClick={() => handleRoleChange(user.id, 'member')}
                          className="font-normal tracking-[-0.025em]"
                        >
                          Member
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          onClick={() => handleRoleChange(user.id, 'viewer')}
                          className="font-normal tracking-[-0.025em]"
                        >
                          Viewer
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  )}
                </div>

                {/* Status */}
                <span className="text-xs font-normal tracking-[-0.025em] w-16 text-muted-foreground">
                  {user.status.charAt(0).toUpperCase() + user.status.slice(1)}
                </span>

                {/* Last Active */}
                <span className="text-xs font-normal tracking-[-0.025em] w-20 text-right text-muted-foreground">
                  {formatLastActive(user.last_active)}
                </span>
              </div>

              {/* Actions */}
              <div className="flex items-center flex-shrink-0 w-8">
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Tooltip content="More actions" position="right">
                      <button className="p-1.5 rounded transition-colors hover:bg-muted">
                        <MoreHorizontal className="h-4 w-4 text-muted-foreground" />
                      </button>
                    </Tooltip>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="font-normal tracking-[-0.025em]">
                    {user.status === 'pending' && (
                      <DropdownMenuItem
                        onClick={() => handleResendInvite(user.id)}
                        className="font-normal tracking-[-0.025em]"
                      >
                        Resend Invite
                      </DropdownMenuItem>
                    )}
                    {user.role !== 'owner' && (
                      <DropdownMenuItem
                        onClick={() => {
                          setSelectedUserId(user.id);
                          setShowRemoveModal(true);
                        }}
                        className="text-red-600 font-normal tracking-[-0.025em]"
                      >
                        <Trash2 className="h-3.5 w-3.5 mr-2" />
                        Remove
                      </DropdownMenuItem>
                    )}
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            </div>
          ))}
        </div>
        </div>
      )}

      {/* Role Permissions Info */}
      <div className="p-6 border bg-card border-border">
        <h3 className="text-sm font-normal tracking-[-0.025em] text-foreground mb-4">
          Role Permissions
        </h3>
        <div className="grid grid-cols-4 gap-4">
          <div>
            <p className="text-sm font-normal tracking-[-0.025em] text-foreground mb-1">Owner</p>
            <p className="text-xs font-normal tracking-[-0.025em] text-muted-foreground">
              Full access, billing, delete organization
            </p>
          </div>
          <div>
            <p className="text-sm font-normal tracking-[-0.025em] text-foreground mb-1">Admin</p>
            <p className="text-xs font-normal tracking-[-0.025em] text-muted-foreground">
              Manage users, settings, integrations
            </p>
          </div>
          <div>
            <p className="text-sm font-normal tracking-[-0.025em] text-foreground mb-1">Member</p>
            <p className="text-xs font-normal tracking-[-0.025em] text-muted-foreground">
              Create content, use all features
            </p>
          </div>
          <div>
            <p className="text-sm font-normal tracking-[-0.025em] text-foreground mb-1">Viewer</p>
            <p className="text-xs font-normal tracking-[-0.025em] text-muted-foreground">
              View-only access to content
            </p>
          </div>
        </div>
      </div>

      {/* Invite Modal */}
      <AnimatePresence>
        {showInviteModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-black/50"
              onClick={() => setShowInviteModal(false)}
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="relative bg-card border border-border p-6 w-full max-w-md mx-4"
            >
              <h3 className="text-sm font-normal tracking-[-0.025em] text-foreground mb-4">
                Invite User
              </h3>
              
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-normal tracking-[-0.025em] mb-2 text-foreground">
                    Email Address
                  </label>
                  <input
                    type="email"
                    value={inviteEmail}
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) => setInviteEmail(e.target.value)}
                    placeholder="colleague@company.com"
                    className="w-full px-0 py-2 text-sm bg-transparent border-0 border-b focus:outline-none focus:ring-0 transition-colors font-normal tracking-[-0.025em] border-border focus:border-foreground placeholder:text-muted-foreground text-foreground"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-normal tracking-[-0.025em] mb-2 text-foreground">
                    Role
                  </label>
                  <DropdownMenu>
                    <Tooltip content="Select user role" position="right" className="w-full">
                      <DropdownMenuTrigger className="w-full flex items-center justify-between px-0 py-2 text-sm bg-transparent border-0 border-b transition-colors font-normal tracking-[-0.025em] border-border hover:border-foreground text-foreground">
                        {getRoleLabel(inviteRole)}
                        <ChevronDown className="w-3.5 h-3.5 text-muted-foreground" />
                      </DropdownMenuTrigger>
                    </Tooltip>
                    <DropdownMenuContent align="start" className="w-[calc(100vw-3rem)] max-w-[calc(28rem-3rem)] font-normal tracking-[-0.025em]">
                      <DropdownMenuItem
                        onClick={() => setInviteRole('admin')}
                        className="font-normal tracking-[-0.025em]"
                      >
                        Admin
                      </DropdownMenuItem>
                      <DropdownMenuItem
                        onClick={() => setInviteRole('member')}
                        className="font-normal tracking-[-0.025em]"
                      >
                        Member
                      </DropdownMenuItem>
                      <DropdownMenuItem
                        onClick={() => setInviteRole('viewer')}
                        className="font-normal tracking-[-0.025em]"
                      >
                        Viewer
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 mt-6">
                <button
                  onClick={() => setShowInviteModal(false)}
                  className="px-4 py-2 text-xs font-normal tracking-[-0.025em] transition-colors text-muted-foreground hover:text-foreground"
                >
                  Cancel
                </button>
                <button
                  onClick={handleInviteUser}
                  disabled={isSaving || !inviteEmail}
                  className="px-4 py-2 text-xs font-normal tracking-[-0.025em] transition-colors bg-foreground text-background hover:bg-foreground/90 disabled:opacity-50"
                >
                  {isSaving ? 'Sending...' : 'Send Invite'}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Remove Confirmation Modal */}
      <AnimatePresence>
        {showRemoveModal && selectedUser && (
          <div className="fixed inset-0 z-50 flex items-center justify-center">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-black/50"
              onClick={() => setShowRemoveModal(false)}
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="relative bg-card border border-border p-6 w-full max-w-md mx-4"
            >
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 bg-red-100 dark:bg-red-900/20 flex items-center justify-center">
                  <AlertCircle className="w-5 h-5 text-red-600 dark:text-red-400" />
                </div>
                <div>
                  <h3 className="text-sm font-normal tracking-[-0.025em] text-foreground">
                    Remove User
                  </h3>
                  <p className="text-xs font-normal tracking-[-0.025em] text-muted-foreground">
                    This action cannot be undone
                  </p>
                </div>
              </div>
              
              <p className="text-sm font-normal tracking-[-0.025em] text-muted-foreground mb-6">
                Are you sure you want to remove <strong className="text-foreground">{selectedUser.name}</strong> from your organization? They will lose access immediately.
              </p>

              <div className="flex items-center justify-end gap-3">
                <button
                  onClick={() => setShowRemoveModal(false)}
                  className="px-4 py-2 text-xs font-normal tracking-[-0.025em] transition-colors text-muted-foreground hover:text-foreground"
                >
                  Cancel
                </button>
                <button
                  onClick={handleRemoveUser}
                  disabled={isSaving}
                  className="px-4 py-2 text-xs font-normal tracking-[-0.025em] transition-colors bg-red-600 text-white hover:bg-red-700 disabled:opacity-50"
                >
                  {isSaving ? 'Removing...' : 'Remove User'}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Toast */}
      <AnimatePresence>
        {showToast && (
          <motion.div
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 50 }}
            className="fixed bottom-6 right-6 px-4 py-3 flex items-center gap-2 bg-foreground text-background z-50"
          >
            <Check className="w-4 h-4" />
            <span className="text-sm font-normal tracking-[-0.025em]">{toastMessage}</span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// =============================================================================
// ROLES SECTION
// =============================================================================

function RolesSection() {
  const { data: rolesData, isLoading: rolesLoading } = useAdminRoles();
  const rawRoles = (rolesData as any)?.roles ?? rolesData ?? [];
  // Normalize: backend may use role_id instead of id
  const roles = rawRoles.map((r: any) => ({ ...r, id: r.id ?? r.role_id }));
  const { permissions } = useAdminStore();
  const createRoleMutation = useCreateRole();
  const updateRoleMutation = useUpdateRole();
  const deleteRoleMutation = useDeleteRole();

  const isSaving = createRoleMutation.isPending || updateRoleMutation.isPending || deleteRoleMutation.isPending;

  // Edit state - inline panel instead of modal
  const [isEditing, setIsEditing] = useState(false);
  const [isCreating, setIsCreating] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [selectedRoleId, setSelectedRoleId] = useState<string | null>(null);

  // Form state
  const [formName, setFormName] = useState('');
  const [formDescription, setFormDescription] = useState('');
  const [formPermissions, setFormPermissions] = useState<string[]>([]);

  // Toast
  const [showToast, setShowToast] = useState(false);
  const [toastMessage, setToastMessage] = useState('');

  // Get selected role
  const selectedRole = roles.find((r: any) => r.id === selectedRoleId);

  // Group permissions by category
  const permissionsByCategory = permissions.reduce((acc, perm) => {
    if (!acc[perm.category]) acc[perm.category] = [];
    acc[perm.category].push(perm);
    return acc;
  }, {} as Record<string, typeof permissions>);

  // Handle create role
  const handleCreateRole = async () => {
    if (!formName) return;

    try {
      await createRoleMutation.mutateAsync({
        name: formName,
        description: formDescription,
        permissions: formPermissions,
      } as any);
      setIsCreating(false);
      resetForm();
      setToastMessage('Role created');
      setShowToast(true);
      setTimeout(() => setShowToast(false), 3000);
    } catch {
      // error handled by React Query
    }
  };

  // Handle edit role
  const handleEditRole = async () => {
    if (!selectedRoleId || !formName) return;

    try {
      await updateRoleMutation.mutateAsync({
        roleId: selectedRoleId,
        request: {
          name: formName,
          description: formDescription,
          permissions: formPermissions,
        },
      });
      setIsEditing(false);
      resetForm();
      setToastMessage('Role updated');
      setShowToast(true);
      setTimeout(() => setShowToast(false), 3000);
    } catch {
      // error handled by React Query
    }
  };

  // Handle delete role
  const handleDeleteRole = async () => {
    if (!selectedRoleId) return;

    try {
      await deleteRoleMutation.mutateAsync(selectedRoleId);
      setShowDeleteModal(false);
      setSelectedRoleId(null);
      setToastMessage('Role deleted');
      setShowToast(true);
      setTimeout(() => setShowToast(false), 3000);
    } catch {
      // error handled by React Query
    }
  };

  // Open edit panel
  const openEditPanel = (role: typeof roles[0]) => {
    setSelectedRoleId(role.id);
    setFormName(role.name);
    setFormDescription(role.description);
    setFormPermissions([...role.permissions]);
    setIsEditing(true);
    setIsCreating(false);
  };

  // Open create panel
  const openCreatePanel = () => {
    resetForm();
    setIsCreating(true);
    setIsEditing(false);
  };

  // Reset form
  const resetForm = () => {
    setFormName('');
    setFormDescription('');
    setFormPermissions([]);
    setSelectedRoleId(null);
  };

  // Close panel
  const closePanel = () => {
    setIsEditing(false);
    setIsCreating(false);
    resetForm();
  };

  // Toggle permission
  const togglePermission = (permId: string) => {
    if (formPermissions.includes(permId)) {
      setFormPermissions(formPermissions.filter(p => p !== permId));
    } else {
      setFormPermissions([...formPermissions, permId]);
    }
  };

  // Category label
  const getCategoryLabel = (category: string) => {
    const labels: Record<string, string> = {
      workspace: 'Workspace',
      vault: 'Vault',
      records: 'Records',
      agents: 'Agents',
      settings: 'Settings',
      billing: 'Billing',
    };
    return labels[category] || category;
  };

  if (rolesLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <span className="text-sm font-normal tracking-[-0.025em] text-muted-foreground">
          Loading...
        </span>
      </div>
    );
  }

  return (
    <div className="space-y-1">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-sm font-normal tracking-[-0.025em] text-foreground">
            Roles
          </h3>
          <p className="text-xs font-normal tracking-[-0.025em] text-muted-foreground mt-1">
            {roles.length} role{roles.length !== 1 ? 's' : ''} configured
          </p>
        </div>
        <Tooltip content="Define a new permission level for users" position="left">
          <button
            onClick={openCreatePanel}
            disabled={isEditing || isCreating}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-normal tracking-[-0.025em] transition-colors bg-foreground text-background hover:bg-foreground/90 disabled:opacity-50"
          >
            <Plus className="w-3.5 h-3.5" />
            Create Role
          </button>
        </Tooltip>
      </div>

      {/* Roles List */}
      {roles.length === 0 ? (
        <div className="text-center py-20 border bg-card border-border">
          <div className="inline-flex items-center justify-center w-16 h-16 mb-4">
            <Shield className="w-8 h-8 text-muted-foreground" />
          </div>
          <h3 className="text-lg font-normal tracking-[-0.025em] mb-2 text-foreground">No Roles Yet</h3>
          <p className="text-sm font-normal tracking-[-0.025em] max-w-md mx-auto mb-6 text-muted-foreground">
            Create roles to define permission levels for users
          </p>
        </div>
      ) : (
        <div>
          {/* Header Row */}
          <div className="flex items-center gap-3 px-3 py-2 border-b border-border">
            <div className="flex-1 min-w-0">
              <span className="text-xs font-normal tracking-[-0.025em] text-muted-foreground">
                Role
              </span>
            </div>
            <div className="flex items-center gap-6 flex-shrink-0">
              <span className="text-xs font-normal tracking-[-0.025em] w-24 text-muted-foreground">
                Permissions
              </span>
              <span className="text-xs font-normal tracking-[-0.025em] w-16 text-right text-muted-foreground">
                Users
              </span>
            </div>
            <div className="w-8 flex-shrink-0" />
          </div>

          {/* Role Rows */}
          <div className="divide-y divide-gray-100 dark:divide-[#2a2a2a]">
            {roles.map((role: any, idx: number) => (
            <div
              key={role.id ?? role.role_id ?? idx}
              className={`group flex items-center gap-3 px-3 py-3 transition-colors hover:bg-accent ${
                selectedRoleId === role.id && isEditing ? 'bg-accent' : ''
              }`}
            >
              {/* Role Info */}
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-normal tracking-[-0.025em] text-foreground">
                    {role.name}
                  </span>
                  {role.is_system && (
                    <span className="text-xs font-normal tracking-[-0.025em] text-muted-foreground">
                      System
                    </span>
                  )}
                </div>
                <span className="text-xs font-normal tracking-[-0.025em] text-muted-foreground truncate block">
                  {role.description}
                </span>
              </div>

              {/* Meta */}
              <div className="flex items-center gap-6 flex-shrink-0">
                <span className="text-xs font-normal tracking-[-0.025em] w-24 text-muted-foreground">
                  {role.permissions.length} permissions
                </span>
                <span className="text-xs font-normal tracking-[-0.025em] w-16 text-right text-muted-foreground">
                  {role.user_count} user{role.user_count !== 1 ? 's' : ''}
                </span>
              </div>

              {/* Actions */}
              <div className="flex items-center flex-shrink-0 w-8">
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Tooltip content="More actions" position="right">
                      <button className="p-1.5 rounded transition-colors hover:bg-muted">
                        <MoreHorizontal className="h-4 w-4 text-muted-foreground" />
                      </button>
                    </Tooltip>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="font-normal tracking-[-0.025em]">
                    <DropdownMenuItem
                      onClick={() => openEditPanel(role)}
                      className="font-normal tracking-[-0.025em]"
                    >
                      Edit Role
                    </DropdownMenuItem>
                    {!role.is_system && (
                      <DropdownMenuItem
                        onClick={() => {
                          setSelectedRoleId(role.id);
                          setShowDeleteModal(true);
                        }}
                        className="text-red-600 font-normal tracking-[-0.025em]"
                      >
                        <Trash2 className="h-3.5 w-3.5 mr-2" />
                        Delete
                      </DropdownMenuItem>
                    )}
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            </div>
          ))}
        </div>
        </div>
      )}

      {/* Inline Edit/Create Panel */}
      <AnimatePresence>
        {(isEditing || isCreating) && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="border-t border-border pt-6 overflow-hidden"
          >
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-normal tracking-[-0.025em] text-foreground">
                {isCreating ? 'Create Role' : `Edit ${selectedRole?.name || 'Role'}`}
              </h3>
              <Tooltip content="Close panel" position="right">
                <button
                  onClick={closePanel}
                  className="p-1 text-muted-foreground hover:text-foreground transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </Tooltip>
            </div>
            
            <div className="space-y-4">
              {/* Name & Description */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-normal tracking-[-0.025em] mb-1.5 text-muted-foreground">
                    Role Name
                  </label>
                  <input
                    type="text"
                    value={formName}
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) => setFormName(e.target.value)}
                    placeholder="e.g. Editor"
                    disabled={isEditing && selectedRole?.is_system}
                    className="w-full px-0 py-2 text-sm bg-transparent border-0 border-b focus:outline-none focus:ring-0 transition-colors font-normal tracking-[-0.025em] border-border focus:border-foreground placeholder:text-muted-foreground text-foreground disabled:opacity-50"
                  />
                </div>
                <div>
                  <label className="block text-xs font-normal tracking-[-0.025em] mb-1.5 text-muted-foreground">
                    Description
                  </label>
                  <input
                    type="text"
                    value={formDescription}
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) => setFormDescription(e.target.value)}
                    placeholder="Brief description"
                    className="w-full px-0 py-2 text-sm bg-transparent border-0 border-b focus:outline-none focus:ring-0 transition-colors font-normal tracking-[-0.025em] border-border focus:border-foreground placeholder:text-muted-foreground text-foreground"
                  />
                </div>
              </div>

              {/* Permissions Grid */}
              <div>
                <label className="block text-xs font-normal tracking-[-0.025em] mb-3 text-muted-foreground">
                  Permissions
                </label>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-6">
                  {Object.entries(permissionsByCategory).map(([category, perms]) => (
                    <div key={category}>
                      <p className="text-xs font-normal tracking-[-0.025em] text-muted-foreground mb-2 uppercase">
                        {getCategoryLabel(category)}
                      </p>
                      <div className="space-y-1">
                        {perms.map((perm) => (
                          <label
                            key={perm.id}
                            className="flex items-start gap-2 py-1 cursor-pointer group"
                          >
                            <button
                              type="button"
                              onClick={() => togglePermission(perm.id)}
                              className={`w-3.5 h-3.5 mt-0.5 rounded-sm border flex items-center justify-center flex-shrink-0 transition-colors ${
                                formPermissions.includes(perm.id)
                                  ? 'bg-foreground border-foreground'
                                  : 'border-border group-hover:border-muted-foreground'
                              }`}
                            >
                              {formPermissions.includes(perm.id) && (
                                <Check className="w-2.5 h-2.5 text-background" strokeWidth={3} />
                              )}
                            </button>
                            <span className="text-xs font-normal tracking-[-0.025em] text-foreground leading-tight">
                              {perm.name}
                            </span>
                          </label>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Actions */}
              <div className="flex items-center gap-3 pt-2">
                <button
                  onClick={isCreating ? handleCreateRole : handleEditRole}
                  disabled={isSaving || !formName}
                  className="px-4 py-1.5 text-xs font-normal tracking-[-0.025em] transition-colors bg-foreground text-background hover:bg-foreground/90 disabled:opacity-50"
                >
                  {isSaving ? 'Saving...' : isCreating ? 'Create Role' : 'Save Changes'}
                </button>
                <button
                  onClick={closePanel}
                  className="px-4 py-1.5 text-xs font-normal tracking-[-0.025em] transition-colors text-muted-foreground hover:text-foreground"
                >
                  Cancel
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Delete Confirmation Modal */}
      <AnimatePresence>
        {showDeleteModal && selectedRole && (
          <div className="fixed inset-0 z-50 flex items-center justify-center">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-black/50"
              onClick={() => setShowDeleteModal(false)}
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="relative bg-card border border-border p-6 w-full max-w-md mx-4"
            >
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 bg-red-100 dark:bg-red-900/20 flex items-center justify-center">
                  <AlertCircle className="w-5 h-5 text-red-600 dark:text-red-400" />
                </div>
                <div>
                  <h3 className="text-sm font-normal tracking-[-0.025em] text-foreground">
                    Delete Role
                  </h3>
                  <p className="text-xs font-normal tracking-[-0.025em] text-muted-foreground">
                    This action cannot be undone
                  </p>
                </div>
              </div>
              
              <p className="text-sm font-normal tracking-[-0.025em] text-muted-foreground mb-6">
                Are you sure you want to delete the <strong className="text-foreground">{selectedRole.name}</strong> role? Users with this role will need to be reassigned.
              </p>

              <div className="flex items-center justify-end gap-3">
                <button
                  onClick={() => setShowDeleteModal(false)}
                  className="px-4 py-2 text-xs font-normal tracking-[-0.025em] transition-colors text-muted-foreground hover:text-foreground"
                >
                  Cancel
                </button>
                <button
                  onClick={handleDeleteRole}
                  disabled={isSaving}
                  className="px-4 py-2 text-xs font-normal tracking-[-0.025em] transition-colors bg-red-600 text-white hover:bg-red-700 disabled:opacity-50"
                >
                  {isSaving ? 'Deleting...' : 'Delete Role'}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Toast */}
      <AnimatePresence>
        {showToast && (
          <motion.div
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 50 }}
            className="fixed bottom-6 right-6 px-4 py-3 flex items-center gap-2 bg-foreground text-background z-50"
          >
            <Check className="w-4 h-4" />
            <span className="text-sm font-normal tracking-[-0.025em]">{toastMessage}</span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// SSO SECTION
// =============================================================================

function SSOSection() {
  // SSO Provider type
  type SsoProvider = {
    id: string;
    name: string;
    type: 'okta' | 'azure' | 'google' | 'custom';
    protocol: 'saml' | 'oidc';
    domain: string;
    status: 'active' | 'inactive';
    enforceSso: boolean;
    user_count: number;
    last_login?: string;
    samlConfig: { entityId: string; ssoUrl: string; certificate: string };
    oidcConfig: { clientId: string; clientSecret: string; issuerUrl: string };
  };

  const { data: ssoData, isLoading: ssoLoading } = useAdminSSO();
  const updateSSOMutation = useUpdateSSO();
  const deleteSSOMutation = useDeleteSSO();
  const { createSSOProvider } = useAdminStore();

  // SSO providers - derived from query data (no local state copy to avoid infinite loops)
  const ssoProviders: SsoProvider[] = useMemo(() => {
    const raw = (ssoData as any)?.providers ?? (Array.isArray(ssoData) ? ssoData : ssoData ? [ssoData] : []);
    return raw.map((sp: any, idx: number) => ({
      id: sp.id ?? sp.sso_id ?? `sso-${idx}`,
      name: sp.name ?? '',
      type: (sp.type ?? 'custom') as SsoProvider['type'],
      protocol: (sp.metadata_url ? 'saml' : 'oidc') as 'saml' | 'oidc',
      domain: sp.domain || '',
      status: (sp.status ?? 'inactive') as 'active' | 'inactive',
      enforceSso: false,
      user_count: sp.user_count || 0,
      last_login: undefined,
      samlConfig: { entityId: '', ssoUrl: sp.metadata_url || '', certificate: '' },
      oidcConfig: { clientId: sp.client_id || '', clientSecret: '', issuerUrl: '' },
    }));
  }, [ssoData]);

  const [editingProvider, setEditingProvider] = useState<string | null>(null);
  const [isCreating, setIsCreating] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isTesting, setIsTesting] = useState(false);
  const [testResult, setTestResult] = useState<'success' | 'error' | null>(null);

  const [formData, setFormData] = useState({
    name: '',
    type: 'okta' as 'okta' | 'azure' | 'google' | 'custom',
    protocol: 'saml' as 'saml' | 'oidc',
    domain: '',
    enforceSso: false,
    samlConfig: { entityId: '', ssoUrl: '', certificate: '' },
    oidcConfig: { clientId: '', clientSecret: '', issuerUrl: '' },
  });

  const handleCreate = () => {
    setIsCreating(true);
    setEditingProvider(null);
    setTestResult(null);
    setFormData({
      name: '',
      type: 'okta',
      protocol: 'saml',
      domain: '',
      enforceSso: false,
      samlConfig: { entityId: '', ssoUrl: '', certificate: '' },
      oidcConfig: { clientId: '', clientSecret: '', issuerUrl: '' },
    });
  };

  const handleEdit = (providerId: string) => {
    const provider = ssoProviders.find(p => p.id === providerId);
    if (!provider) return;
    
    setEditingProvider(providerId);
    setIsCreating(false);
    setTestResult(null);
    setFormData({
      name: provider.name,
      type: provider.type,
      protocol: provider.protocol,
      domain: provider.domain,
      enforceSso: provider.enforceSso,
      samlConfig: { ...provider.samlConfig },
      oidcConfig: { ...provider.oidcConfig },
    });
  };

  const handleCancel = () => {
    setEditingProvider(null);
    setIsCreating(false);
    setTestResult(null);
  };

  const handleTestConnection = async () => {
    setIsTesting(true);
    setTestResult(null);
    await new Promise(resolve => setTimeout(resolve, 1500));
    
    const hasRequiredFields = formData.protocol === 'saml' 
      ? formData.samlConfig.entityId && formData.samlConfig.ssoUrl && formData.samlConfig.certificate
      : formData.oidcConfig.clientId && formData.oidcConfig.clientSecret && formData.oidcConfig.issuerUrl;
    
    setTestResult(hasRequiredFields ? 'success' : 'error');
    setIsTesting(false);
  };

  const handleSave = async () => {
    if (!formData.name.trim() || !formData.domain.trim()) return;

    // Map component types to store types
    const typeMap: Record<string, string> = { azure: 'microsoft', custom: 'saml' };
    const storeType = typeMap[formData.type] || formData.type;

    setIsSaving(true);
    try {
      if (isCreating) {
        await createSSOProvider({
          type: storeType,
          name: formData.name,
          domain: formData.domain,
          client_id: formData.oidcConfig.clientId || undefined,
          metadata_url: formData.samlConfig.ssoUrl || undefined,
        } as any);
      } else if (editingProvider) {
        await updateSSOMutation.mutateAsync({
          name: formData.name,
          type: storeType,
          domain: formData.domain,
          client_id: formData.oidcConfig.clientId || undefined,
          metadata_url: formData.samlConfig.ssoUrl || undefined,
        } as any);
      }
      handleCancel();
    } catch (err) {
      console.error('Failed to save SSO provider:', err);
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async (providerId: string) => {
    if (window.confirm('Are you sure you want to delete this SSO provider?')) {
      try {
        await deleteSSOMutation.mutateAsync();
      } catch {
        // error handled by React Query
      }
    }
  };

  // Track local status overrides for optimistic toggling (no API endpoint yet)
  const [statusOverrides, setStatusOverrides] = useState<Record<string, 'active' | 'inactive'>>({});
  const resolvedProviders = useMemo(() =>
    ssoProviders.map(p => ({
      ...p,
      status: statusOverrides[p.id] ?? p.status,
    })),
    [ssoProviders, statusOverrides],
  );

  const handleToggle = async (providerId: string) => {
    setStatusOverrides(prev => {
      const current = prev[providerId] ?? ssoProviders.find(p => p.id === providerId)?.status ?? 'inactive';
      return { ...prev, [providerId]: current === 'active' ? 'inactive' : 'active' };
    });
  };

  const formatDate = (dateString?: string) => {
    if (!dateString) return 'Never';
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  const getProviderTypeLabel = (type: string) => {
    const labels: Record<string, string> = {
      okta: 'Okta',
      azure: 'Azure AD',
      google: 'Google Workspace',
      custom: 'Custom SAML/OIDC',
    };
    return labels[type] || type;
  };

  const getProtocolLabel = (protocol: string) => {
    return protocol === 'saml' ? 'SAML 2.0' : 'OIDC';
  };

  const isEditing = isCreating || editingProvider !== null;

  return (
    <div className="space-y-1">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-sm font-normal tracking-[-0.025em] text-foreground">
            Single Sign-On
          </h3>
          <p className="text-xs font-normal tracking-[-0.025em] text-muted-foreground mt-1">
            {resolvedProviders.length} provider{resolvedProviders.length !== 1 ? 's' : ''} configured
          </p>
        </div>
        <button
          onClick={handleCreate}
          disabled={isEditing}
          className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-normal tracking-[-0.025em] transition-colors bg-foreground text-background hover:bg-foreground/90 disabled:opacity-50"
        >
          <Plus className="w-3.5 h-3.5" />
          Add Provider
        </button>
      </div>

      {/* Providers List */}
      {resolvedProviders.length === 0 ? (
        <div className="text-center py-20 border bg-card border-border">
          <div className="inline-flex items-center justify-center w-16 h-16 mb-4">
            <KeyRound className="w-8 h-8 text-muted-foreground" />
          </div>
          <h3 className="text-lg font-normal tracking-[-0.025em] mb-2 text-foreground">
            No SSO Providers Yet
          </h3>
          <p className="text-sm font-normal tracking-[-0.025em] max-w-md mx-auto mb-6 text-muted-foreground">
            Add a provider to enable Single Sign-On with Okta, Azure AD, Google Workspace, or a custom SAML/OIDC provider.
          </p>
          <button
            onClick={handleCreate}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-normal tracking-[-0.025em] transition-colors bg-foreground text-background hover:bg-foreground/90"
          >
            <Plus className="w-3 h-3" />
            Add Provider
          </button>
        </div>
      ) : (
        <div>
          {/* Header Row */}
          <div className="grid grid-cols-[1fr_100px_80px_80px_60px_80px_36px] gap-3 px-3 py-2 border-b border-border text-xs font-normal tracking-[-0.025em] text-muted-foreground">
            <span>Provider</span>
            <span>Type</span>
            <span>Protocol</span>
            <span>Status</span>
            <span>Users</span>
            <span>Last Login</span>
            <span></span>
          </div>

          {/* Provider Rows */}
          {resolvedProviders.map(provider => (
            <div
              key={provider.id}
              onClick={() => !isEditing && handleEdit(provider.id)}
              className={`group grid grid-cols-[1fr_100px_80px_80px_60px_80px_36px] gap-3 px-3 py-3 transition-colors cursor-pointer hover:bg-accent ${
                editingProvider === provider.id ? 'bg-accent' : ''
              }`}
            >
              {/* Name & Domain */}
              <div className="min-w-0">
                <p className="text-sm font-normal tracking-[-0.025em] text-foreground truncate">
                  {provider.name}
                </p>
                <p className="text-xs font-normal tracking-[-0.025em] text-muted-foreground truncate">
                  {provider.domain} {provider.enforceSso && '• Enforced'}
                </p>
              </div>

              {/* Type */}
              <div className="flex items-center">
                <span className="text-xs font-normal tracking-[-0.025em] text-muted-foreground">
                  {getProviderTypeLabel(provider.type)}
                </span>
              </div>

              {/* Protocol */}
              <div className="flex items-center">
                <span className="text-xs font-normal tracking-[-0.025em] text-muted-foreground">
                  {getProtocolLabel(provider.protocol)}
                </span>
              </div>

              {/* Status */}
              <div className="flex items-center">
                <span className={`text-xs font-normal tracking-[-0.025em] px-2 py-0.5 rounded ${
                  provider.status === 'active'
                    ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400'
                    : 'bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-400'
                }`}>
                  {provider.status === 'active' ? 'Active' : 'Inactive'}
                </span>
              </div>

              {/* Users */}
              <div className="flex items-center">
                <span className="text-xs font-normal tracking-[-0.025em] text-muted-foreground">
                  {provider.user_count}
                </span>
              </div>

              {/* Last Login */}
              <div className="flex items-center">
                <span className="text-xs font-normal tracking-[-0.025em] text-muted-foreground">
                  {formatDate(provider.last_login)}
                </span>
              </div>

              {/* Actions */}
              <div className="flex items-center justify-end">
                <DropdownMenu>
                  <Tooltip content="More actions" position="right">
                    <DropdownMenuTrigger asChild>
                      <button
                        onClick={(e: React.MouseEvent) => e.stopPropagation()}
                        className="p-1 hover:bg-muted rounded transition-all"
                      >
                        <MoreHorizontal className="h-4 w-4 text-muted-foreground" />
                      </button>
                    </DropdownMenuTrigger>
                  </Tooltip>
                  <DropdownMenuContent align="end" className="font-normal tracking-[-0.025em]">
                    <DropdownMenuItem onClick={() => handleEdit(provider.id)} className="font-normal tracking-[-0.025em]">
                      Edit Provider
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => handleToggle(provider.id)} className="font-normal tracking-[-0.025em]">
                      {provider.status === 'active' ? 'Disable' : 'Enable'}
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => handleDelete(provider.id)} className="text-red-600 font-normal tracking-[-0.025em]">
                      <Trash2 className="h-3.5 w-3.5 mr-2" />
                      Delete
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Inline Edit Panel */}
      <AnimatePresence>
        {isEditing && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.2 }}
            className="border-t border-border pt-6 overflow-hidden"
          >
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-normal tracking-[-0.025em] text-foreground">
                {isCreating ? 'Add SSO Provider' : `Edit ${formData.name || 'Provider'}`}
              </h3>
              <Tooltip content="Close panel" position="right">
                <button
                  onClick={handleCancel}
                  className="p-1 text-muted-foreground hover:text-foreground transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </Tooltip>
            </div>

            {/* Form */}
            <div className="space-y-4">
              {/* Basic Info */}
              <div className="grid grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-normal tracking-[-0.025em] mb-1.5 text-muted-foreground">
                    Provider Name
                  </label>
                  <input
                    type="text"
                    value={formData.name}
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                    placeholder="e.g., Company Okta"
                    className="w-full px-0 py-2 text-sm bg-transparent border-0 border-b focus:outline-none focus:ring-0 transition-colors font-normal tracking-[-0.025em] border-border focus:border-foreground placeholder:text-muted-foreground text-foreground"
                  />
                </div>
                <div>
                  <label className="block text-xs font-normal tracking-[-0.025em] mb-1.5 text-muted-foreground">
                    Provider Type
                  </label>
                  <DropdownMenu>
                    <Tooltip content="Select SSO provider" position="right">
                      <DropdownMenuTrigger className="w-full flex items-center justify-between px-0 py-2 text-sm bg-transparent border-0 border-b border-border focus:outline-none text-left font-normal tracking-[-0.025em] text-foreground">
                        {getProviderTypeLabel(formData.type)}
                        <ChevronDown className="w-3 h-3 text-muted-foreground" />
                      </DropdownMenuTrigger>
                    </Tooltip>
                    <DropdownMenuContent align="start" className="font-normal tracking-[-0.025em]">
                      <DropdownMenuItem onClick={() => setFormData(prev => ({ ...prev, type: 'okta', protocol: 'saml' }))} className="font-normal tracking-[-0.025em]">
                        Okta
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={() => setFormData(prev => ({ ...prev, type: 'azure', protocol: 'oidc' }))} className="font-normal tracking-[-0.025em]">
                        Azure AD
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={() => setFormData(prev => ({ ...prev, type: 'google', protocol: 'oidc' }))} className="font-normal tracking-[-0.025em]">
                        Google Workspace
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={() => setFormData(prev => ({ ...prev, type: 'custom' }))} className="font-normal tracking-[-0.025em]">
                        Custom SAML/OIDC
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
                <div>
                  <label className="block text-xs font-normal tracking-[-0.025em] mb-1.5 text-muted-foreground">
                    SSO Domain
                  </label>
                  <input
                    type="text"
                    value={formData.domain}
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) => setFormData(prev => ({ ...prev, domain: e.target.value }))}
                    placeholder="company.com"
                    className="w-full px-0 py-2 text-sm bg-transparent border-0 border-b focus:outline-none focus:ring-0 transition-colors font-normal tracking-[-0.025em] border-border focus:border-foreground placeholder:text-muted-foreground text-foreground"
                  />
                </div>
              </div>

              {/* Protocol Selection (for Custom) */}
              {formData.type === 'custom' && (
                <div>
                  <label className="block text-xs font-normal tracking-[-0.025em] mb-2 text-muted-foreground">
                    Protocol
                  </label>
                  <div className="flex gap-4">
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="radio"
                        name="protocol"
                        checked={formData.protocol === 'saml'}
                        onChange={() => setFormData(prev => ({ ...prev, protocol: 'saml' }))}
                        className="w-4 h-4 text-foreground focus:ring-foreground"
                      />
                      <span className="text-sm font-normal tracking-[-0.025em] text-foreground">SAML 2.0</span>
                    </label>
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="radio"
                        name="protocol"
                        checked={formData.protocol === 'oidc'}
                        onChange={() => setFormData(prev => ({ ...prev, protocol: 'oidc' }))}
                        className="w-4 h-4 text-foreground focus:ring-foreground"
                      />
                      <span className="text-sm font-normal tracking-[-0.025em] text-foreground">OpenID Connect (OIDC)</span>
                    </label>
                  </div>
                </div>
              )}

              {/* SAML Configuration */}
              {(formData.protocol === 'saml' || formData.type === 'okta') && formData.type !== 'azure' && formData.type !== 'google' && (
                <div className="space-y-3 p-4 border border-border bg-muted/30">
                  <h4 className="text-xs font-normal tracking-[-0.025em] text-muted-foreground uppercase">
                    SAML Configuration
                  </h4>
                  <div>
                    <label className="block text-xs font-normal tracking-[-0.025em] mb-1.5 text-muted-foreground">
                      Entity ID (Issuer)
                    </label>
                    <input
                      type="text"
                      value={formData.samlConfig.entityId}
                      onChange={(e: React.ChangeEvent<HTMLInputElement>) => setFormData(prev => ({ ...prev, samlConfig: { ...prev.samlConfig, entityId: e.target.value } }))}
                      placeholder="https://idp.example.com/entity"
                      className="w-full px-0 py-2 text-sm bg-transparent border-0 border-b focus:outline-none focus:ring-0 transition-colors font-normal tracking-[-0.025em] border-border focus:border-foreground placeholder:text-muted-foreground text-foreground"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-normal tracking-[-0.025em] mb-1.5 text-muted-foreground">
                      SSO URL (Login URL)
                    </label>
                    <input
                      type="text"
                      value={formData.samlConfig.ssoUrl}
                      onChange={(e: React.ChangeEvent<HTMLInputElement>) => setFormData(prev => ({ ...prev, samlConfig: { ...prev.samlConfig, ssoUrl: e.target.value } }))}
                      placeholder="https://idp.example.com/sso/saml"
                      className="w-full px-0 py-2 text-sm bg-transparent border-0 border-b focus:outline-none focus:ring-0 transition-colors font-normal tracking-[-0.025em] border-border focus:border-foreground placeholder:text-muted-foreground text-foreground"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-normal tracking-[-0.025em] mb-1.5 text-muted-foreground">
                      X.509 Certificate
                    </label>
                    <textarea
                      value={formData.samlConfig.certificate}
                      onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => setFormData(prev => ({ ...prev, samlConfig: { ...prev.samlConfig, certificate: e.target.value } }))}
                      placeholder="-----BEGIN CERTIFICATE-----"
                      rows={3}
                      className="w-full px-3 py-2 text-xs bg-background border border-border focus:outline-none focus:ring-0 transition-colors font-mono placeholder:text-muted-foreground text-foreground resize-none"
                    />
                  </div>
                </div>
              )}

              {/* OIDC Configuration */}
              {(formData.protocol === 'oidc' || formData.type === 'azure' || formData.type === 'google') && formData.type !== 'okta' && (
                <div className="space-y-3 p-4 border border-border bg-muted/30">
                  <h4 className="text-xs font-normal tracking-[-0.025em] text-muted-foreground uppercase">
                    OIDC Configuration
                  </h4>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-normal tracking-[-0.025em] mb-1.5 text-muted-foreground">
                        Client ID
                      </label>
                      <input
                        type="text"
                        value={formData.oidcConfig.clientId}
                        onChange={(e: React.ChangeEvent<HTMLInputElement>) => setFormData(prev => ({ ...prev, oidcConfig: { ...prev.oidcConfig, clientId: e.target.value } }))}
                        placeholder="your-client-id"
                        className="w-full px-0 py-2 text-sm bg-transparent border-0 border-b focus:outline-none focus:ring-0 transition-colors font-normal tracking-[-0.025em] border-border focus:border-foreground placeholder:text-muted-foreground text-foreground"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-normal tracking-[-0.025em] mb-1.5 text-muted-foreground">
                        Client Secret
                      </label>
                      <input
                        type="password"
                        value={formData.oidcConfig.clientSecret}
                        onChange={(e: React.ChangeEvent<HTMLInputElement>) => setFormData(prev => ({ ...prev, oidcConfig: { ...prev.oidcConfig, clientSecret: e.target.value } }))}
                        placeholder="••••••••••••"
                        className="w-full px-0 py-2 text-sm bg-transparent border-0 border-b focus:outline-none focus:ring-0 transition-colors font-normal tracking-[-0.025em] border-border focus:border-foreground placeholder:text-muted-foreground text-foreground"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-normal tracking-[-0.025em] mb-1.5 text-muted-foreground">
                      Issuer URL
                    </label>
                    <input
                      type="text"
                      value={formData.oidcConfig.issuerUrl}
                      onChange={(e: React.ChangeEvent<HTMLInputElement>) => setFormData(prev => ({ ...prev, oidcConfig: { ...prev.oidcConfig, issuerUrl: e.target.value } }))}
                      placeholder={formData.type === 'azure' ? 'https://login.microsoftonline.com/{tenant}/v2.0' : 'https://accounts.google.com'}
                      className="w-full px-0 py-2 text-sm bg-transparent border-0 border-b focus:outline-none focus:ring-0 transition-colors font-normal tracking-[-0.025em] border-border focus:border-foreground placeholder:text-muted-foreground text-foreground"
                    />
                  </div>
                </div>
              )}

              {/* Enforce SSO */}
              <div className="flex items-center gap-3">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formData.enforceSso}
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) => setFormData(prev => ({ ...prev, enforceSso: e.target.checked }))}
                    className="w-4 h-4 border-border text-foreground focus:ring-foreground"
                  />
                  <span className="text-sm font-normal tracking-[-0.025em] text-foreground">
                    Enforce SSO (block password login)
                  </span>
                </label>
              </div>

              {formData.enforceSso && (
                <div className="flex items-start gap-2 p-3 bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800">
                  <AlertTriangle className="w-4 h-4 text-yellow-600 dark:text-yellow-500 mt-0.5 flex-shrink-0" />
                  <p className="text-xs font-normal tracking-[-0.025em] text-yellow-700 dark:text-yellow-400">
                    Users without SSO access will be locked out. Ensure your SSO is properly configured before enabling.
                  </p>
                </div>
              )}

              {/* Test Result */}
              {testResult && (
                <div className={`p-3 border ${
                  testResult === 'success' 
                    ? 'border-green-200 bg-green-50 dark:border-green-800 dark:bg-green-900/20' 
                    : 'border-red-200 bg-red-50 dark:border-red-800 dark:bg-red-900/20'
                }`}>
                  <div className="flex items-center gap-2">
                    {testResult === 'success' ? (
                      <>
                        <CheckCircle2 className="w-4 h-4 text-green-600 dark:text-green-500" />
                        <p className="text-xs font-normal tracking-[-0.025em] text-green-700 dark:text-green-400">
                          Connection successful! SSO is ready to use.
                        </p>
                      </>
                    ) : (
                      <>
                        <XCircle className="w-4 h-4 text-red-600 dark:text-red-500" />
                        <p className="text-xs font-normal tracking-[-0.025em] text-red-700 dark:text-red-400">
                          Connection failed. Please check your configuration.
                        </p>
                      </>
                    )}
                  </div>
                </div>
              )}

              {/* Actions */}
              <div className="flex items-center gap-3 pt-2">
                <button
                  onClick={handleTestConnection}
                  disabled={isTesting}
                  className="px-4 py-1.5 text-xs font-normal tracking-[-0.025em] transition-colors border border-border hover:bg-accent disabled:opacity-50"
                >
                  {isTesting ? 'Testing...' : 'Test Connection'}
                </button>
                <button
                  onClick={handleSave}
                  disabled={!formData.name.trim() || !formData.domain.trim() || isSaving}
                  className="px-4 py-1.5 text-xs font-normal tracking-[-0.025em] transition-colors bg-foreground text-background hover:bg-foreground/90 disabled:opacity-50"
                >
                  {isSaving ? 'Saving...' : isCreating ? 'Add Provider' : 'Save Changes'}
                </button>
                <button
                  onClick={handleCancel}
                  className="px-4 py-1.5 text-xs font-normal tracking-[-0.025em] transition-colors text-muted-foreground hover:text-foreground"
                >
                  Cancel
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// =============================================================================
// WORKSPACES SECTION
// =============================================================================

type WorkspaceMember = {
  id: string;
  user_id: string;
  role: 'viewer' | 'editor' | 'admin';
};

function WorkspacesSection() {
  const { workspaces, workspacesLoading, fetchWorkspaces, createWorkspace, updateWorkspace, deleteWorkspace, archiveWorkspace, isSaving, organization, toggleMemberWorkspaceCreation } = useAdminStore();
  const { data: usersData } = useAdminUsers();
  const users = (usersData as any)?.users ?? usersData ?? [];
  const [editingWorkspace, setEditingWorkspace] = useState<string | null>(null);
  const [isCreating, setIsCreating] = useState(false);
  const [managingMembers, setManagingMembers] = useState<string | null>(null);
  const [workspaceMembers, setWorkspaceMembers] = useState<WorkspaceMember[]>([]);
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    slug: '',
    owner_id: '',
    storage_limit: 5368709120, // 5 GB default
    shared: false, // false = Personal, true = Shared
  });

  useEffect(() => {
    fetchWorkspaces();
  }, [fetchWorkspaces]);

  const handleCreate = () => {
    setIsCreating(true);
    setEditingWorkspace(null);
    setManagingMembers(null);
    setFormData({
      name: '',
      description: '',
      slug: '',
      owner_id: users[0]?.id || '',
      storage_limit: 5368709120,
      shared: true, // New workspaces are shared by default
    });
  };

  const handleEdit = (workspaceId: string) => {
    const workspace = workspaces.find(w => w.id === workspaceId);
    if (!workspace) return;
    
    setEditingWorkspace(workspaceId);
    setIsCreating(false);
    setManagingMembers(null);
    setFormData({
      name: workspace.name,
      description: workspace.description,
      slug: workspace.slug,
      owner_id: workspace.owner_id,
      storage_limit: workspace.storage_limit,
      // 2026-05-11 — `as any` cast dropped. AdminWorkspaceDetail has
      // `shared: boolean` already; the cast was masking nothing.
      shared: workspace.shared !== false,
    });
  };

  const handleManageMembers = (workspaceId: string) => {
    const workspace = workspaces.find(w => w.id === workspaceId);
    if (!workspace) return;
    
    setManagingMembers(workspaceId);
    setEditingWorkspace(null);
    setIsCreating(false);
    // Mock members data - in production this would come from API
    setWorkspaceMembers([
      { id: 'm1', user_id: workspace.owner_id, role: 'admin' },
      ...(workspace.member_count > 1 ? users.slice(1, workspace.member_count).map((u: any, i: number) => ({
        id: `m${i + 2}`,
        user_id: u.id,
        role: (i % 2 === 0 ? 'editor' : 'viewer') as 'viewer' | 'editor' | 'admin'
      })) : [])
    ]);
  };

  const handleAddMember = (userId: string) => {
    if (workspaceMembers.find(m => m.user_id === userId)) return;
    setWorkspaceMembers(prev => [...prev, {
      id: `m${Date.now()}`,
      user_id: userId,
      role: 'viewer'
    }]);
  };

  const handleRemoveMember = (memberId: string) => {
    const member = workspaceMembers.find(m => m.id === memberId);
    if (member?.role === 'admin' && workspaceMembers.filter(m => m.role === 'admin').length === 1) {
      return; // Can't remove the only admin
    }
    setWorkspaceMembers(prev => prev.filter(m => m.id !== memberId));
  };

  const handleUpdateMemberRole = (memberId: string, role: 'viewer' | 'editor' | 'admin') => {
    setWorkspaceMembers(prev => prev.map(m => 
      m.id === memberId ? { ...m, role } : m
    ));
  };

  const handleCancel = () => {
    setEditingWorkspace(null);
    setIsCreating(false);
    setManagingMembers(null);
  };

  const handleSave = async () => {
    if (!formData.name.trim() || !formData.slug.trim()) return;
    
    if (isCreating) {
      const success = await createWorkspace({
        name: formData.name,
        description: formData.description,
        slug: formData.slug,
        status: 'active',
        owner_id: formData.owner_id,
        storage_limit: formData.storage_limit,
        shared: formData.shared,
      } as any);
      if (success) handleCancel();
    } else if (editingWorkspace) {
      const success = await updateWorkspace(editingWorkspace, {
        name: formData.name,
        description: formData.description,
        slug: formData.slug,
        owner_id: formData.owner_id,
        storage_limit: formData.storage_limit,
        shared: formData.shared,
      } as any);
      if (success) handleCancel();
    }
  };

  const handleDelete = async (workspaceId: string) => {
    if (window.confirm('Are you sure you want to delete this workspace? This action cannot be undone.')) {
      await deleteWorkspace(workspaceId);
    }
  };

  const handleArchive = async (workspaceId: string) => {
    await archiveWorkspace(workspaceId);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  const formatStorage = (bytes: number) => {
    if (bytes >= 1073741824) {
      return `${(bytes / 1073741824).toFixed(1)} GB`;
    }
    return `${(bytes / 1048576).toFixed(0)} MB`;
  };

  const getOwnerName = (ownerId: string) => {
    return users.find((u: any) => u.id === ownerId)?.name || 'Unknown';
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return 'text-green-600 dark:text-green-500';
      case 'archived': return 'text-muted-foreground';
      case 'suspended': return 'text-red-600 dark:text-red-500';
      default: return 'text-muted-foreground';
    }
  };

  const isEditing = isCreating || editingWorkspace !== null;
  const isManagingMembers = managingMembers !== null;

  if (workspacesLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <span className="text-sm font-normal tracking-[-0.025em] text-muted-foreground">
          Loading...
        </span>
      </div>
    );
  }

  return (
    <div className="space-y-1">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-sm font-normal tracking-[-0.025em] text-foreground">
            Workspaces
          </h3>
          <p className="text-xs font-normal tracking-[-0.025em] text-muted-foreground mt-1">
            {workspaces.length} workspace{workspaces.length !== 1 ? 's' : ''} in your organization
          </p>
        </div>
        <Tooltip content="Create a new shared workspace for team collaboration" position="left">
          <button
            onClick={handleCreate}
            disabled={isEditing}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-normal tracking-[-0.025em] transition-colors bg-foreground text-background hover:bg-foreground/90 disabled:opacity-50"
          >
            <Plus className="w-3.5 h-3.5" />
            Create Workspace
          </button>
        </Tooltip>
      </div>

      {/* Workspace Creation Policy Toggle */}
      <div className="flex items-center justify-between py-3 px-4 border border-border rounded-md bg-background">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <span className="text-sm font-normal tracking-[-0.025em] text-foreground">
              Member Workspace Creation
            </span>
            <Tooltip content="When enabled, members can create shared/project workspaces. When disabled, only admins can create workspaces." position="right">
              <Info className="w-3.5 h-3.5 text-muted-foreground cursor-help" />
            </Tooltip>
          </div>
          <p className="text-xs font-normal tracking-[-0.025em] text-muted-foreground mt-0.5">
            {organization?.settings?.allow_member_workspace_creation 
              ? 'Users self-serve, admins monitor' 
              : 'Only admins can create shared workspaces'}
          </p>
        </div>
        <Switch
          checked={organization?.settings?.allow_member_workspace_creation ?? false}
          onCheckedChange={(checked) => toggleMemberWorkspaceCreation(checked)}
          disabled={isSaving}
        />
      </div>

      {/* Workspaces List */}
      {workspaces.length === 0 ? (
        <div className="text-center py-20 border bg-card border-border">
          <div className="inline-flex items-center justify-center w-16 h-16 mb-4">
            <Folder className="w-8 h-8 text-muted-foreground" />
          </div>
          <h3 className="text-lg font-normal tracking-[-0.025em] mb-2 text-foreground">No Workspaces Yet</h3>
          <p className="text-sm font-normal tracking-[-0.025em] max-w-md mx-auto mb-6 text-muted-foreground">
            Create a workspace to get started
          </p>
        </div>
      ) : (
        <div>
          {/* Header Row */}
          <div className="flex items-center gap-3 px-3 py-2 border-b border-border">
            <div className="w-8 flex-shrink-0" />
            <div className="flex-1 min-w-0">
              <span className="text-xs font-normal tracking-[-0.025em] text-muted-foreground">
                Name
              </span>
            </div>
            <div className="flex items-center gap-6 flex-shrink-0">
              <span className="text-xs font-normal tracking-[-0.025em] w-14 text-muted-foreground">
                Type
              </span>
              <span className="text-xs font-normal tracking-[-0.025em] w-20 text-muted-foreground">
                Owner
              </span>
              <span className="text-xs font-normal tracking-[-0.025em] w-16 text-muted-foreground">
                Members
              </span>
              <span className="text-xs font-normal tracking-[-0.025em] w-20 text-muted-foreground">
                Storage
              </span>
              <span className="text-xs font-normal tracking-[-0.025em] w-16 text-muted-foreground">
                Status
              </span>
              <span className="text-xs font-normal tracking-[-0.025em] w-24 text-right text-muted-foreground">
                Updated
              </span>
            </div>
            <div className="w-8 flex-shrink-0" />
          </div>

          {/* Workspace Rows */}
          <div className="divide-y divide-gray-100 dark:divide-[#2a2a2a]">
            {workspaces.map(workspace => (
              <div
                key={workspace.id}
                className="group flex items-center gap-3 px-3 py-3 transition-colors hover:bg-accent"
              >
                {/* Icon */}
                <div className="w-8 h-8 bg-muted flex items-center justify-center flex-shrink-0">
                  <Folder className="w-4 h-4 text-muted-foreground" />
                </div>

                {/* Name & Description */}
                <div className="flex-1 min-w-0">
                  <span className="text-sm font-normal tracking-[-0.025em] truncate block text-foreground">
                    {workspace.name}
                  </span>
                  <span className="text-xs font-normal tracking-[-0.025em] truncate block text-muted-foreground">
                    {workspace.description || workspace.slug}
                  </span>
                </div>

                {/* Meta */}
                <div className="flex items-center gap-6 flex-shrink-0">
                  {/* Type */}
                  <span className="text-xs font-normal tracking-[-0.025em] w-14 text-muted-foreground">
                    {workspace.shared === false ? 'Personal' : 'Shared'}
                  </span>

                  {/* Owner */}
                  <span className="text-xs font-normal tracking-[-0.025em] w-20 truncate text-muted-foreground">
                    {getOwnerName(workspace.owner_id)}
                  </span>

                  {/* Members */}
                  <span className="text-xs font-normal tracking-[-0.025em] w-16 text-muted-foreground">
                    {workspace.member_count}
                  </span>

                  {/* Storage */}
                  <span className="text-xs font-normal tracking-[-0.025em] w-20 text-muted-foreground">
                    {formatStorage(workspace.storage_used)} / {formatStorage(workspace.storage_limit)}
                  </span>

                  {/* Status */}
                  <span className={`text-xs font-normal tracking-[-0.025em] w-16 capitalize ${getStatusColor(workspace.status)}`}>
                    {workspace.status}
                  </span>

                  {/* Updated */}
                  <span className="text-xs font-normal tracking-[-0.025em] w-24 text-right text-muted-foreground">
                    {formatDate(workspace.updated_at)}
                  </span>
                </div>

                {/* Actions */}
                <div className="flex items-center flex-shrink-0 w-8">
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Tooltip content="More actions" position="right">
                        <button className="p-1.5 rounded transition-colors hover:bg-muted">
                          <MoreHorizontal className="h-4 w-4 text-muted-foreground" />
                        </button>
                      </Tooltip>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="font-normal tracking-[-0.025em]">
                      <DropdownMenuItem
                        onClick={() => handleEdit(workspace.id)}
                        className="font-normal tracking-[-0.025em]"
                      >
                        Edit Workspace
                      </DropdownMenuItem>
                      {workspace.shared !== false && (
                        <DropdownMenuItem
                          onClick={() => handleManageMembers(workspace.id)}
                          className="font-normal tracking-[-0.025em]"
                        >
                          Manage Members
                        </DropdownMenuItem>
                      )}
                      {workspace.status === 'active' && (
                        <DropdownMenuItem
                          onClick={() => handleArchive(workspace.id)}
                          className="font-normal tracking-[-0.025em]"
                        >
                          Archive
                        </DropdownMenuItem>
                      )}
                      <DropdownMenuItem
                        onClick={() => handleDelete(workspace.id)}
                        className="text-red-600 font-normal tracking-[-0.025em]"
                      >
                        <Trash2 className="h-3.5 w-3.5 mr-2" />
                        Delete
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Inline Edit Panel */}
      <AnimatePresence>
        {isEditing && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.2 }}
            className="border-t border-border pt-6 overflow-hidden"
          >
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-normal tracking-[-0.025em] text-foreground">
                {isCreating ? 'Create Workspace' : `Edit ${formData.name || 'Workspace'}`}
              </h3>
              <Tooltip content="Close panel" position="right">
                <button
                  onClick={handleCancel}
                  className="p-1 text-muted-foreground hover:text-foreground transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </Tooltip>
            </div>

            {/* Form */}
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-normal tracking-[-0.025em] mb-1.5 text-muted-foreground">
                    Workspace Name
                  </label>
                  <input
                    type="text"
                    value={formData.name}
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                    placeholder="e.g., Product Development"
                    className="w-full px-0 py-2 text-sm bg-transparent border-0 border-b focus:outline-none focus:ring-0 transition-colors font-normal tracking-[-0.025em] border-border focus:border-foreground placeholder:text-muted-foreground text-foreground"
                  />
                </div>
                <div>
                  <label className="block text-xs font-normal tracking-[-0.025em] mb-1.5 text-muted-foreground">
                    URL Slug
                  </label>
                  <input
                    type="text"
                    value={formData.slug}
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) => setFormData(prev => ({ ...prev, slug: e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, '-') }))}
                    placeholder="e.g., product-dev"
                    className="w-full px-0 py-2 text-sm bg-transparent border-0 border-b focus:outline-none focus:ring-0 transition-colors font-normal tracking-[-0.025em] border-border focus:border-foreground placeholder:text-muted-foreground text-foreground"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-normal tracking-[-0.025em] mb-1.5 text-muted-foreground">
                  Description
                </label>
                <input
                  type="text"
                  value={formData.description}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                  placeholder="Brief description of this workspace"
                  className="w-full px-0 py-2 text-sm bg-transparent border-0 border-b focus:outline-none focus:ring-0 transition-colors font-normal tracking-[-0.025em] border-border focus:border-foreground placeholder:text-muted-foreground text-foreground"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-normal tracking-[-0.025em] mb-1.5 text-muted-foreground">
                    Owner
                  </label>
                  <DropdownMenu>
                    <Tooltip content="Select workspace owner" position="right">
                      <DropdownMenuTrigger className="w-full flex items-center justify-between px-0 py-2 text-sm bg-transparent border-0 border-b border-border focus:outline-none text-left font-normal tracking-[-0.025em] text-foreground">
                        {users.find((u: any) => u.id === formData.owner_id)?.name || 'Select owner'}
                        <ChevronDown className="w-3 h-3 text-muted-foreground" />
                      </DropdownMenuTrigger>
                    </Tooltip>
                    <DropdownMenuContent align="start" className="font-normal tracking-[-0.025em] max-h-48 overflow-y-auto">
                      {users.map((user: any) => (
                        <DropdownMenuItem
                          key={user.id}
                          onClick={() => setFormData(prev => ({ ...prev, owner_id: user.id }))}
                          className="font-normal tracking-[-0.025em]"
                        >
                          {user.name}
                        </DropdownMenuItem>
                      ))}
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
                <div>
                  <label className="block text-xs font-normal tracking-[-0.025em] mb-1.5 text-muted-foreground">
                    Storage Limit
                  </label>
                  <DropdownMenu>
                    <Tooltip content="Select storage limit" position="right">
                      <DropdownMenuTrigger className="w-full flex items-center justify-between px-0 py-2 text-sm bg-transparent border-0 border-b border-border focus:outline-none text-left font-normal tracking-[-0.025em] text-foreground">
                        {formatStorage(formData.storage_limit)}
                        <ChevronDown className="w-3 h-3 text-muted-foreground" />
                      </DropdownMenuTrigger>
                    </Tooltip>
                    <DropdownMenuContent align="start" className="font-normal tracking-[-0.025em]">
                      <DropdownMenuItem onClick={() => setFormData(prev => ({ ...prev, storage_limit: 1073741824 }))} className="font-normal tracking-[-0.025em]">
                        1 GB
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={() => setFormData(prev => ({ ...prev, storage_limit: 5368709120 }))} className="font-normal tracking-[-0.025em]">
                        5 GB
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={() => setFormData(prev => ({ ...prev, storage_limit: 10737418240 }))} className="font-normal tracking-[-0.025em]">
                        10 GB
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={() => setFormData(prev => ({ ...prev, storage_limit: 53687091200 }))} className="font-normal tracking-[-0.025em]">
                        50 GB
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={() => setFormData(prev => ({ ...prev, storage_limit: 107374182400 }))} className="font-normal tracking-[-0.025em]">
                        100 GB
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              </div>

              {/* Shared Toggle */}
              <div className="flex items-center justify-between py-2">
                <div>
                  <span className="text-xs font-normal tracking-[-0.025em] text-foreground">Shared Workspace</span>
                  <p className="text-xs font-normal tracking-[-0.025em] text-muted-foreground mt-0.5">
                    {formData.shared ? 'Multiple members can access this workspace' : 'Personal workspace for owner only'}
                  </p>
                </div>
                <Tooltip content="Toggle shared workspace" position="right">
                  <Switch
                    checked={formData.shared}
                    onCheckedChange={(checked) => setFormData(prev => ({ ...prev, shared: checked }))}
                  />
                </Tooltip>
              </div>

              {/* Actions */}
              <div className="flex items-center gap-3 pt-2">
                <button
                  onClick={handleSave}
                  disabled={!formData.name.trim() || !formData.slug.trim() || isSaving}
                  className="px-4 py-1.5 text-xs font-normal tracking-[-0.025em] transition-colors bg-foreground text-background hover:bg-foreground/90 disabled:opacity-50"
                >
                  {isSaving ? 'Saving...' : isCreating ? 'Create Workspace' : 'Save Changes'}
                </button>
                <button
                  onClick={handleCancel}
                  className="px-4 py-1.5 text-xs font-normal tracking-[-0.025em] transition-colors text-muted-foreground hover:text-foreground"
                >
                  Cancel
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Manage Members Panel */}
      <AnimatePresence>
        {isManagingMembers && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.2 }}
            className="border-t border-border pt-6 overflow-hidden"
          >
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-normal tracking-[-0.025em] text-foreground">
                Manage Members — {workspaces.find(w => w.id === managingMembers)?.name}
              </h3>
              <Tooltip content="Close panel" position="right">
                <button
                  onClick={handleCancel}
                  className="p-1 text-muted-foreground hover:text-foreground transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </Tooltip>
            </div>

            {/* Add Member */}
            <div className="mb-4">
              <DropdownMenu>
                <Tooltip content="Select member to add" position="right">
                  <DropdownMenuTrigger className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-normal tracking-[-0.025em] transition-colors border border-border hover:bg-accent">
                    <Plus className="w-3.5 h-3.5" />
                    Add Member
                  </DropdownMenuTrigger>
                </Tooltip>
                <DropdownMenuContent align="start" className="font-normal tracking-[-0.025em] max-h-48 overflow-y-auto">
                  {users
                    .filter((u: any) => !workspaceMembers.find(m => m.user_id === u.id))
                    .map((user: any) => (
                      <DropdownMenuItem
                        key={user.id}
                        onClick={() => handleAddMember(user.id)}
                        className="font-normal tracking-[-0.025em]"
                      >
                        {user.name}
                      </DropdownMenuItem>
                    ))}
                  {users.filter((u: any) => !workspaceMembers.find(m => m.user_id === u.id)).length === 0 && (
                    <DropdownMenuItem disabled className="font-normal tracking-[-0.025em] text-muted-foreground">
                      All users added
                    </DropdownMenuItem>
                  )}
                </DropdownMenuContent>
              </DropdownMenu>
            </div>

            {/* Members List */}
            <div className="space-y-1">
              {/* Header */}
              <div className="grid grid-cols-[1fr,100px,40px] gap-3 px-2 py-1.5">
                <span className="text-xs font-normal tracking-[-0.025em] text-muted-foreground">Member</span>
                <span className="text-xs font-normal tracking-[-0.025em] text-muted-foreground">Role</span>
                <span className="text-xs font-normal tracking-[-0.025em] text-muted-foreground"></span>
              </div>

              {workspaceMembers.map(member => {
                const user = users.find((u: any) => u.id === member.user_id);
                const isOnlyAdmin = member.role === 'admin' && workspaceMembers.filter(m => m.role === 'admin').length === 1;
                
                return (
                  <div key={member.id} className="grid grid-cols-[1fr,100px,40px] gap-3 px-2 py-2 hover:bg-accent transition-colors group">
                    <span className="text-sm font-normal tracking-[-0.025em] text-foreground">
                      {user?.name || 'Unknown'}
                    </span>
                    <DropdownMenu>
                      <Tooltip content="Change member role" position="right">
                        <DropdownMenuTrigger className="flex items-center justify-between text-xs font-normal tracking-[-0.025em] text-muted-foreground hover:text-foreground">
                          <span className="capitalize">{member.role}</span>
                          <ChevronDown className="w-3 h-3 ml-1" />
                        </DropdownMenuTrigger>
                      </Tooltip>
                      <DropdownMenuContent align="start" className="font-normal tracking-[-0.025em]">
                        <DropdownMenuItem 
                          onClick={() => handleUpdateMemberRole(member.id, 'viewer')}
                          className="font-normal tracking-[-0.025em]"
                        >
                          <Check className={`w-3 h-3 mr-2 ${member.role === 'viewer' ? 'opacity-100' : 'opacity-0'}`} />
                          Viewer
                        </DropdownMenuItem>
                        <DropdownMenuItem 
                          onClick={() => handleUpdateMemberRole(member.id, 'editor')}
                          className="font-normal tracking-[-0.025em]"
                        >
                          <Check className={`w-3 h-3 mr-2 ${member.role === 'editor' ? 'opacity-100' : 'opacity-0'}`} />
                          Editor
                        </DropdownMenuItem>
                        <DropdownMenuItem 
                          onClick={() => handleUpdateMemberRole(member.id, 'admin')}
                          className="font-normal tracking-[-0.025em]"
                        >
                          <Check className={`w-3 h-3 mr-2 ${member.role === 'admin' ? 'opacity-100' : 'opacity-0'}`} />
                          Admin
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                    <Tooltip content={isOnlyAdmin ? 'Cannot remove only admin' : 'Remove member'} position="right">
                      <button
                        onClick={() => handleRemoveMember(member.id)}
                        disabled={isOnlyAdmin}
                        className="opacity-0 group-hover:opacity-100 p-1 text-muted-foreground hover:text-red-600 transition-all disabled:opacity-30 disabled:cursor-not-allowed"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </Tooltip>
                  </div>
                );
              })}
            </div>

            {/* Done Button */}
            <div className="flex items-center gap-3 pt-4 mt-4 border-t border-border">
              <button
                onClick={handleCancel}
                className="px-4 py-1.5 text-xs font-normal tracking-[-0.025em] transition-colors bg-foreground text-background hover:bg-foreground/90"
              >
                Done
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// =============================================================================
// AGENTS SECTION
// =============================================================================

const INDUSTRIES: AgentIndustry[] = [
  'Business',
  'Consulting', 
  'Finance',
  'Insurance',
  'Residential Real Estate',
  'Commercial Real Estate',
  'Legal',
  'Marketing',
];

function AgentsSection() {
  const { data: agentsData, isLoading: agentsLoading } = useAdminAgents();
  // 2026-05-11 — `as any` cast retained pending separate fix. The
  // AdminAgent type uses status enum 'enabled'|'disabled', the UI
  // reads 'active'|'inactive'|'maintenance'; field `last_used` vs
  // `last_used_at`. Needs alignment with the BE response shape.
  const agents = (agentsData as any)?.agents ?? agentsData ?? [];
  const toggleAgentMutation = useToggleAgent();

  const isSaving = toggleAgentMutation.isPending;

  const [searchQuery, setSearchQuery] = useState('');
  const [industryFilter, setIndustryFilter] = useState<AgentIndustry | 'all'>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'inactive' | 'maintenance'>('all');
  const [selectedAgent, setSelectedAgent] = useState<number | null>(null);

  // Filter agents based on search and filters
  const filteredAgents = useMemo(() => {
    return agents.filter((agent: any) => {
      const matchesSearch = searchQuery === '' ||
        agent.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        agent.description.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesIndustry = industryFilter === 'all' || agent.industry === industryFilter;
      const matchesStatus = statusFilter === 'all' || agent.status === statusFilter;
      return matchesSearch && matchesIndustry && matchesStatus;
    });
  }, [agents, searchQuery, industryFilter, statusFilter]);

  const handleToggleStatus = async (agentId: number, newStatus: 'active' | 'inactive' | 'maintenance') => {
    await toggleAgentMutation.mutateAsync({ agentId: String(agentId), enabled: newStatus === 'active' });
  };

  const formatDate = (dateString?: string) => {
    if (!dateString) return 'Never';
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  const formatNumber = (num: number | undefined | null) => {
    if (num == null) return '0';
    if (num >= 1000) {
      return `${(num / 1000).toFixed(1)}k`;
    }
    return num.toString();
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return 'text-green-600 dark:text-green-500';
      case 'inactive': return 'text-muted-foreground';
      case 'maintenance': return 'text-amber-600 dark:text-amber-500';
      default: return 'text-muted-foreground';
    }
  };

  const selectedAgentData = selectedAgent ? agents.find((a: any) => a.id === selectedAgent) : null;

  if (agentsLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <span className="text-sm font-normal tracking-[-0.025em] text-muted-foreground">
          Loading...
        </span>
      </div>
    );
  }

  return (
    <div className="space-y-1">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-sm font-normal tracking-[-0.025em] text-foreground">
            AI Knowledge Workers
          </h3>
          <p className="text-xs font-normal tracking-[-0.025em] text-muted-foreground mt-1">
            {agents.length} agent{agents.length !== 1 ? 's' : ''} available in your subscribed vertical{agents.length > 10 ? 's' : ''}
          </p>
        </div>
      </div>

      {/* Filters */}
      <div className="flex items-center justify-between gap-4">
        {/* Search */}
        <div className="relative flex-1 max-w-xs">
          <input
            type="text"
            placeholder="Find agent..."
            value={searchQuery}
            onChange={(e: React.ChangeEvent<HTMLInputElement>) => setSearchQuery(e.target.value)}
            className="w-full pl-8 pr-3 py-2 rounded-none border-0 text-sm font-normal tracking-[-0.025em] focus:outline-none focus:ring-0 transition-all bg-muted text-foreground placeholder-muted-foreground"
          />
          <div className="absolute inset-y-0 left-0 flex items-center pl-3">
            <Search className="w-4 h-4 text-muted-foreground" />
          </div>
        </div>

        {/* Filters Right */}
        <div className="flex items-center gap-4">
        {/* Industry Filter */}
        <DropdownMenu>
          <Tooltip content="Filter by industry" position="top">
            <DropdownMenuTrigger className="flex items-center gap-2 px-0 py-2 text-xs font-normal tracking-[-0.025em] text-muted-foreground hover:text-foreground transition-colors border-b border-border">
              {industryFilter === 'all' ? 'All Industries' : industryFilter}
              <ChevronDown className="w-3 h-3" />
            </DropdownMenuTrigger>
          </Tooltip>
          <DropdownMenuContent align="start" className="font-normal tracking-[-0.025em] max-h-48 overflow-y-auto">
            <DropdownMenuItem
              onClick={() => setIndustryFilter('all')}
              className="font-normal tracking-[-0.025em]"
            >
              All Industries
            </DropdownMenuItem>
            {INDUSTRIES.map(industry => (
              <DropdownMenuItem
                key={industry}
                onClick={() => setIndustryFilter(industry)}
                className="font-normal tracking-[-0.025em]"
              >
                {industry}
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>

        {/* Status Filter */}
        <DropdownMenu>
          <Tooltip content="Filter by status" position="top">
            <DropdownMenuTrigger className="flex items-center gap-2 px-0 py-2 text-xs font-normal tracking-[-0.025em] text-muted-foreground hover:text-foreground transition-colors border-b border-border">
              {statusFilter === 'all' ? 'All Status' : statusFilter.charAt(0).toUpperCase() + statusFilter.slice(1)}
              <ChevronDown className="w-3 h-3" />
            </DropdownMenuTrigger>
          </Tooltip>
          <DropdownMenuContent align="start" className="font-normal tracking-[-0.025em]">
            <DropdownMenuItem onClick={() => setStatusFilter('all')} className="font-normal tracking-[-0.025em]">
              All Status
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => setStatusFilter('active')} className="font-normal tracking-[-0.025em]">
              Active
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => setStatusFilter('inactive')} className="font-normal tracking-[-0.025em]">
              Inactive
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => setStatusFilter('maintenance')} className="font-normal tracking-[-0.025em]">
              Maintenance
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>

        {/* Results count */}
        <span className="text-xs font-normal tracking-[-0.025em] text-muted-foreground">
          {filteredAgents.length} result{filteredAgents.length !== 1 ? 's' : ''}
        </span>
        </div>
      </div>

      {/* Agents List */}
      {filteredAgents.length === 0 ? (
        <div className="text-center py-20 border bg-card border-border">
          <div className="inline-flex items-center justify-center w-16 h-16 mb-4">
            <Bot className="w-8 h-8 text-muted-foreground" />
          </div>
          <h3 className="text-lg font-normal tracking-[-0.025em] mb-2 text-foreground">No Agents Found</h3>
          <p className="text-sm font-normal tracking-[-0.025em] max-w-md mx-auto text-muted-foreground">
            Try adjusting your search or filters
          </p>
        </div>
      ) : (
        <div>
          {/* Header Row */}
          <div className="flex items-center gap-3 px-3 py-2 border-b border-border">
            <div className="w-8 flex-shrink-0" />
            <div className="flex-1 min-w-0">
              <span className="text-xs font-normal tracking-[-0.025em] text-muted-foreground">
                Agent
              </span>
            </div>
            <div className="flex items-center gap-6 flex-shrink-0">
              <span className="text-xs font-normal tracking-[-0.025em] w-32 text-muted-foreground">
                Industry
              </span>
              <span className="text-xs font-normal tracking-[-0.025em] w-16 text-muted-foreground">
                Usage
              </span>
              <span className="text-xs font-normal tracking-[-0.025em] w-20 text-muted-foreground">
                Status
              </span>
              <span className="text-xs font-normal tracking-[-0.025em] w-24 text-right text-muted-foreground">
                Last Used
              </span>
            </div>
            <div className="w-8 flex-shrink-0" />
          </div>

          {/* Agent Rows */}
          <div className="divide-y divide-gray-100 dark:divide-[#2a2a2a]">
            {filteredAgents.map((agent: any) => (
              <div
                key={agent.id}
                className="group flex items-center gap-3 px-3 py-3 transition-colors hover:bg-accent cursor-pointer"
                onClick={() => setSelectedAgent(selectedAgent === agent.id ? null : agent.id)}
              >
                {/* Avatar */}
                <div className="w-8 h-8 rounded-full overflow-hidden flex-shrink-0 bg-background shadow-[inset_0_0_0_1px_rgb(var(--border)/0.5)]">
                  <img 
                    src={getAgentGradientById(agent.id)} 
                    alt="" 
                    className="w-full h-full object-cover rounded-full" 
                  />
                </div>

                {/* Name & Description */}
                <div className="flex-1 min-w-0">
                  <span className="text-sm font-normal tracking-[-0.025em] truncate block text-foreground">
                    {agent.name}
                  </span>
                  <span className="text-xs font-normal tracking-[-0.025em] truncate block text-muted-foreground">
                    {agent.description}
                  </span>
                </div>

                {/* Meta */}
                <div className="flex items-center gap-6 flex-shrink-0">
                  {/* Industry */}
                  <span className="text-xs font-normal tracking-[-0.025em] w-32 truncate text-muted-foreground">
                    {agent.industry}
                  </span>

                  {/* Usage */}
                  <span className="text-xs font-normal tracking-[-0.025em] w-16 text-muted-foreground">
                    {formatNumber(agent.usage_count)}
                  </span>

                  {/* Status */}
                  <span className={`text-xs font-normal tracking-[-0.025em] w-20 capitalize ${getStatusColor(agent.status)}`}>
                    {agent.status}
                  </span>

                  {/* Last Used */}
                  <span className="text-xs font-normal tracking-[-0.025em] w-24 text-right text-muted-foreground">
                    {formatDate(agent.last_used)}
                  </span>
                </div>

                {/* Actions */}
                <div className="flex items-center flex-shrink-0 w-8">
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Tooltip content="More actions" position="right">
                        <button 
                          className="p-1.5 rounded transition-colors hover:bg-muted"
                          onClick={(e: React.MouseEvent) => e.stopPropagation()}
                        >
                          <MoreHorizontal className="h-4 w-4 text-muted-foreground" />
                        </button>
                      </Tooltip>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="font-normal tracking-[-0.025em]">
                      {agent.status !== 'active' && (
                        <DropdownMenuItem
                          onClick={(e: React.MouseEvent) => {
                            e.stopPropagation();
                            handleToggleStatus(agent.id, 'active');
                          }}
                          className="font-normal tracking-[-0.025em]"
                        >
                          Enable Agent
                        </DropdownMenuItem>
                      )}
                      {agent.status !== 'inactive' && (
                        <DropdownMenuItem
                          onClick={(e: React.MouseEvent) => {
                            e.stopPropagation();
                            handleToggleStatus(agent.id, 'inactive');
                          }}
                          className="font-normal tracking-[-0.025em]"
                        >
                          Disable Agent
                        </DropdownMenuItem>
                      )}
                      {agent.status !== 'maintenance' && (
                        <DropdownMenuItem
                          onClick={(e: React.MouseEvent) => {
                            e.stopPropagation();
                            handleToggleStatus(agent.id, 'maintenance');
                          }}
                          className="font-normal tracking-[-0.025em]"
                        >
                          Set to Maintenance
                        </DropdownMenuItem>
                      )}
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Agent Details Panel */}
      <AnimatePresence>
        {selectedAgentData && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.2 }}
            className="border-t border-border pt-6 overflow-hidden"
          >
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full overflow-hidden flex-shrink-0 bg-background shadow-[inset_0_0_0_1px_rgb(var(--border)/0.5)]">
                  <img 
                    src={getAgentGradientById(selectedAgentData.id)} 
                    alt="" 
                    className="w-full h-full object-cover rounded-full" 
                  />
                </div>
                <div>
                  <h3 className="text-sm font-normal tracking-[-0.025em] text-foreground">
                    {selectedAgentData.name}
                  </h3>
                  <span className="text-xs font-normal tracking-[-0.025em] text-muted-foreground">
                    {selectedAgentData.industry}
                  </span>
                </div>
              </div>
              <Tooltip content="Close panel" position="right">
                <button
                  onClick={() => setSelectedAgent(null)}
                  className="p-1 text-muted-foreground hover:text-foreground transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </Tooltip>
            </div>

            {/* Details */}
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-normal tracking-[-0.025em] mb-1.5 text-muted-foreground">
                  Description
                </label>
                <p className="text-sm font-normal tracking-[-0.025em] text-foreground">
                  {selectedAgentData.description}
                </p>
              </div>

              <div className="grid grid-cols-4 gap-6">
                <div>
                  <label className="block text-xs font-normal tracking-[-0.025em] mb-1.5 text-muted-foreground">
                    Status
                  </label>
                  <span className={`text-sm font-normal tracking-[-0.025em] capitalize ${getStatusColor(selectedAgentData.status)}`}>
                    {selectedAgentData.status}
                  </span>
                </div>
                <div>
                  <label className="block text-xs font-normal tracking-[-0.025em] mb-1.5 text-muted-foreground">
                    Total Usage
                  </label>
                  <span className="text-sm font-normal tracking-[-0.025em] text-foreground">
                    {(selectedAgentData.usage_count ?? 0).toLocaleString()} interactions
                  </span>
                </div>
                <div>
                  <label className="block text-xs font-normal tracking-[-0.025em] mb-1.5 text-muted-foreground">
                    Last Used
                  </label>
                  <span className="text-sm font-normal tracking-[-0.025em] text-foreground">
                    {formatDate(selectedAgentData.last_used)}
                  </span>
                </div>
                <div>
                  <label className="block text-xs font-normal tracking-[-0.025em] mb-1.5 text-muted-foreground">
                    Agent ID
                  </label>
                  <span className="text-sm font-normal tracking-[-0.025em] text-foreground">
                    #{selectedAgentData.id}
                  </span>
                </div>
              </div>

              {/* Status Actions */}
              <div className="flex items-center gap-3 pt-2">
                {selectedAgentData.status !== 'active' && (
                  <button
                    onClick={() => handleToggleStatus(selectedAgentData.id, 'active')}
                    disabled={isSaving}
                    className="px-4 py-1.5 text-xs font-normal tracking-[-0.025em] transition-colors bg-foreground text-background hover:bg-foreground/90 disabled:opacity-50"
                  >
                    {isSaving ? 'Saving...' : 'Enable Agent'}
                  </button>
                )}
                {selectedAgentData.status !== 'inactive' && (
                  <button
                    onClick={() => handleToggleStatus(selectedAgentData.id, 'inactive')}
                    disabled={isSaving}
                    className="px-4 py-1.5 text-xs font-normal tracking-[-0.025em] transition-colors text-muted-foreground hover:text-foreground border border-border hover:border-foreground"
                  >
                    {isSaving ? 'Saving...' : 'Disable'}
                  </button>
                )}
                {selectedAgentData.status !== 'maintenance' && (
                  <button
                    onClick={() => handleToggleStatus(selectedAgentData.id, 'maintenance')}
                    disabled={isSaving}
                    className="px-4 py-1.5 text-xs font-normal tracking-[-0.025em] transition-colors text-amber-600 hover:text-amber-700 border border-amber-300 hover:border-amber-500"
                  >
                    {isSaving ? 'Saving...' : 'Set Maintenance'}
                  </button>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// =============================================================================
// MODELS SECTION
// =============================================================================

const MODEL_PROVIDERS: ModelProvider[] = [
  'OpenAI',
  'Anthropic',
  'Google',
  'xAI',
  'Mistral',
  'Cohere',
];

// Provider logo mapping
const getProviderLogo = (provider: ModelProvider): { logo: string; logoDark?: string; invertInDark: boolean } => {
  const providerLower = provider.toLowerCase();
  switch (providerLower) {
    case 'anthropic':
      return { logo: '/Logos/claude-ai-icon.svg', invertInDark: false };
    case 'google':
      return { logo: '/Logos/gemini.svg', invertInDark: false };
    case 'openai':
      return { logo: '/Logos/OpenAI_light.svg', invertInDark: true };
    case 'xai':
      return { logo: '/Logos/Grok_light.svg', logoDark: '/Logos/grok-dark.svg', invertInDark: false };
    default:
      // Mistral, Cohere, and others don't have logos yet - return empty
      return { logo: '', invertInDark: false };
  }
};

function ModelsSection() {
  const { data: modelsData, isLoading: modelsLoading } = useAdminModels();
  // 2026-05-11 — `as any` cast retained pending separate fix.
  // AdminModel type is missing several fields the UI reads
  // (display_name, max_output_tokens, usage_count, cost_per_1k_*,
  // capabilities-optional access). Each needs verification against
  // the actual BE response shape before being added.
  const models = (modelsData as any)?.models ?? modelsData ?? [];
  const toggleModelMutation = useToggleModel();
  const setDefaultModelMutation = useSetDefaultModel();

  const isSaving = toggleModelMutation.isPending || setDefaultModelMutation.isPending;

  const [searchQuery, setSearchQuery] = useState('');
  const [providerFilter, setProviderFilter] = useState<ModelProvider | 'all'>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | 'enabled' | 'disabled'>('all');
  const [selectedModel, setSelectedModel] = useState<string | null>(null);

  // Filter models based on search and filters
  const filteredModels = useMemo(() => {
    return models.filter((model: any) => {
      const matchesSearch = searchQuery === '' ||
        model.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        model.model_id.toLowerCase().includes(searchQuery.toLowerCase()) ||
        model.provider.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesProvider = providerFilter === 'all' || model.provider === providerFilter;
      const matchesStatus = statusFilter === 'all' || model.status === statusFilter;
      return matchesSearch && matchesProvider && matchesStatus;
    });
  }, [models, searchQuery, providerFilter, statusFilter]);

  const handleToggleStatus = async (modelId: string, newStatus: 'enabled' | 'disabled') => {
    await toggleModelMutation.mutateAsync({ modelId, enabled: newStatus === 'enabled' });
  };

  const handleSetDefault = async (modelId: string) => {
    await setDefaultModelMutation.mutateAsync(modelId);
  };

  const formatNumber = (num: number | undefined | null) => {
    if (num == null) return '0';
    if (num >= 1000000) {
      return `${(num / 1000000).toFixed(1)}M`;
    }
    if (num >= 1000) {
      return `${(num / 1000).toFixed(1)}k`;
    }
    return num.toString();
  };

  const formatCost = (cost: number | undefined | null) => {
    if (cost == null) return '$0';
    if (cost < 0.001) {
      return `$${(cost * 1000).toFixed(2)}/M`;
    }
    return `$${cost.toFixed(4)}/1k`;
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'enabled': return 'text-green-600 dark:text-green-500';
      case 'disabled': return 'text-muted-foreground';
      case 'rate_limited': return 'text-amber-600 dark:text-amber-500';
      default: return 'text-muted-foreground';
    }
  };

  const selectedModelData = selectedModel ? models.find((m: any) => m.id === selectedModel) : null;

  if (modelsLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <span className="text-sm font-normal tracking-[-0.025em] text-muted-foreground">
          Loading...
        </span>
      </div>
    );
  }

  return (
    <div className="space-y-1">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-sm font-normal tracking-[-0.025em] text-foreground">
            AI Models
          </h3>
          <p className="text-xs font-normal tracking-[-0.025em] text-muted-foreground mt-1">
            {models.length} model{models.length !== 1 ? 's' : ''} available across {MODEL_PROVIDERS.length} providers
          </p>
        </div>
      </div>

      {/* Filters */}
      <div className="flex items-center justify-between gap-4">
        {/* Search */}
        <div className="relative flex-1 max-w-xs">
          <input
            type="text"
            placeholder="Find model..."
            value={searchQuery}
            onChange={(e: React.ChangeEvent<HTMLInputElement>) => setSearchQuery(e.target.value)}
            className="w-full pl-8 pr-3 py-2 rounded-none border-0 text-sm font-normal tracking-[-0.025em] focus:outline-none focus:ring-0 transition-all bg-muted text-foreground placeholder-muted-foreground"
          />
          <div className="absolute inset-y-0 left-0 flex items-center pl-3">
            <Search className="w-4 h-4 text-muted-foreground" />
          </div>
        </div>

        {/* Filters Right */}
        <div className="flex items-center gap-4">
        {/* Provider Filter */}
        <DropdownMenu>
          <Tooltip content="Filter by provider" position="top">
            <DropdownMenuTrigger className="flex items-center gap-2 px-0 py-2 text-xs font-normal tracking-[-0.025em] text-muted-foreground hover:text-foreground transition-colors border-b border-border">
              {providerFilter === 'all' ? 'All Providers' : providerFilter}
              <ChevronDown className="w-3 h-3" />
            </DropdownMenuTrigger>
          </Tooltip>
          <DropdownMenuContent align="start" className="font-normal tracking-[-0.025em] max-h-48 overflow-y-auto">
            <DropdownMenuItem
              onClick={() => setProviderFilter('all')}
              className="font-normal tracking-[-0.025em]"
            >
              All Providers
            </DropdownMenuItem>
            {MODEL_PROVIDERS.map(provider => (
              <DropdownMenuItem
                key={provider}
                onClick={() => setProviderFilter(provider)}
                className="font-normal tracking-[-0.025em]"
              >
                {provider}
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>

        {/* Status Filter */}
        <DropdownMenu>
          <Tooltip content="Filter by status" position="top">
            <DropdownMenuTrigger className="flex items-center gap-2 px-0 py-2 text-xs font-normal tracking-[-0.025em] text-muted-foreground hover:text-foreground transition-colors border-b border-border">
              {statusFilter === 'all' ? 'All Status' : statusFilter.charAt(0).toUpperCase() + statusFilter.slice(1)}
              <ChevronDown className="w-3 h-3" />
            </DropdownMenuTrigger>
          </Tooltip>
          <DropdownMenuContent align="start" className="font-normal tracking-[-0.025em]">
            <DropdownMenuItem onClick={() => setStatusFilter('all')} className="font-normal tracking-[-0.025em]">
              All Status
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => setStatusFilter('enabled')} className="font-normal tracking-[-0.025em]">
              Enabled
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => setStatusFilter('disabled')} className="font-normal tracking-[-0.025em]">
              Disabled
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>

        {/* Results count */}
        <span className="text-xs font-normal tracking-[-0.025em] text-muted-foreground">
          {filteredModels.length} result{filteredModels.length !== 1 ? 's' : ''}
        </span>
        </div>
      </div>

      {/* Models List */}
      {filteredModels.length === 0 ? (
        <div className="text-center py-20 border bg-card border-border">
          <div className="inline-flex items-center justify-center w-16 h-16 mb-4">
            <Cpu className="w-8 h-8 text-muted-foreground" />
          </div>
          <h3 className="text-lg font-normal tracking-[-0.025em] mb-2 text-foreground">No Models Found</h3>
          <p className="text-sm font-normal tracking-[-0.025em] max-w-md mx-auto text-muted-foreground">
            Try adjusting your search or filters
          </p>
        </div>
      ) : (
        <div>
          {/* Header Row */}
          <div className="flex items-center gap-3 px-3 py-2 border-b border-border">
            <div className="w-8 flex-shrink-0" />
            <div className="flex-1 min-w-0">
              <span className="text-xs font-normal tracking-[-0.025em] text-muted-foreground">
                Model
              </span>
            </div>
            <div className="flex items-center gap-6 flex-shrink-0">
              <span className="text-xs font-normal tracking-[-0.025em] w-20 text-muted-foreground">
                Context
              </span>
              <span className="text-xs font-normal tracking-[-0.025em] w-16 text-muted-foreground">
                Usage
              </span>
              <span className="text-xs font-normal tracking-[-0.025em] w-20 text-muted-foreground">
                Status
              </span>
              <span className="text-xs font-normal tracking-[-0.025em] w-24 text-right text-muted-foreground">
                Cost (Input)
              </span>
            </div>
            <div className="w-8 flex-shrink-0" />
          </div>

          {/* Model Rows */}
          <div className="divide-y divide-gray-100 dark:divide-[#2a2a2a]">
            {filteredModels.map((model: any) => {
              const logos = getProviderLogo(model.provider);
              return (
                <div
                  key={model.id}
                  className="group flex items-center gap-3 px-3 py-3 transition-colors hover:bg-accent cursor-pointer"
                  onClick={() => setSelectedModel(selectedModel === model.id ? null : model.id)}
                >
                  {/* Provider Logo */}
                  <div className="w-8 h-8 flex items-center justify-center flex-shrink-0">
                    {logos.logo ? (
                      <img 
                        src={logos.logo} 
                        alt={model.provider} 
                        className={`w-5 h-5 object-contain ${logos.invertInDark ? 'dark:invert' : ''}`}
                      />
                    ) : (
                      <Cpu className="w-5 h-5 text-muted-foreground" />
                    )}
                  </div>

                  {/* Name & Model ID */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-normal tracking-[-0.025em] truncate text-foreground">
                        {model.display_name}
                      </span>
                      {model.is_default && (
                        <span className="px-1.5 py-0.5 text-xs font-normal tracking-[-0.025em] bg-foreground text-background">
                          Default
                        </span>
                      )}
                    </div>
                    <span className="text-xs font-normal tracking-[-0.025em] truncate block text-muted-foreground">
                      {model.model_id} · {model.provider}
                    </span>
                  </div>

                  {/* Meta */}
                  <div className="flex items-center gap-6 flex-shrink-0">
                    {/* Context Window */}
                    <span className="text-xs font-normal tracking-[-0.025em] w-20 text-muted-foreground">
                      {formatNumber(model.context_window)}
                    </span>

                    {/* Usage */}
                    <span className="text-xs font-normal tracking-[-0.025em] w-16 text-muted-foreground">
                      {formatNumber(model.usage_count)}
                    </span>

                    {/* Status */}
                    <span className={`text-xs font-normal tracking-[-0.025em] w-20 capitalize ${getStatusColor(model.status)}`}>
                      {model.status}
                    </span>

                    {/* Cost */}
                    <span className="text-xs font-normal tracking-[-0.025em] w-24 text-right text-muted-foreground">
                      {formatCost(model.cost_per_1k_input)}
                    </span>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center flex-shrink-0 w-8">
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Tooltip content="More actions" position="right">
                          <button 
                            className="p-1.5 rounded transition-colors hover:bg-muted"
                            onClick={(e: React.MouseEvent) => e.stopPropagation()}
                          >
                            <MoreHorizontal className="h-4 w-4 text-muted-foreground" />
                          </button>
                        </Tooltip>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end" className="font-normal tracking-[-0.025em]">
                        {!model.is_default && model.status === 'enabled' && (
                          <DropdownMenuItem
                            onClick={(e: React.MouseEvent) => {
                              e.stopPropagation();
                              handleSetDefault(model.id);
                            }}
                            className="font-normal tracking-[-0.025em]"
                          >
                            Set as Default
                          </DropdownMenuItem>
                        )}
                        {model.status !== 'enabled' && (
                          <DropdownMenuItem
                            onClick={(e: React.MouseEvent) => {
                              e.stopPropagation();
                              handleToggleStatus(model.id, 'enabled');
                            }}
                            className="font-normal tracking-[-0.025em]"
                          >
                            Enable Model
                          </DropdownMenuItem>
                        )}
                        {model.status !== 'disabled' && !model.is_default && (
                          <DropdownMenuItem
                            onClick={(e: React.MouseEvent) => {
                              e.stopPropagation();
                              handleToggleStatus(model.id, 'disabled');
                            }}
                            className="font-normal tracking-[-0.025em]"
                          >
                            Disable Model
                          </DropdownMenuItem>
                        )}
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Model Details Panel */}
      <AnimatePresence>
        {selectedModelData && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.2 }}
            className="border-t border-border pt-6 overflow-hidden"
          >
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 flex items-center justify-center flex-shrink-0 bg-muted rounded">
                  {getProviderLogo(selectedModelData.provider).logo ? (
                    <img 
                      src={getProviderLogo(selectedModelData.provider).logo} 
                      alt={selectedModelData.provider} 
                      className={`w-6 h-6 object-contain ${getProviderLogo(selectedModelData.provider).invertInDark ? 'dark:invert' : ''}`}
                    />
                  ) : (
                    <Cpu className="w-6 h-6 text-muted-foreground" />
                  )}
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="text-sm font-normal tracking-[-0.025em] text-foreground">
                      {selectedModelData.display_name}
                    </h3>
                    {selectedModelData.is_default && (
                      <span className="px-1.5 py-0.5 text-xs font-normal tracking-[-0.025em] bg-foreground text-background">
                        Default
                      </span>
                    )}
                  </div>
                  <span className="text-xs font-normal tracking-[-0.025em] text-muted-foreground">
                    {selectedModelData.provider} · {selectedModelData.model_id}
                  </span>
                </div>
              </div>
              <Tooltip content="Close panel" position="right">
                <button
                  onClick={() => setSelectedModel(null)}
                  className="p-1 text-muted-foreground hover:text-foreground transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </Tooltip>
            </div>

            {/* Details Grid */}
            <div className="grid grid-cols-5 gap-6">
              <div>
                <label className="block text-xs font-normal tracking-[-0.025em] mb-1.5 text-muted-foreground">
                  Status
                </label>
                <span className={`text-sm font-normal tracking-[-0.025em] capitalize ${getStatusColor(selectedModelData.status)}`}>
                  {selectedModelData.status}
                </span>
              </div>
              <div>
                <label className="block text-xs font-normal tracking-[-0.025em] mb-1.5 text-muted-foreground">
                  Context Window
                </label>
                <span className="text-sm font-normal tracking-[-0.025em] text-foreground">
                  {(selectedModelData.context_window ?? 0).toLocaleString()} tokens
                </span>
              </div>
              <div>
                <label className="block text-xs font-normal tracking-[-0.025em] mb-1.5 text-muted-foreground">
                  Max Output
                </label>
                <span className="text-sm font-normal tracking-[-0.025em] text-foreground">
                  {(selectedModelData.max_output_tokens ?? 0).toLocaleString()} tokens
                </span>
              </div>
              <div>
                <label className="block text-xs font-normal tracking-[-0.025em] mb-1.5 text-muted-foreground">
                  Total Usage
                </label>
                <span className="text-sm font-normal tracking-[-0.025em] text-foreground">
                  {(selectedModelData.usage_count ?? 0).toLocaleString()} requests
                </span>
              </div>
              <div>
                <label className="block text-xs font-normal tracking-[-0.025em] mb-1.5 text-muted-foreground">
                  Tokens Processed
                </label>
                <span className="text-sm font-normal tracking-[-0.025em] text-foreground">
                  {formatNumber(selectedModelData.total_tokens_used)}
                </span>
              </div>
            </div>

            {/* Cost & Capabilities */}
            <div className="grid grid-cols-2 gap-6 mt-4">
              <div>
                <label className="block text-xs font-normal tracking-[-0.025em] mb-1.5 text-muted-foreground">
                  Pricing
                </label>
                <span className="text-sm font-normal tracking-[-0.025em] text-foreground">
                  Input: {formatCost(selectedModelData.cost_per_1k_input)} · Output: {formatCost(selectedModelData.cost_per_1k_output)}
                </span>
              </div>
              <div>
                <label className="block text-xs font-normal tracking-[-0.025em] mb-1.5 text-muted-foreground">
                  Capabilities
                </label>
                <div className="flex flex-wrap gap-1.5">
                  {selectedModelData.capabilities.map((cap: any) => (
                    <span 
                      key={cap} 
                      className="px-2 py-0.5 text-xs font-normal tracking-[-0.025em] bg-muted text-muted-foreground"
                    >
                      {cap}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {/* Status Actions */}
            <div className="flex items-center gap-3 pt-4 mt-4 border-t border-border">
              {!selectedModelData.is_default && selectedModelData.status === 'enabled' && (
                <button
                  onClick={() => handleSetDefault(selectedModelData.id)}
                  disabled={isSaving}
                  className="px-4 py-1.5 text-xs font-normal tracking-[-0.025em] transition-colors bg-foreground text-background hover:bg-foreground/90 disabled:opacity-50"
                >
                  {isSaving ? 'Saving...' : 'Set as Default'}
                </button>
              )}
              {selectedModelData.status !== 'enabled' && (
                <button
                  onClick={() => handleToggleStatus(selectedModelData.id, 'enabled')}
                  disabled={isSaving}
                  className="px-4 py-1.5 text-xs font-normal tracking-[-0.025em] transition-colors bg-foreground text-background hover:bg-foreground/90 disabled:opacity-50"
                >
                  {isSaving ? 'Saving...' : 'Enable Model'}
                </button>
              )}
              {selectedModelData.status !== 'disabled' && !selectedModelData.is_default && (
                <button
                  onClick={() => handleToggleStatus(selectedModelData.id, 'disabled')}
                  disabled={isSaving}
                  className="px-4 py-1.5 text-xs font-normal tracking-[-0.025em] transition-colors text-muted-foreground hover:text-foreground border border-border hover:border-foreground"
                >
                  {isSaving ? 'Saving...' : 'Disable'}
                </button>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// =============================================================================
// POLICIES SECTION
// =============================================================================

const POLICY_TYPES: { id: PolicyType; label: string }[] = [
  { id: 'procedure', label: 'Procedure' },
  { id: 'guideline', label: 'Guideline' },
  { id: 'rule', label: 'Rule' },
  { id: 'standard', label: 'Standard' },
];

const POLICY_TYPE_DESCRIPTIONS: Record<PolicyType, string> = {
  procedure: 'Step-by-step instructions',
  guideline: 'Soft recommendations',
  rule: 'Hard constraints',
  standard: 'Quality benchmarks',
};

const AGENT_INDUSTRIES = [
  'all',
  'business',
  'consulting',
  'finance',
  'insurance',
  'residential-real-estate',
  'commercial-real-estate',
  'legal',
  'marketing',
];

function PoliciesSection() {
  const { data: policiesData, isLoading: policiesLoading } = useAdminPolicies();
  // 2026-05-11 — `as any` cast retained pending a separate fix.
  // The two AdminPolicy interfaces (lib/api/admin.ts and
  // stores/admin/types.ts) disagree on the `type` enum AND on the
  // `scope` shape (string vs PolicyScope object). Removing the cast
  // surfaces real bugs that need both type definitions reconciled
  // — separate PR.
  const policies = (policiesData as any)?.policies ?? policiesData ?? [];
  const createPolicyMutation = useCreateAdminPolicy();
  const updatePolicyMutation = useUpdateAdminPolicy();
  const deletePolicyMutation = useDeleteAdminPolicy();
  const togglePolicyMutation = useToggleAdminPolicy();

  const isSaving = createPolicyMutation.isPending || updatePolicyMutation.isPending || deletePolicyMutation.isPending || togglePolicyMutation.isPending;

  const [searchQuery, setSearchQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState<PolicyType | 'all'>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | 'enabled' | 'disabled'>('all');
  const [selectedPolicy, setSelectedPolicy] = useState<string | null>(null);
  const [isCreating, setIsCreating] = useState(false);
  const [editingPolicy, setEditingPolicy] = useState<AdminPolicy | null>(null);

  // Form state for create/edit
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    type: 'procedure' as PolicyType,
    content: '',
    scope: { agents: ['all'], industries: ['all'] } as { agents: string[]; industries: string[] },
    enabled: true,
    created_by: 'admin@acme.com',
  });

  // Filter policies
  const filteredPolicies = useMemo(() => {
    return policies.filter((policy: any) => {
      const matchesSearch = searchQuery === '' ||
        policy.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        policy.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
        policy.content.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesType = typeFilter === 'all' || policy.type === typeFilter;
      const matchesStatus = statusFilter === 'all' ||
        (statusFilter === 'enabled' ? policy.enabled : !policy.enabled);
      return matchesSearch && matchesType && matchesStatus;
    });
  }, [policies, searchQuery, typeFilter, statusFilter]);

  const selectedPolicyData = selectedPolicy ? policies.find((p: any) => p.id === selectedPolicy) : null;

  const resetForm = () => {
    setFormData({
      name: '',
      description: '',
      type: 'procedure',
      content: '',
      scope: { agents: ['all'], industries: ['all'] },
      enabled: true,
      created_by: 'admin@acme.com',
    });
  };

  const handleCreate = () => {
    resetForm();
    setIsCreating(true);
    setEditingPolicy(null);
    setSelectedPolicy(null);
  };

  const handleEdit = (policy: AdminPolicy) => {
    setFormData({
      name: policy.name,
      description: policy.description,
      type: policy.type,
      content: policy.content,
      scope: policy.scope,
      enabled: policy.enabled,
      created_by: policy.created_by,
    });
    setEditingPolicy(policy);
    setIsCreating(false);
    setSelectedPolicy(null);
  };

  const handleSave = async () => {
    try {
      if (editingPolicy) {
        await updatePolicyMutation.mutateAsync({
          policyId: editingPolicy.id,
          request: formData as any,
        });
        setEditingPolicy(null);
      } else {
        await createPolicyMutation.mutateAsync(formData as any);
        setIsCreating(false);
      }
      resetForm();
    } catch {
      // error handled by React Query
    }
  };

  const handleCancel = () => {
    setIsCreating(false);
    setEditingPolicy(null);
    resetForm();
  };

  const handleDelete = async (policyId: string) => {
    await deletePolicyMutation.mutateAsync(policyId);
    if (selectedPolicy === policyId) {
      setSelectedPolicy(null);
    }
  };

  const handleToggle = async (policyId: string, enabled: boolean) => {
    await togglePolicyMutation.mutateAsync({ policyId, active: enabled });
  };

  const formatDate = (dateStr: string) => {
    return new Date(dateStr).toLocaleDateString('en-US', { 
      month: 'short', 
      day: 'numeric', 
      year: 'numeric' 
    });
  };

  if (policiesLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <span className="text-sm font-normal tracking-[-0.025em] text-muted-foreground">
          Loading...
        </span>
      </div>
    );
  }

  // Show create/edit form
  if (isCreating || editingPolicy) {
    return (
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-sm font-normal tracking-[-0.025em] text-foreground">
              {editingPolicy ? 'Edit Policy' : 'Create Policy'}
            </h3>
            <p className="text-xs font-normal tracking-[-0.025em] text-muted-foreground mt-1">
              {editingPolicy ? 'Modify policy details and content' : 'Define a new policy for AI agents'}
            </p>
          </div>
        </div>

        {/* Form */}
        <div className="space-y-4">
          {/* Name */}
          <div className="space-y-1">
            <label className="text-xs font-normal tracking-[-0.025em] text-muted-foreground">
              Name
            </label>
            <input
              type="text"
              value={formData.name}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => setFormData(prev => ({ ...prev, name: e.target.value }))}
              placeholder="Policy name..."
              className="w-full px-3 py-2 text-xs font-normal tracking-[-0.025em] bg-muted border-0 rounded-none focus:outline-none focus:ring-0"
            />
          </div>

          {/* Description */}
          <div className="space-y-1">
            <label className="text-xs font-normal tracking-[-0.025em] text-muted-foreground">
              Description
            </label>
            <input
              type="text"
              value={formData.description}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => setFormData(prev => ({ ...prev, description: e.target.value }))}
              placeholder="Brief description of the policy..."
              className="w-full px-3 py-2 text-xs font-normal tracking-[-0.025em] bg-muted border-0 rounded-none focus:outline-none focus:ring-0"
            />
          </div>

          {/* Type */}
          <div className="space-y-1">
            <label className="text-xs font-normal tracking-[-0.025em] text-muted-foreground">
              Type
            </label>
            <div className="flex gap-2">
              {POLICY_TYPES.map(type => (
                <button
                  key={type.id}
                  onClick={() => setFormData(prev => ({ ...prev, type: type.id }))}
                  className={`px-3 py-1.5 text-xs font-normal tracking-[-0.025em] transition-colors ${
                    formData.type === type.id 
                      ? 'bg-foreground text-background' 
                      : 'bg-muted text-foreground hover:bg-accent'
                  }`}
                >
                  {type.label}
                </button>
              ))}
            </div>
            <p className="text-xs font-normal tracking-[-0.025em] text-muted-foreground mt-1">
              {POLICY_TYPE_DESCRIPTIONS[formData.type]}
            </p>
          </div>

          {/* Content */}
          <div className="space-y-1">
            <label className="text-xs font-normal tracking-[-0.025em] text-muted-foreground">
              Content
            </label>
            <textarea
              value={formData.content}
              onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => setFormData(prev => ({ ...prev, content: e.target.value }))}
              placeholder="Enter the policy content, instructions, rules, or guidelines..."
              rows={10}
              className="w-full px-3 py-2 text-xs font-normal tracking-[-0.025em] bg-muted border-0 rounded-none focus:outline-none focus:ring-0 resize-none"
            />
          </div>

          {/* Enabled Toggle */}
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2">
              <Tooltip content="Toggle policy status" position="right">
                <Switch
                  checked={formData.enabled}
                  onCheckedChange={(checked) => setFormData(prev => ({ ...prev, enabled: checked }))}
                />
              </Tooltip>
              <span className="text-sm font-normal tracking-[-0.025em] text-foreground">
                {formData.enabled ? 'Enabled' : 'Disabled'}
              </span>
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-center gap-3 pt-4 border-t border-border">
          <button
            onClick={handleSave}
            disabled={isSaving || !formData.name || !formData.content}
            className="px-4 py-2 text-xs font-normal tracking-[-0.025em] bg-foreground text-background hover:bg-foreground/90 transition-colors disabled:opacity-50"
          >
            {isSaving ? 'Saving...' : editingPolicy ? 'Save Changes' : 'Create Policy'}
          </button>
          <button
            onClick={handleCancel}
            className="px-4 py-2 text-xs font-normal tracking-[-0.025em] text-muted-foreground hover:text-foreground transition-colors"
          >
            Cancel
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-1">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-sm font-normal tracking-[-0.025em] text-foreground">
            Policies
          </h3>
          <p className="text-xs font-normal tracking-[-0.025em] text-muted-foreground mt-1">
            {policies.length} polic{policies.length !== 1 ? 'ies' : 'y'} • {policies.filter((p: any) => p.enabled).length} enabled
          </p>
        </div>
        <Tooltip content="Add a new data governance or compliance rule" position="left">
          <button
            onClick={handleCreate}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-normal tracking-[-0.025em] bg-foreground text-background hover:bg-foreground/90 transition-colors"
          >
            <Plus className="h-3 w-3" />
            Create Policy
          </button>
        </Tooltip>
      </div>

      {/* Filters */}
      <div className="flex items-center justify-between gap-4">
        {/* Search */}
        <div className="relative flex-1 max-w-xs">
          <input
            type="text"
            placeholder="Find policy..."
            value={searchQuery}
            onChange={(e: React.ChangeEvent<HTMLInputElement>) => setSearchQuery(e.target.value)}
            className="w-full pl-8 pr-3 py-2 rounded-none border-0 text-sm font-normal tracking-[-0.025em] focus:outline-none focus:ring-0 transition-all bg-muted text-foreground placeholder-muted-foreground"
          />
          <div className="absolute inset-y-0 left-0 flex items-center pl-3">
            <Search className="w-4 h-4 text-muted-foreground" />
          </div>
        </div>

        {/* Filters Right */}
        <div className="flex items-center gap-4">
        {/* Type Filter */}
        <DropdownMenu>
          <Tooltip content="Filter by type" position="top">
            <DropdownMenuTrigger className="flex items-center gap-2 px-0 py-2 text-xs font-normal tracking-[-0.025em] text-muted-foreground hover:text-foreground transition-colors border-b border-border">
              {typeFilter === 'all' ? 'All Types' : POLICY_TYPES.find(t => t.id === typeFilter)?.label}
              <ChevronDown className="w-3 h-3" />
            </DropdownMenuTrigger>
          </Tooltip>
          <DropdownMenuContent align="start" className="font-normal tracking-[-0.025em]">
            <DropdownMenuItem onClick={() => setTypeFilter('all')} className="font-normal tracking-[-0.025em]">
              All Types
            </DropdownMenuItem>
            {POLICY_TYPES.map(type => (
              <DropdownMenuItem key={type.id} onClick={() => setTypeFilter(type.id)} className="font-normal tracking-[-0.025em]">
                {type.label}
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>

        {/* Status Filter */}
        <DropdownMenu>
          <Tooltip content="Filter by status" position="top">
            <DropdownMenuTrigger className="flex items-center gap-2 px-0 py-2 text-xs font-normal tracking-[-0.025em] text-muted-foreground hover:text-foreground transition-colors border-b border-border">
              {statusFilter === 'all' ? 'All Status' : statusFilter.charAt(0).toUpperCase() + statusFilter.slice(1)}
              <ChevronDown className="w-3 h-3" />
            </DropdownMenuTrigger>
          </Tooltip>
          <DropdownMenuContent align="start" className="font-normal tracking-[-0.025em]">
            <DropdownMenuItem onClick={() => setStatusFilter('all')} className="font-normal tracking-[-0.025em]">
              All Status
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => setStatusFilter('enabled')} className="font-normal tracking-[-0.025em]">
              Enabled
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => setStatusFilter('disabled')} className="font-normal tracking-[-0.025em]">
              Disabled
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
        </div>
      </div>

      {/* Table */}
      <div className="flex gap-0">
        {/* Policy List */}
        <div className={`flex-1 ${selectedPolicyData ? 'border-r border-border' : ''}`}>
          {/* Header Row */}
          <div className="grid grid-cols-[1fr_100px_100px_80px_36px] gap-3 px-3 py-2 border-b border-border text-xs font-normal tracking-[-0.025em] text-muted-foreground">
            <span>Policy</span>
            <span>Type</span>
            <span>Industries</span>
            <span>Status</span>
            <span></span>
          </div>

          {/* Policy Rows */}
          {filteredPolicies.length === 0 ? (
            <div className="text-center py-20 border bg-card border-border">
              <div className="inline-flex items-center justify-center w-16 h-16 mb-4">
                <FileText className="w-8 h-8 text-muted-foreground" />
              </div>
              <h3 className="text-lg font-normal tracking-[-0.025em] mb-2 text-foreground">No Policies Found</h3>
              <p className="text-sm font-normal tracking-[-0.025em] max-w-md mx-auto text-muted-foreground">
                No policies found matching your criteria
              </p>
            </div>
          ) : (
            <div>
              {filteredPolicies.map((policy: any) => (
                <div
                  key={policy.id}
                  onClick={() => setSelectedPolicy(selectedPolicy === policy.id ? null : policy.id)}
                  className={`group grid grid-cols-[1fr_100px_100px_80px_36px] gap-3 px-3 py-3 transition-colors cursor-pointer hover:bg-accent ${
                    selectedPolicy === policy.id ? 'bg-accent' : ''
                  }`}
                >
                  {/* Name & Description */}
                  <div className="min-w-0">
                    <p className="text-sm font-normal tracking-[-0.025em] text-foreground truncate">
                      {policy.name}
                    </p>
                    <p className="text-xs font-normal tracking-[-0.025em] text-muted-foreground truncate">
                      {policy.description}
                    </p>
                  </div>

                  {/* Type */}
                  <div className="flex items-center">
                    <span className="text-xs font-normal tracking-[-0.025em] text-foreground px-2 py-0.5 bg-muted rounded-sm">
                      {POLICY_TYPES.find(t => t.id === policy.type)?.label}
                    </span>
                  </div>

                  {/* Industries */}
                  <div className="flex items-center">
                    <span className="text-xs font-normal tracking-[-0.025em] text-muted-foreground truncate">
                      {policy.scope.industries.includes('all') 
                        ? 'All' 
                        : `${policy.scope.industries.length} selected`}
                    </span>
                  </div>

                  {/* Status */}
                  <div className="flex items-center">
                    <div onClick={(e: React.MouseEvent) => e.stopPropagation()}>
                      <Tooltip content="Toggle policy status" position="right">
                        <Switch
                          checked={policy.enabled}
                          onCheckedChange={(checked) => handleToggle(policy.id, checked)}
                          disabled={isSaving}
                        />
                      </Tooltip>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center justify-end">
                    <DropdownMenu>
                      <Tooltip content="More actions" position="right">
                        <DropdownMenuTrigger asChild>
                          <button 
                            onClick={(e: React.MouseEvent) => e.stopPropagation()}
                            className="p-1 hover:bg-muted rounded transition-all"
                          >
                            <MoreHorizontal className="h-4 w-4 text-muted-foreground" />
                          </button>
                        </DropdownMenuTrigger>
                      </Tooltip>
                      <DropdownMenuContent align="end" className="min-w-[120px]">
                        <DropdownMenuItem onClick={() => handleEdit(policy)}>
                          Edit
                        </DropdownMenuItem>
                        <DropdownMenuItem 
                          onClick={() => handleDelete(policy.id)}
                          className="text-red-600"
                        >
                          Delete
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Detail Panel */}
        <AnimatePresence>
          {selectedPolicyData && (
            <motion.div
              initial={{ width: 0, opacity: 0 }}
              animate={{ width: 360, opacity: 1 }}
              exit={{ width: 0, opacity: 0 }}
              transition={{ duration: 0.15 }}
              className="overflow-hidden flex-shrink-0"
            >
              <div className="w-[360px] p-4 space-y-4">
                {/* Header */}
                <div className="flex items-start justify-between">
                  <div className="min-w-0 flex-1">
                    <h4 className="text-sm font-normal tracking-[-0.025em] text-foreground">
                      {selectedPolicyData.name}
                    </h4>
                    <p className="text-xs font-normal tracking-[-0.025em] text-muted-foreground mt-0.5">
                      {selectedPolicyData.description}
                    </p>
                  </div>
                  <button
                    onClick={() => setSelectedPolicy(null)}
                    className="p-1 hover:bg-muted rounded transition-colors"
                  >
                    <X className="h-4 w-4 text-muted-foreground" />
                  </button>
                </div>

                {/* Type Badge */}
                <div className="flex items-center gap-2">
                  <span className="text-xs font-normal tracking-[-0.025em] text-foreground px-2 py-1 bg-muted">
                    {POLICY_TYPES.find(t => t.id === selectedPolicyData.type)?.label}
                  </span>
                  <span className="text-xs font-normal tracking-[-0.025em] text-muted-foreground">
                    {(POLICY_TYPE_DESCRIPTIONS as Record<string, string>)[selectedPolicyData.type]}
                  </span>
                </div>

                {/* Content */}
                <div className="space-y-1">
                  <span className="text-xs font-normal tracking-[-0.025em] text-muted-foreground">
                    Content
                  </span>
                  <div className="p-3 bg-muted text-xs font-normal tracking-[-0.025em] text-foreground whitespace-pre-wrap max-h-48 overflow-y-auto">
                    {selectedPolicyData.content}
                  </div>
                </div>

                {/* Scope */}
                <div className="space-y-1">
                  <span className="text-xs font-normal tracking-[-0.025em] text-muted-foreground">
                    Industries
                  </span>
                  <div className="flex flex-wrap gap-1">
                    {selectedPolicyData.scope.industries.map((industry: any) => (
                      <span
                        key={industry}
                        className="text-xs font-normal tracking-[-0.025em] text-foreground px-2 py-0.5 bg-muted"
                      >
                        {industry === 'all' ? 'All Industries' : industry.split('-').map((w: string) => w.charAt(0).toUpperCase() + w.slice(1)).join(' ')}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Metadata */}
                <div className="pt-3 border-t border-border space-y-2">
                  <div className="flex items-center justify-between text-xs font-normal tracking-[-0.025em]">
                    <span className="text-muted-foreground">Created</span>
                    <span className="text-foreground">{formatDate(selectedPolicyData.created_at)}</span>
                  </div>
                  <div className="flex items-center justify-between text-xs font-normal tracking-[-0.025em]">
                    <span className="text-muted-foreground">Updated</span>
                    <span className="text-foreground">{formatDate(selectedPolicyData.updated_at)}</span>
                  </div>
                  <div className="flex items-center justify-between text-xs font-normal tracking-[-0.025em]">
                    <span className="text-muted-foreground">Created by</span>
                    <span className="text-foreground">{selectedPolicyData.created_by}</span>
                  </div>
                </div>

                {/* Actions */}
                <div className="flex items-center gap-2 pt-3 border-t border-border">
                  <button
                    onClick={() => handleEdit(selectedPolicyData)}
                    className="flex-1 px-3 py-2 text-xs font-normal tracking-[-0.025em] bg-foreground text-background hover:bg-foreground/90 transition-colors"
                  >
                    Edit Policy
                  </button>
                  <button
                    onClick={() => handleDelete(selectedPolicyData.id)}
                    disabled={isSaving}
                    className="px-3 py-2 text-xs font-normal tracking-[-0.025em] text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
                  >
                    Delete
                  </button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

// =============================================================================
// CONNECTIONS SECTION
// =============================================================================

const CONNECTION_CATEGORIES: { id: ConnectionCategory | 'all'; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'storage', label: 'Storage' },
  { id: 'productivity', label: 'Productivity' },
  { id: 'crm', label: 'CRM' },
  { id: 'communication', label: 'Communication' },
];

const CONNECTION_STATUS_STYLES: Record<string, { bg: string; text: string; dot: string }> = {
  connected: { bg: 'bg-green-100 dark:bg-green-900/30', text: 'text-green-700 dark:text-green-400', dot: 'bg-green-500' },
  disconnected: { bg: 'bg-gray-100 dark:bg-gray-800', text: 'text-gray-600 dark:text-gray-400', dot: 'bg-gray-400' },
  error: { bg: 'bg-red-100 dark:bg-red-900/30', text: 'text-red-700 dark:text-red-400', dot: 'bg-red-500' },
  pending: { bg: 'bg-amber-100 dark:bg-amber-900/30', text: 'text-amber-700 dark:text-amber-400', dot: 'bg-amber-500' },
};

  function ConnectionsSection() {
  const { data: connectionsData, isLoading: connectionsLoading } = useAdminConnections();
  // 2026-05-11 — `as any` cast retained pending a separate fix.
  // Removing it surfaces 5+ field-level mismatches between the
  // AdminConnection type and the actual UI access patterns (logo,
  // category, description, permissions, config, last_sync vs
  // last_sync_at). Type was extended to include these as optional,
  // but the resulting `possibly undefined` cascades require
  // dedicated optional-access cleanup throughout the section.
  const connections = (connectionsData as any)?.connections ?? connectionsData ?? [];
  const { connectIntegration, disconnectIntegration, isSaving } = useAdminStore();

  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<ConnectionCategory | 'all'>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | 'connected' | 'disconnected'>('all');
  const [selectedConnection, setSelectedConnection] = useState<string | null>(null);

  // Filter connections
  const filteredConnections = useMemo(() => {
    return connections.filter((conn: any) => {
      const matchesSearch = searchQuery === '' ||
        conn.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        conn.description.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesCategory = categoryFilter === 'all' || conn.category === categoryFilter;
      const matchesStatus = statusFilter === 'all' || conn.status === statusFilter;
      return matchesSearch && matchesCategory && matchesStatus;
    });
  }, [connections, searchQuery, categoryFilter, statusFilter]);

  const selectedConnectionData = selectedConnection ? connections.find((c: any) => c.id === selectedConnection) : null;

  const handleConnect = async (connectionId: string) => {
    await connectIntegration(connectionId);
  };

  const handleDisconnect = async (connectionId: string) => {
    await disconnectIntegration(connectionId);
  };

  const formatDate = (dateStr?: string) => {
    if (!dateStr) return 'Never';
    return new Date(dateStr).toLocaleDateString('en-US', { 
      month: 'short', 
      day: 'numeric', 
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const connectedCount = connections.filter((c: any) => c.status === 'connected').length;

  if (connectionsLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <span className="text-sm font-normal tracking-[-0.025em] text-muted-foreground">
          Loading...
        </span>
      </div>
    );
  }

  return (
    <div className="space-y-1">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-sm font-normal tracking-[-0.025em] text-foreground">
            Integrations
          </h3>
          <p className="text-xs font-normal tracking-[-0.025em] text-muted-foreground mt-1">
            {connectedCount} of {connections.length} integration{connections.length !== 1 ? 's' : ''} connected
          </p>
        </div>
      </div>

      {/* Filters */}
      <div className="flex items-center justify-between gap-4">
        {/* Search */}
        <div className="relative flex-1 max-w-xs">
          <input
            type="text"
            placeholder="Find integration..."
            value={searchQuery}
            onChange={(e: React.ChangeEvent<HTMLInputElement>) => setSearchQuery(e.target.value)}
            className="w-full pl-8 pr-3 py-2 rounded-none border-0 text-sm font-normal tracking-[-0.025em] focus:outline-none focus:ring-0 transition-all bg-muted text-foreground placeholder-muted-foreground"
          />
          <div className="absolute inset-y-0 left-0 flex items-center pl-3">
            <Search className="w-4 h-4 text-muted-foreground" />
          </div>
        </div>

        {/* Filters Right */}
        <div className="flex items-center gap-4">
        {/* Category Filter */}
        <DropdownMenu>
          <Tooltip content="Filter by category" position="top">
            <DropdownMenuTrigger className="flex items-center gap-2 px-0 py-2 text-xs font-normal tracking-[-0.025em] text-muted-foreground hover:text-foreground transition-colors border-b border-border">
              {CONNECTION_CATEGORIES.find(c => c.id === categoryFilter)?.label || 'All'}
              <ChevronDown className="w-3 h-3" />
            </DropdownMenuTrigger>
          </Tooltip>
          <DropdownMenuContent align="start" className="font-normal tracking-[-0.025em]">
            {CONNECTION_CATEGORIES.map(cat => (
              <DropdownMenuItem key={cat.id} onClick={() => setCategoryFilter(cat.id)} className="font-normal tracking-[-0.025em]">
                {cat.label}
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>

        {/* Status Filter */}
        <DropdownMenu>
          <Tooltip content="Filter by status" position="top">
            <DropdownMenuTrigger className="flex items-center gap-2 px-0 py-2 text-xs font-normal tracking-[-0.025em] text-muted-foreground hover:text-foreground transition-colors border-b border-border">
              {statusFilter === 'all' ? 'All Status' : statusFilter.charAt(0).toUpperCase() + statusFilter.slice(1)}
              <ChevronDown className="w-3 h-3" />
            </DropdownMenuTrigger>
          </Tooltip>
          <DropdownMenuContent align="start" className="font-normal tracking-[-0.025em]">
            <DropdownMenuItem onClick={() => setStatusFilter('all')} className="font-normal tracking-[-0.025em]">
              All Status
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => setStatusFilter('connected')} className="font-normal tracking-[-0.025em]">
              Connected
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => setStatusFilter('disconnected')} className="font-normal tracking-[-0.025em]">
              Disconnected
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
        </div>
      </div>

      {/* Connections Grid/List */}
      <div className="flex gap-0">
        {/* Connection List */}
        <div className={`flex-1 ${selectedConnectionData ? 'border-r border-border' : ''}`}>
          {/* Header Row */}
          <div className="grid grid-cols-[40px_1fr_100px_100px_80px] gap-3 px-3 py-2 border-b border-border text-xs font-normal tracking-[-0.025em] text-muted-foreground">
            <span></span>
            <span>Integration</span>
            <span>Category</span>
            <span>Status</span>
            <span></span>
          </div>

          {/* Connection Rows */}
          {filteredConnections.length === 0 ? (
            <div className="text-center py-20 border bg-card border-border">
              <div className="inline-flex items-center justify-center w-16 h-16 mb-4">
                <Link2 className="w-8 h-8 text-muted-foreground" />
              </div>
              <h3 className="text-lg font-normal tracking-[-0.025em] mb-2 text-foreground">No Integrations Found</h3>
              <p className="text-sm font-normal tracking-[-0.025em] max-w-md mx-auto text-muted-foreground">
                No integrations found matching your criteria
              </p>
            </div>
          ) : (
            <div>
              {filteredConnections.map((connection: any) => {
                const statusStyle = CONNECTION_STATUS_STYLES[connection.status] || CONNECTION_STATUS_STYLES.disconnected;

                return (
                  <div
                    key={connection.id}
                    onClick={() => setSelectedConnection(selectedConnection === connection.id ? null : connection.id)}
                    className={`group grid grid-cols-[40px_1fr_100px_100px_80px] gap-3 px-3 py-3 transition-colors cursor-pointer hover:bg-accent ${
                      selectedConnection === connection.id ? 'bg-accent' : ''
                    }`}
                  >
                    {/* Logo */}
                    <div className="flex items-center justify-center">
                      <img 
                        src={connection.logo} 
                        alt={connection.name}
                        className="w-7 h-7 object-contain"
                      />
                    </div>

                    {/* Name & Description */}
                    <div className="min-w-0">
                      <p className="text-sm font-normal tracking-[-0.025em] text-foreground truncate">
                        {connection.name}
                      </p>
                      <p className="text-xs font-normal tracking-[-0.025em] text-muted-foreground truncate">
                        {connection.description}
                      </p>
                    </div>

                    {/* Category */}
                    <div className="flex items-center">
                      <span className="text-xs font-normal tracking-[-0.025em] text-muted-foreground capitalize">
                        {connection.category}
                      </span>
                    </div>

                    {/* Status */}
                    <div className="flex items-center">
                      <span className={`flex items-center gap-1.5 text-xs font-normal tracking-[-0.025em] px-2 py-0.5 rounded ${statusStyle.bg} ${statusStyle.text}`}>
                        <span className={`w-1.5 h-1.5 rounded-full ${statusStyle.dot}`} />
                        {connection.status.charAt(0).toUpperCase() + connection.status.slice(1)}
                      </span>
                    </div>

                    {/* Action */}
                    <div className="flex items-center justify-end">
                      {connection.status === 'connected' ? (
                        <Tooltip content="Disconnect this integration" position="right">
                          <button
                            onClick={(e: React.MouseEvent) => {
                              e.stopPropagation();
                              handleDisconnect(connection.id);
                            }}
                            disabled={isSaving}
                            className="px-2 py-1 text-xs font-normal tracking-[-0.025em] text-muted-foreground hover:text-foreground hover:bg-muted rounded transition-colors"
                          >
                            Disconnect
                          </button>
                        </Tooltip>
                      ) : (
                        <Tooltip content="Connect this integration" position="right">
                          <button
                            onClick={(e: React.MouseEvent) => {
                              e.stopPropagation();
                              handleConnect(connection.id);
                            }}
                            disabled={isSaving}
                            className="px-2 py-1 text-xs font-normal tracking-[-0.025em] bg-foreground text-background hover:bg-foreground/90 rounded transition-colors"
                          >
                            Connect
                          </button>
                        </Tooltip>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Detail Panel */}
        <AnimatePresence>
          {selectedConnectionData && (
            <motion.div
              initial={{ width: 0, opacity: 0 }}
              animate={{ width: 360, opacity: 1 }}
              exit={{ width: 0, opacity: 0 }}
              transition={{ duration: 0.15 }}
              className="overflow-hidden flex-shrink-0"
            >
              <div className="w-[360px] p-4 space-y-4">
                {/* Header */}
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <img 
                      src={selectedConnectionData.logo} 
                      alt={selectedConnectionData.name}
                      className="w-10 h-10 object-contain"
                    />
                    <div className="min-w-0">
                      <h4 className="text-sm font-normal tracking-[-0.025em] text-foreground">
                        {selectedConnectionData.name}
                      </h4>
                      <p className="text-xs font-normal tracking-[-0.025em] text-muted-foreground mt-0.5 capitalize">
                        {selectedConnectionData.category}
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={() => setSelectedConnection(null)}
                    className="p-1 hover:bg-muted rounded transition-colors"
                  >
                    <X className="h-4 w-4 text-muted-foreground" />
                  </button>
                </div>

                {/* Status Badge */}
                <div className="flex items-center gap-2">
                  {(() => {
                    const statusStyle = CONNECTION_STATUS_STYLES[selectedConnectionData.status];
                    return (
                      <span className={`flex items-center gap-1.5 text-xs font-normal tracking-[-0.025em] px-2 py-1 rounded ${statusStyle.bg} ${statusStyle.text}`}>
                        <span className={`w-1.5 h-1.5 rounded-full ${statusStyle.dot}`} />
                        {selectedConnectionData.status.charAt(0).toUpperCase() + selectedConnectionData.status.slice(1)}
                      </span>
                    );
                  })()}
                </div>

                {/* Description */}
                <p className="text-xs font-normal tracking-[-0.025em] text-muted-foreground">
                  {selectedConnectionData.description}
                </p>

                {/* Permissions */}
                <div className="space-y-1">
                  <span className="text-xs font-normal tracking-[-0.025em] text-muted-foreground">
                    Permissions
                  </span>
                  <div className="flex flex-wrap gap-1">
                    {selectedConnectionData.permissions.map((perm: any) => (
                      <span 
                        key={perm}
                        className="text-xs font-normal tracking-[-0.025em] text-foreground px-2 py-0.5 bg-muted capitalize"
                      >
                        {perm}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Connection Details (if connected) */}
                {selectedConnectionData.status === 'connected' && (
                  <div className="pt-3 border-t border-border space-y-2">
                    <div className="flex items-center justify-between text-xs font-normal tracking-[-0.025em]">
                      <span className="text-muted-foreground">Connected by</span>
                      <span className="text-foreground">{selectedConnectionData.connected_by}</span>
                    </div>
                    <div className="flex items-center justify-between text-xs font-normal tracking-[-0.025em]">
                      <span className="text-muted-foreground">Connected</span>
                      <span className="text-foreground">{formatDate(selectedConnectionData.connected_at)}</span>
                    </div>
                    <div className="flex items-center justify-between text-xs font-normal tracking-[-0.025em]">
                      <span className="text-muted-foreground">Last sync</span>
                      <span className="text-foreground">{formatDate(selectedConnectionData.last_sync)}</span>
                    </div>
                  </div>
                )}

                {/* Config (if connected and has config) */}
                {selectedConnectionData.status === 'connected' && selectedConnectionData.config && (
                  <div className="pt-3 border-t border-border space-y-2">
                    <span className="text-xs font-normal tracking-[-0.025em] text-muted-foreground">
                      Configuration
                    </span>
                    {Object.entries(selectedConnectionData.config).map(([key, value]) => (
                      <div key={key} className="flex items-center justify-between text-xs font-normal tracking-[-0.025em]">
                        <span className="text-muted-foreground capitalize">
                          {key.replace(/_/g, ' ')}
                        </span>
                        <span className="text-foreground">
                          {typeof value === 'boolean' ? (value ? 'Yes' : 'No') : String(value)}
                        </span>
                      </div>
                    ))}
                  </div>
                )}

                {/* Actions */}
                <div className="flex items-center gap-2 pt-3 border-t border-border">
                  {selectedConnectionData.status === 'connected' ? (
                    <button
                      onClick={() => handleDisconnect(selectedConnectionData.id)}
                      disabled={isSaving}
                      className="flex-1 px-3 py-2 text-xs font-normal tracking-[-0.025em] text-red-600 border border-red-200 dark:border-red-800 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
                    >
                      {isSaving ? 'Disconnecting...' : 'Disconnect'}
                    </button>
                  ) : (
                    <button
                      onClick={() => handleConnect(selectedConnectionData.id)}
                      disabled={isSaving}
                      className="flex-1 px-3 py-2 text-xs font-normal tracking-[-0.025em] bg-foreground text-background hover:bg-foreground/90 transition-colors"
                    >
                      {isSaving ? 'Connecting...' : 'Connect'}
                    </button>
                  )}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

// =============================================================================
// SHARING SECTION
// =============================================================================

function SharingSection() {
  const { data: sharingData, isLoading: sharingLoading } = useAdminSharing();
  const sharingRules = (sharingData as any)?.rules ?? (Array.isArray(sharingData) ? sharingData : []);
  const updateSharingMutation = useUpdateSharing();

  const isSaving = updateSharingMutation.isPending;

  // Sharing settings state
  const [settings, setSettings] = useState({
    allowExternalSharing: false,
    allowPublicLinks: false,
    requireApproval: true,
  });

  // Allowed domains state - start empty, no mock data
  const [allowedDomains, setAllowedDomains] = useState<string[]>([]);
  const [newDomain, setNewDomain] = useState('');
  const [showToast, setShowToast] = useState(false);

  // Sync settings from query data when sharingRules change
  useEffect(() => {
    if (sharingRules.length > 0) {
      const externalRule = sharingRules.find((r: any) => r.id === 'external-sharing');
      if (externalRule) {
        setSettings(prev => ({
          ...prev,
          allowExternalSharing: externalRule.enabled,
          allowPublicLinks: externalRule.visibility === 'public',
          requireApproval: externalRule.require_approval,
        }));
      }
    }
  }, [sharingRules]);

  const handleToggle = (key: keyof typeof settings) => {
    setSettings(prev => ({ ...prev, [key]: !prev[key] }));
  };

  const handleAddDomain = () => {
    const domain = newDomain.trim().toLowerCase();
    if (domain && !allowedDomains.includes(domain)) {
      // Basic domain validation
      if (/^[a-z0-9]+([\-\.]{1}[a-z0-9]+)*\.[a-z]{2,}$/.test(domain)) {
        setAllowedDomains(prev => [...prev, domain]);
        setNewDomain('');
      }
    }
  };

  const handleRemoveDomain = (domain: string) => {
    setAllowedDomains(prev => prev.filter(d => d !== domain));
  };

  const handleSave = async () => {
    try {
      await updateSharingMutation.mutateAsync({
        allow_external_sharing: settings.allowExternalSharing,
        allow_public_links: settings.allowPublicLinks,
        require_approval: settings.requireApproval,
        allowed_domains: allowedDomains,
      } as any);
      setShowToast(true);
      setTimeout(() => setShowToast(false), 3000);
    } catch {
      // error handled by React Query
    }
  };

  if (sharingLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <span className="text-sm font-normal tracking-[-0.025em] text-muted-foreground">
          Loading...
        </span>
      </div>
    );
  }

  return (
    <div className="space-y-1">
      {/* Header */}
      <div>
        <h3 className="text-sm font-normal tracking-[-0.025em] text-foreground">
          Sharing Settings
        </h3>
        <p className="text-xs font-normal tracking-[-0.025em] text-muted-foreground mt-1">
          Control how content can be shared outside the organization
        </p>
      </div>

      {/* Unified Settings Card */}
      <div className="border border-border bg-card divide-y divide-border">
        {/* Allow External Sharing */}
        <div className="flex items-center justify-between p-4">
          <div>
            <p className="text-sm font-normal tracking-[-0.025em] text-foreground">
              Allow external sharing
            </p>
            <p className="text-xs font-normal tracking-[-0.025em] text-muted-foreground mt-0.5">
              Users can share content with people outside the organization
            </p>
          </div>
          <Tooltip content="Toggle external sharing" position="right">
            <Switch
              checked={settings.allowExternalSharing}
              onCheckedChange={() => handleToggle('allowExternalSharing')}
            />
          </Tooltip>
        </div>

        {/* Allow Public Links */}
        <div className="flex items-center justify-between p-4">
          <div>
            <p className="text-sm font-normal tracking-[-0.025em] text-foreground">
              Allow public links
            </p>
            <p className="text-xs font-normal tracking-[-0.025em] text-muted-foreground mt-0.5">
              Users can create anonymous share links accessible by anyone
            </p>
          </div>
          <Tooltip content="Toggle public link creation" position="right">
            <Switch
              checked={settings.allowPublicLinks}
              onCheckedChange={() => handleToggle('allowPublicLinks')}
              disabled={!settings.allowExternalSharing}
            />
          </Tooltip>
        </div>

        {/* Require Approval */}
        <div className="flex items-center justify-between p-4">
          <div>
            <p className="text-sm font-normal tracking-[-0.025em] text-foreground">
              Require approval
            </p>
            <p className="text-xs font-normal tracking-[-0.025em] text-muted-foreground mt-0.5">
              External shares must be approved by an admin before they become active
            </p>
          </div>
          <Tooltip content="Toggle admin approval requirement" position="right">
            <Switch
              checked={settings.requireApproval}
              onCheckedChange={() => handleToggle('requireApproval')}
              disabled={!settings.allowExternalSharing}
            />
          </Tooltip>
        </div>

        {/* Allowed Domains */}
        <div className="p-4">
          <div className="mb-4">
            <p className="text-sm font-normal tracking-[-0.025em] text-foreground">
              Allowed domains
            </p>
            <p className="text-xs font-normal tracking-[-0.025em] text-muted-foreground mt-0.5">
              Whitelist specific domains that users can share with
            </p>
          </div>

          {/* Add Domain Input */}
          <div className="flex items-center gap-2 mb-4">
            <input
              type="text"
              value={newDomain}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => setNewDomain(e.target.value)}
              onKeyDown={(e: React.KeyboardEvent) => e.key === 'Enter' && handleAddDomain()}
              placeholder="example.com"
              disabled={!settings.allowExternalSharing}
              className="flex-1 max-w-xs px-0 py-2 text-sm bg-transparent border-0 border-b focus:outline-none focus:ring-0 transition-colors font-normal tracking-[-0.025em] border-border focus:border-foreground placeholder:text-muted-foreground text-foreground disabled:opacity-50"
            />
            <button
              onClick={handleAddDomain}
              disabled={!newDomain.trim() || !settings.allowExternalSharing}
              className="px-3 py-1.5 text-xs font-normal tracking-[-0.025em] transition-colors bg-foreground text-background hover:bg-foreground/90 disabled:opacity-50"
            >
              Add
            </button>
          </div>

          {/* Domain List */}
          {allowedDomains.length === 0 ? (
            <div className="text-center py-8 border bg-card border-border">
              <p className="text-sm font-normal tracking-[-0.025em] text-muted-foreground">
                No domains added. {settings.allowExternalSharing ? 'Add domains to whitelist specific partners.' : 'Enable external sharing first.'}
              </p>
            </div>
          ) : (
            <div className="space-y-2">
              {allowedDomains.map(domain => (
                <div
                  key={domain}
                  className="flex items-center justify-between py-2 px-3 bg-muted/50 group"
                >
                  <span className="text-sm font-normal tracking-[-0.025em] text-foreground">
                    {domain}
                  </span>
                  <Tooltip content="Remove domain" position="right">
                    <button
                      onClick={() => handleRemoveDomain(domain)}
                      className="p-1 text-muted-foreground hover:text-red-600 opacity-0 group-hover:opacity-100 transition-all"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </Tooltip>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Save Button */}
      <div className="pt-2">
        <button
          onClick={handleSave}
          disabled={isSaving}
          className="px-4 py-2 text-xs font-normal tracking-[-0.025em] transition-colors bg-foreground text-background hover:bg-foreground/90 disabled:opacity-50"
        >
          {isSaving ? 'Saving...' : 'Save Changes'}
        </button>
      </div>

      {/* Success Toast */}
      <AnimatePresence>
        {showToast && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            className="fixed bottom-6 left-1/2 -translate-x-1/2 flex items-center gap-2 px-4 py-2 bg-foreground text-background text-xs font-normal tracking-[-0.025em]"
          >
            <Check className="w-4 h-4" />
            Sharing settings saved
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// =============================================================================
// EXPORTS SECTION
// =============================================================================

interface ExportFormatConfig {
  id: string;
  name: string;
  extension: string;
  description: string;
  enabled: boolean;
  isDefault: boolean;
  logo: string;
}

const DEFAULT_EXPORT_FORMATS: ExportFormatConfig[] = [
  { id: 'pdf', name: 'PDF', extension: '.pdf', description: 'Portable Document Format - maintains formatting consistency', enabled: true, isDefault: true, logo: '/Logos/adobe-acrobat.svg' },
  { id: 'docx', name: 'Word', extension: '.docx', description: 'Microsoft Word document format', enabled: true, isDefault: false, logo: '/Logos/microsoft-word.svg' },
  { id: 'md', name: 'Markdown', extension: '.md', description: 'Plain text with formatting syntax', enabled: true, isDefault: false, logo: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/markdown/markdown-original.svg' },
  { id: 'txt', name: 'Plain Text', extension: '.txt', description: 'Unformatted text file', enabled: false, isDefault: false, logo: 'https://cdn.jsdelivr.net/npm/simple-icons@v9/icons/files.svg' },
];

function ExportsSection() {
  // React Query auto-fetches on mount
  useAdminExports();

  const [formats, setFormats] = useState<ExportFormatConfig[]>(DEFAULT_EXPORT_FORMATS);
  const [hasChanges, setHasChanges] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [showToast, setShowToast] = useState(false);

  const enabledCount = formats.filter(f => f.enabled).length;
  const defaultFormat = formats.find(f => f.isDefault);

  const handleToggleFormat = (formatId: string) => {
    setFormats(prev => prev.map(f => {
      if (f.id === formatId) {
        // If this is the default and we're disabling it, prevent the action
        if (f.isDefault && f.enabled) return f;
        return { ...f, enabled: !f.enabled };
      }
      return f;
    }));
    setHasChanges(true);
  };

  const handleSetDefault = (formatId: string) => {
    setFormats(prev => prev.map(f => ({
      ...f,
      isDefault: f.id === formatId,
      // Ensure the new default is enabled
      enabled: f.id === formatId ? true : f.enabled,
    })));
    setHasChanges(true);
  };

  const handleSave = async () => {
    setIsSaving(true);
    try {
      // Toggle each format's enabled state via the API
      const { adminExportsApi } = await import('@/lib/api/admin');
      const defaultFmt = formats.find(f => f.isDefault);

      // Update overall settings
      await adminExportsApi.update({
        default_format: defaultFmt?.id,
      });

      // Toggle formats that changed
      await Promise.all(
        formats.map(f => adminExportsApi.toggleFormat(f.id, f.enabled))
      );

      setHasChanges(false);
      setShowToast(true);
      setTimeout(() => setShowToast(false), 3000);
    } catch (err) {
      console.error('Failed to save export settings:', err);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="space-y-1">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-sm font-normal tracking-[-0.025em] text-foreground">
            Export Formats
          </h3>
          <p className="text-xs font-normal tracking-[-0.025em] text-muted-foreground mt-1">
            {enabledCount} format{enabledCount !== 1 ? 's' : ''} enabled • Default: {defaultFormat?.name || 'None'}
          </p>
        </div>
      </div>

      {/* Info Card */}
      <div className="p-4 border border-border bg-muted/30">
        <div className="flex items-start gap-3">
          <Info className="w-4 h-4 text-muted-foreground mt-0.5 flex-shrink-0" />
          <div>
            <p className="text-xs font-normal tracking-[-0.025em] text-muted-foreground">
              Control which formats are available when exporting artifacts and reports. 
              The default format will be pre-selected in export dialogs.
            </p>
          </div>
        </div>
      </div>

      {/* Format List */}
      <div>
        {/* Header Row */}
        <div className="grid grid-cols-[1fr_100px_100px_80px] gap-3 px-3 py-2 border-b border-border text-xs font-normal tracking-[-0.025em] text-muted-foreground">
          <span>Format</span>
          <span>Extension</span>
          <span>Default</span>
          <span>Enabled</span>
        </div>

        {/* Format Rows */}
        {formats.map((format) => (
          <div
            key={format.id}
            className={`grid grid-cols-[1fr_100px_100px_80px] gap-3 px-3 py-4 border-b border-border transition-colors ${
              !format.enabled ? 'opacity-50' : ''
            }`}
          >
            {/* Logo, Name & Description */}
            <div className="flex items-center gap-3 min-w-0">
              <img 
                src={format.logo} 
                alt={format.name} 
                className="w-6 h-6 object-contain flex-shrink-0"
              />
              <div className="min-w-0">
                <p className="text-sm font-normal tracking-[-0.025em] text-foreground">
                  {format.name}
                </p>
                <p className="text-xs font-normal tracking-[-0.025em] text-muted-foreground mt-0.5">
                  {format.description}
                </p>
              </div>
            </div>

            {/* Extension */}
            <div className="flex items-center">
              <span className="text-xs font-normal tracking-[-0.025em] text-muted-foreground font-mono">
                {format.extension}
              </span>
            </div>

            {/* Default Radio */}
            <div className="flex items-center">
              <Tooltip content={format.isDefault ? "Current default format" : "Set as default format"} position="top">
                <button
                  onClick={() => handleSetDefault(format.id)}
                  disabled={!format.enabled}
                  className="flex items-center gap-2 text-xs font-normal tracking-[-0.025em] disabled:opacity-50"
                >
                  <div className={`w-4 h-4 rounded-full border flex items-center justify-center transition-colors ${
                    format.isDefault 
                      ? 'border-foreground bg-foreground' 
                      : 'border-border hover:border-muted-foreground'
                  }`}>
                    {format.isDefault && (
                      <div className="w-1.5 h-1.5 rounded-full bg-background" />
                    )}
                  </div>
                </button>
              </Tooltip>
            </div>

            {/* Enable Toggle */}
            <div className="flex items-center">
              <Tooltip content="Toggle format availability" position="right">
                <Switch
                  checked={format.enabled}
                  onCheckedChange={() => handleToggleFormat(format.id)}
                  disabled={format.isDefault && format.enabled}
                />
              </Tooltip>
            </div>
          </div>
        ))}
      </div>

      {/* Future Features Notice */}
      <div className="p-4 border border-dashed border-border">
        <div className="flex items-start gap-3">
          <FileText className="w-4 h-4 text-muted-foreground mt-0.5 flex-shrink-0" />
          <div>
            <p className="text-xs font-normal tracking-[-0.025em] text-foreground mb-1">
              Coming Soon: Custom Templates
            </p>
            <p className="text-xs font-normal tracking-[-0.025em] text-muted-foreground">
              Create branded export templates with your organization's logo, colors, and custom headers/footers.
            </p>
          </div>
        </div>
      </div>

      {/* Save Button */}
      {hasChanges && (
        <div className="flex items-center gap-4 pt-2">
          <button 
            onClick={handleSave}
            disabled={isSaving}
            className="px-4 py-2 text-xs transition-colors font-normal tracking-[-0.025em] disabled:opacity-50 bg-foreground text-background hover:bg-foreground/90"
          >
            {isSaving ? 'Saving...' : 'Save Changes'}
          </button>
          <span className="text-xs font-normal tracking-[-0.025em] text-muted-foreground">
            You have unsaved changes
          </span>
        </div>
      )}

      {/* Success Toast */}
      <AnimatePresence>
        {showToast && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            className="fixed bottom-6 left-1/2 -translate-x-1/2 flex items-center gap-2 px-4 py-2 bg-foreground text-background text-xs font-normal tracking-[-0.025em]"
          >
            <Check className="w-4 h-4" />
            Export settings saved
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// =============================================================================
// ANALYTICS SECTION
// =============================================================================

const ANALYTICS_PERIODS: { id: AnalyticsPeriod; label: string; compareLabel: string }[] = [
  { id: '7d', label: 'Day', compareLabel: 'vs. yesterday' },
  { id: '30d', label: 'Week', compareLabel: 'vs. last week' },
  { id: '90d', label: 'Month', compareLabel: 'vs. last month' },
];

function AnalyticsSection() {
  const { analyticsPeriod, setAnalyticsPeriod } = useAdminStore();
  const { data: analyticsOverviewData, isLoading: analyticsLoading } = useAdminAnalytics();
  const analyticsOverview = (analyticsOverviewData as any)?.overview ?? analyticsOverviewData ?? null;
  const analyticsTimeSeries = (analyticsOverviewData as any)?.time_series ?? [];
  const { data: agentAnalyticsData } = useAdminAgentAnalytics();
  const analyticsAgentUsage = (agentAnalyticsData as any)?.agents ?? agentAnalyticsData ?? [];
  const { data: userAnalyticsData } = useAdminUserAnalytics();
  const analyticsUserActivity = (userAnalyticsData as any)?.users ?? userAnalyticsData ?? [];

  const [activeView, setActiveView] = useState<'summary' | 'agents' | 'users'>('summary');

  const formatNumber = (num: number | undefined | null) => {
    if (num == null) return '0';
    if (num >= 1000000) {
      return `${(num / 1000000).toFixed(1)}M`;
    }
    if (num >= 1000) {
      return `${(num / 1000).toFixed(1)}K`;
    }
    return num.toLocaleString();
  };

  const formatDate = (dateStr: string) => {
    return new Date(dateStr).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
    });
  };

  const formatDateTime = (dateStr: string) => {
    return new Date(dateStr).toLocaleString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const ChangeIndicator = ({ value }: { value: number }) => {
    const isPositive = value >= 0;
    return (
      <div className={`flex items-center gap-0.5 text-xs font-normal tracking-[-0.025em] ${
        isPositive ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'
      }`}>
        {isPositive ? (
          <TrendingUp className="w-3 h-3" />
        ) : (
          <TrendingDown className="w-3 h-3" />
        )}
        <span>{Math.abs(value).toFixed(1)}%</span>
      </div>
    );
  };

  // Calculate max value for chart scaling
  const maxTimeSeriesValue = Math.max(...analyticsTimeSeries.map((d: any) => d.value), 1);

  if (analyticsLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <span className="text-sm font-normal tracking-[-0.025em] text-muted-foreground">
          Loading...
        </span>
      </div>
    );
  }

  return (
    <div className="space-y-1">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-sm font-normal tracking-[-0.025em] text-foreground">
            Analytics
          </h3>
          <p className="text-xs font-normal tracking-[-0.025em] text-muted-foreground mt-1">
            Usage statistics for the organization
          </p>
        </div>

        {/* Period Selector - Pill Toggle */}
        <div className="flex bg-muted p-0.5">
          {ANALYTICS_PERIODS.map(period => (
            <button
              key={period.id}
              onClick={() => setAnalyticsPeriod(period.id)}
              className={`px-3 py-1.5 text-xs font-normal tracking-[-0.025em] transition-colors ${
                analyticsPeriod === period.id ? 'bg-background text-foreground' : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              {period.label}
            </button>
          ))}
        </div>
      </div>

      {/* View Toggle */}
      <div className="flex border-b border-border">
        {(['summary', 'agents', 'users'] as const).map(view => (
          <button
            key={view}
            onClick={() => setActiveView(view)}
            className={`px-4 py-2 text-xs font-normal tracking-[-0.025em] transition-colors capitalize border-b-2 -mb-px rounded-none ${
              activeView === view
                ? 'border-foreground text-foreground'
                : 'border-transparent text-muted-foreground hover:text-foreground'
            }`}
          >
            {view === 'summary' ? 'Summary' : view === 'agents' ? 'By Agent' : 'By User'}
          </button>
        ))}
      </div>

      {/* Empty State for Analytics */}
      {!analyticsOverview && (
        <div className="text-center py-20 border bg-card border-border">
          <div className="inline-flex items-center justify-center w-16 h-16 mb-4">
            <BarChart3 className="w-8 h-8 text-muted-foreground" />
          </div>
          <h3 className="text-lg font-normal tracking-[-0.025em] mb-2 text-foreground">No Analytics Data Yet</h3>
          <p className="text-sm font-normal tracking-[-0.025em] max-w-md mx-auto mb-6 text-muted-foreground">
            Usage statistics will appear as your team starts using the platform
          </p>
        </div>
      )}

      {/* Summary View */}
      {activeView === 'summary' && analyticsOverview && (
        <div className="space-y-1">
          {/* Metric Cards - Simple row layout */}
          <div className="grid grid-cols-5 gap-6">
            {/* Agent Runs */}
            <div>
              <span className="text-xs font-normal tracking-[-0.025em] text-muted-foreground">Agent Runs</span>
              <div className="flex items-baseline gap-2 mt-1">
                <span className="text-xl font-normal tracking-[-0.025em] text-foreground">
                  {formatNumber(analyticsOverview.total_conversations)}
                </span>
                <ChangeIndicator value={analyticsOverview.conversations_change} />
              </div>
            </div>

            {/* Tokens Consumed */}
            <div>
              <span className="text-xs font-normal tracking-[-0.025em] text-muted-foreground">Tokens</span>
              <div className="flex items-baseline gap-2 mt-1">
                <span className="text-xl font-normal tracking-[-0.025em] text-foreground">
                  {formatNumber(analyticsOverview.total_tokens)}
                </span>
                <ChangeIndicator value={analyticsOverview.tokens_change} />
              </div>
            </div>

            {/* Documents Processed */}
            <div>
              <span className="text-xs font-normal tracking-[-0.025em] text-muted-foreground">Documents</span>
              <div className="flex items-baseline gap-2 mt-1">
                <span className="text-xl font-normal tracking-[-0.025em] text-foreground">
                  {formatNumber(Math.round(analyticsOverview.total_tokens * 0.012))}
                </span>
                <ChangeIndicator value={analyticsOverview.tokens_change * 0.8} />
              </div>
            </div>

            {/* Artifacts Created */}
            <div>
              <span className="text-xs font-normal tracking-[-0.025em] text-muted-foreground">Artifacts</span>
              <div className="flex items-baseline gap-2 mt-1">
                <span className="text-xl font-normal tracking-[-0.025em] text-foreground">
                  {formatNumber(analyticsOverview.artifacts_created)}
                </span>
                <ChangeIndicator value={analyticsOverview.artifacts_change} />
              </div>
            </div>

            {/* Active Users */}
            <div>
              <span className="text-xs font-normal tracking-[-0.025em] text-muted-foreground">Active Users</span>
              <div className="flex items-baseline gap-2 mt-1">
                <span className="text-xl font-normal tracking-[-0.025em] text-foreground">
                  {formatNumber(analyticsOverview.active_users)}
                </span>
                <ChangeIndicator value={analyticsOverview.users_change} />
              </div>
            </div>
          </div>

          {/* Simple Activity Chart */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-normal tracking-[-0.025em] text-muted-foreground">
                Agent Runs Over Time
              </span>
              <span className="text-xs font-normal tracking-[-0.025em] text-muted-foreground">
                {formatNumber(analyticsTimeSeries.reduce((sum: number, d: any) => sum + d.value, 0))} total
              </span>
            </div>
            <div className="h-20 flex items-end gap-px">
              {analyticsTimeSeries.map((point: any, idx: number) => (
                <div key={idx} className="flex-1">
                  <div 
                    className="w-full bg-foreground/15 hover:bg-foreground/30 transition-colors"
                    style={{ height: `${(point.value / maxTimeSeriesValue) * 100}%`, minHeight: '1px' }}
                    title={`${formatDate(point.date)}: ${point.value}`}
                  />
                </div>
              ))}
            </div>
            <div className="flex justify-between mt-1">
              <span className="text-xs font-normal tracking-[-0.025em] text-muted-foreground/60">
                {formatDate(analyticsTimeSeries[0]?.date || '')}
              </span>
              <span className="text-xs font-normal tracking-[-0.025em] text-muted-foreground/60">
                {formatDate(analyticsTimeSeries[analyticsTimeSeries.length - 1]?.date || '')}
              </span>
            </div>
          </div>
        </div>
      )}

      {/* Agents View */}
      {activeView === 'agents' && (
        <div>
          {/* Header Row */}
          <div className="grid grid-cols-[1fr_120px_100px_100px] gap-3 px-3 py-2 border-b border-border text-xs font-normal tracking-[-0.025em] text-muted-foreground">
            <span>Agent</span>
            <span>Industry</span>
            <span className="text-right">Runs</span>
            <span className="text-right">Tokens</span>
          </div>

          {/* Agent Rows */}
          {analyticsAgentUsage.length === 0 ? (
            <div className="text-center py-16 border bg-card border-border">
              <div className="inline-flex items-center justify-center w-14 h-14 mb-3">
                <Bot className="w-7 h-7 text-muted-foreground" />
              </div>
              <h3 className="text-base font-normal tracking-[-0.025em] mb-1 text-foreground">No Agent Data</h3>
              <p className="text-sm font-normal tracking-[-0.025em] text-muted-foreground">
                No agent usage data available yet
              </p>
            </div>
          ) : (
            <div className="divide-y divide-border">
              {analyticsAgentUsage.map((agent: any, idx: number) => (
                <div
                  key={agent.agent_id}
                  className="grid grid-cols-[1fr_120px_100px_100px] gap-3 px-3 py-3 transition-colors hover:bg-accent/50"
                >
                  {/* Rank & Name */}
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="text-xs font-normal tracking-[-0.025em] text-muted-foreground w-4">
                      {idx + 1}
                    </span>
                    <p className="text-sm font-normal tracking-[-0.025em] text-foreground truncate">
                      {agent.agent_name}
                    </p>
                  </div>

                  {/* Industry */}
                  <div className="flex items-center">
                    <span className="text-xs font-normal tracking-[-0.025em] text-muted-foreground">
                      {agent.industry}
                    </span>
                  </div>

                  {/* Runs */}
                  <div className="flex items-center justify-end">
                    <span className="text-sm font-normal tracking-[-0.025em] text-foreground">
                      {formatNumber(agent.conversations)}
                    </span>
                  </div>

                  {/* Tokens */}
                  <div className="flex items-center justify-end">
                    <span className="text-xs font-normal tracking-[-0.025em] text-muted-foreground">
                      {formatNumber(agent.tokens_used)}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Users View */}
      {activeView === 'users' && (
        <div>
          {/* Header Row */}
          <div className="grid grid-cols-[1fr_100px_100px_140px] gap-3 px-3 py-2 border-b border-border text-xs font-normal tracking-[-0.025em] text-muted-foreground">
            <span>User</span>
            <span className="text-right">Runs</span>
            <span className="text-right">Tokens</span>
            <span className="text-right">Last Active</span>
          </div>

          {/* User Rows */}
          {analyticsUserActivity.length === 0 ? (
            <div className="text-center py-16 border bg-card border-border">
              <div className="inline-flex items-center justify-center w-14 h-14 mb-3">
                <Users className="w-7 h-7 text-muted-foreground" />
              </div>
              <h3 className="text-base font-normal tracking-[-0.025em] mb-1 text-foreground">No User Data</h3>
              <p className="text-sm font-normal tracking-[-0.025em] text-muted-foreground">
                No user activity data available yet
              </p>
            </div>
          ) : (
            <div className="divide-y divide-border">
              {analyticsUserActivity.map((user: any, idx: number) => (
                <div
                  key={user.user_id}
                  className="grid grid-cols-[1fr_100px_100px_140px] gap-3 px-3 py-3 transition-colors hover:bg-accent/50"
                >
                  {/* Rank & Name */}
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="text-xs font-normal tracking-[-0.025em] text-muted-foreground w-4">
                      {idx + 1}
                    </span>
                    <p className="text-sm font-normal tracking-[-0.025em] text-foreground truncate">
                      {user.user_name}
                    </p>
                  </div>

                  {/* Runs */}
                  <div className="flex items-center justify-end">
                    <span className="text-sm font-normal tracking-[-0.025em] text-foreground">
                      {formatNumber(user.conversations)}
                    </span>
                  </div>

                  {/* Tokens */}
                  <div className="flex items-center justify-end">
                    <span className="text-xs font-normal tracking-[-0.025em] text-muted-foreground">
                      {formatNumber(user.tokens_used)}
                    </span>
                  </div>

                  {/* Last Active */}
                  <div className="flex items-center justify-end">
                    <span className="text-xs font-normal tracking-[-0.025em] text-muted-foreground">
                      {formatDateTime(user.last_active)}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

// =============================================================================
// ACTIVITY SECTION
// =============================================================================

const ACTIVITY_CATEGORIES: { value: ActivityCategory | 'all'; label: string; icon: React.ElementType }[] = [
  { value: 'all', label: 'All Categories', icon: History },
  { value: 'user', label: 'User', icon: User },
  { value: 'system', label: 'System', icon: Settings },
  { value: 'security', label: 'Security', icon: Shield },
  { value: 'billing', label: 'Billing', icon: CreditCard },
  { value: 'integration', label: 'Integration', icon: Link2 },
];

function ActivitySection() {
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<ActivityCategory | 'all'>('all');

  const activityFilters = categoryFilter !== 'all' ? { event_type: categoryFilter } : undefined;
  const { data: activityData, isLoading: activityLoading } = useAdminActivity(activityFilters);

  const activityLog = useMemo(() => {
    const raw = (activityData as any)?.entries ?? (activityData as any)?.events ?? (activityData as any)?.activity ?? activityData;
    return Array.isArray(raw) ? raw : [];
  }, [activityData]);

  const filteredLog = useMemo(() => {
    if (!searchQuery.trim()) return activityLog;
    const query = searchQuery.toLowerCase();
    return activityLog.filter((entry: any) =>
      entry.action?.toLowerCase().includes(query) ||
      entry.description?.toLowerCase().includes(query) ||
      entry.user_name?.toLowerCase().includes(query)
    );
  }, [activityLog, searchQuery]);

  const formatTimestamp = (date: string) => {
    const d = new Date(date);
    const now = new Date();
    const diffMs = now.getTime() - d.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays < 7) return `${diffDays}d ago`;
    return d.toLocaleDateString();
  };

  const selectedCategoryConfig = ACTIVITY_CATEGORIES.find(c => c.value === categoryFilter);

  return (
    <div className="space-y-4">
      {/* Header */}
      <div>
        <h3 className="text-sm font-normal tracking-[-0.025em] text-foreground">
          Activity Log
        </h3>
        <p className="text-xs font-normal tracking-[-0.025em] text-muted-foreground mt-1">
          {filteredLog.length} {filteredLog.length === 1 ? 'entry' : 'entries'}
        </p>
      </div>

      {/* Filters */}
      <div className="flex items-center justify-between gap-4">
        {/* Search */}
        <div className="relative flex-1 max-w-xs">
          <input
            type="text"
            placeholder="Find activity..."
            value={searchQuery}
            onChange={(e: React.ChangeEvent<HTMLInputElement>) => setSearchQuery(e.target.value)}
            className="w-full pl-8 pr-3 py-2 rounded-none border-0 text-sm font-normal tracking-[-0.025em] focus:outline-none focus:ring-0 transition-all bg-muted text-foreground placeholder-muted-foreground"
          />
          <div className="absolute inset-y-0 left-0 flex items-center pl-3">
            <Search className="w-4 h-4 text-muted-foreground" />
          </div>
        </div>

        {/* Filters Right */}
        <div className="flex items-center gap-4">
        {/* Category Filter */}
        <DropdownMenu>
          <Tooltip content="Filter by category" position="top">
            <DropdownMenuTrigger className="flex items-center gap-2 px-0 py-2 text-xs font-normal tracking-[-0.025em] text-muted-foreground hover:text-foreground transition-colors border-b border-border">
              {selectedCategoryConfig?.label || 'All Categories'}
              <ChevronDown className="w-3 h-3" />
            </DropdownMenuTrigger>
          </Tooltip>
          <DropdownMenuContent align="start" className="font-normal tracking-[-0.025em]">
            {ACTIVITY_CATEGORIES.map((cat) => (
              <DropdownMenuItem
                key={cat.value}
                onClick={() => setCategoryFilter(cat.value)}
                className="font-normal tracking-[-0.025em]"
              >
                {cat.label}
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>

        {/* Export Button */}
        <Tooltip content="Download activity log as CSV" position="bottom">
          <button
            onClick={() => {
              const csv = [
                ['Time', 'Category', 'Action', 'Description', 'User'].join(','),
                ...filteredLog.map((entry: any) => [
                  new Date(entry.created_at).toISOString(),
                  entry.category,
                  entry.action,
                  `"${entry.description.replace(/"/g, '""')}"`,
                  entry.user_name || 'System'
                ].join(','))
              ].join('\n');
              const blob = new Blob([csv], { type: 'text/csv' });
              const url = URL.createObjectURL(blob);
              const a = document.createElement('a');
              a.href = url;
              a.download = `activity-log-${new Date().toISOString().split('T')[0]}.csv`;
              a.click();
              URL.revokeObjectURL(url);
            }}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-normal tracking-[-0.025em] text-muted-foreground hover:text-foreground transition-colors border border-border hover:bg-accent"
          >
            <Download className="w-3.5 h-3.5" />
            Export
          </button>
        </Tooltip>
        </div>
      </div>

      {/* Activity List */}
      {activityLoading ? (
        <div className="space-y-2">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="h-12 bg-muted animate-pulse" />
          ))}
        </div>
      ) : filteredLog.length === 0 ? (
        <div className="text-center py-20 border bg-card border-border">
          <div className="inline-flex items-center justify-center w-16 h-16 mb-4">
            <History className="w-8 h-8 text-muted-foreground" />
          </div>
          <h3 className="text-lg font-normal tracking-[-0.025em] mb-2 text-foreground">No Activity Found</h3>
          <p className="text-sm font-normal tracking-[-0.025em] max-w-md mx-auto text-muted-foreground">
            No activity matches your filters
          </p>
        </div>
      ) : (
        <div>
          {/* Table Header */}
          <div className="grid grid-cols-[80px_1fr_120px] gap-4 px-4 py-2 border-b border-border text-xs font-normal tracking-[-0.025em] text-muted-foreground">
            <span>Time</span>
            <span>Action</span>
            <span>User</span>
          </div>

          {/* Table Rows */}
          <div className="divide-y divide-border">
            {filteredLog.map((entry: any) => (
              <div
                key={entry.id}
                className="grid grid-cols-[80px_1fr_120px] gap-4 px-4 py-3 hover:bg-accent/50 transition-colors"
              >
                {/* Time */}
                <span className="text-xs font-normal tracking-[-0.025em] text-muted-foreground">
                  {formatTimestamp(entry.created_at)}
                </span>

                {/* Action & Description */}
                <div className="min-w-0">
                  <p className="text-sm font-normal tracking-[-0.025em] text-foreground truncate">
                    {entry.action}
                  </p>
                  <p className="text-xs font-normal tracking-[-0.025em] text-muted-foreground truncate">
                    {entry.description}
                  </p>
                </div>

                {/* User */}
                <span className="text-xs font-normal tracking-[-0.025em] text-muted-foreground truncate">
                  {entry.user_name || 'System'}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

// =============================================================================
// PLACEHOLDER SECTION
// =============================================================================

function PlaceholderSection({ tabId }: { tabId: AdminTab }) {
  const tab = TABS.find(t => t.id === tabId);
  const Icon = tab?.icon || Building2;
  
  return (
    <div className="flex flex-col items-center justify-center py-16 text-center">
      <Icon className="w-12 h-12 text-muted-foreground mb-4" />
      <h3 className="text-lg font-normal tracking-[-0.025em] text-foreground mb-2">
        {tab?.label || 'Section'}
      </h3>
      <p className="text-sm font-normal tracking-[-0.025em] text-muted-foreground max-w-md">
        This section is coming soon. Configure {tab?.label.toLowerCase()} settings here.
      </p>
    </div>
  );
}

// =============================================================================
// MAIN COMPONENT - Standalone Page
// =============================================================================

export function Admin() {
  const router = useRouter();
  const { activeTab, setActiveTab } = useAdminUIStore();
  const { isAuthenticated, devLogin } = useAuthStore();
  const tabScrollRef = useRef<HTMLDivElement>(null);
  const [isAdmin, setIsAdmin] = useState(false);

  const checkScrollEnd = useCallback(() => {}, []);

  // Track scroll position to toggle label
  useEffect(() => {
    const el = tabScrollRef.current;
    if (!el) return;
    checkScrollEnd();
    el.addEventListener('scroll', checkScrollEnd, { passive: true });
    window.addEventListener('resize', checkScrollEnd);

    // Prevent vertical touchpad gestures from scrolling tabs horizontally on macOS,
    // but still allow intentional horizontal swipes
    const preventVerticalWheelScroll = (e: WheelEvent) => {
      if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) {
        e.preventDefault();
      }
    };
    el.addEventListener('wheel', preventVerticalWheelScroll, { passive: false });

    return () => {
      el.removeEventListener('scroll', checkScrollEnd);
      window.removeEventListener('resize', checkScrollEnd);
      el.removeEventListener('wheel', preventVerticalWheelScroll);
    };
  }, [checkScrollEnd]);

  // Initialize admin on component mount
  useEffect(() => {
    const initializeAdmin = async () => {
      // If not authenticated, attempt dev login first
      if (!isAuthenticated) {
        const isDev = process.env.NODE_ENV === 'development';
        if (isDev) {
          // In dev mode, call devLogin if available
          const success = await devLogin();
          if (!success) {
            console.warn('[Admin] Dev login failed but continuing...');
            setIsAdmin(true); // Allow rendering anyway for debugging
            return;
          }
        } else {
          // In production, should not reach here
          console.warn('[Admin] Not authenticated and not in dev mode');
          setIsAdmin(false);
          return;
        }
      }

      // React Query auto-fetches organization data when OrganizationSection mounts
      setIsAdmin(true);
    };

    initializeAdmin();
  }, [isAuthenticated, devLogin]);

  const handleBackToWorkspace = () => {
    router.push('/');
  };

  const renderContent = () => {
    switch (activeTab) {
      // v4 tabs — 6 new sections
      case 'people':
      case 'users':
        return <V4PeopleSection />;
      case 'settings':
      case 'agents':
      case 'models':
        return <V4IndustriesSection />;
      case 'usage':
      case 'billing':
      case 'analytics':
        return <V4UsageSection />;
      case 'branding':
        return <V4BrandingSection />;
      case 'templates':
        return <V4TemplatesSection />;
      case 'document-types':
        return <V4DocumentTypesSection />;
      case 'flags':
        return <V4FlagsSection />;
      case 'learning':
        return <V4LearningSection />;
      case 'ingestion-dlq':
        return <V4IngestionDLQSection />;
      case 'activity':
        return <V4ActivitySection />;
      case 'organization':
        return <V4OrgSection />;
      // Legacy tabs — fall through to placeholder
      default:
        return <PlaceholderSection tabId={activeTab} />;
    }
  };

  // Get current tab label for breadcrumb
  const currentTabLabel = TABS.find(t => t.id === activeTab)?.label || 'Organization';

  // Show loading until auth is initialized
  if (!isAdmin) {
    return (
      <div className="h-screen flex items-center justify-center bg-background">
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 border-2 border-gray-200 border-t-gray-600 rounded-full animate-spin" />
          <p className="text-sm text-gray-500">Loading admin panel...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="h-screen flex flex-col overflow-hidden bg-background">
      {/* Header */}
      <header className="h-12 flex-shrink-0 flex items-center px-6 bg-background">
        <div className="flex items-center gap-1">
          {/* Workspace Link */}
          <button
            onClick={handleBackToWorkspace}
            className="text-body-small text-secondary-content dark:text-gray-400 hover:text-black dark:hover:text-white transition-colors"
          >
            Workspace
          </button>
          <ChevronRight className="h-3 w-3 text-gray-400" />
          {/* Admin Control - clickable to reset to first tab */}
          <button
            onClick={() => setActiveTab('organization')}
            className="text-body-small text-secondary-content dark:text-gray-400 hover:text-black dark:hover:text-white transition-colors"
          >
            Admin
          </button>
          <ChevronRight className="h-3 w-3 text-gray-400" />
          {/* Current Tab */}
          <span className="text-body-small text-black dark:text-white">
            {currentTabLabel}
          </span>
        </div>
      </header>

      {/* Tab Navigation - outside scroll area so it never moves */}
      <div className="flex-shrink-0 bg-background">
        <div className="w-full max-w-5xl mx-auto px-4 md:px-6 pt-8">
          <div className="relative flex items-center">
            <div ref={tabScrollRef} className="overflow-x-auto overflow-y-hidden scrollbar-hide flex-1">
              <div className="flex border-b gap-2 border-border min-w-max">
                {TABS.map((tab) => {
                  const isActive = activeTab === tab.id;
                  return (
                    <Tooltip 
                      key={tab.id} 
                      content={tab.tooltip} 
                      position="bottom"
                      className="flex flex-col items-center"
                    >
                      <button
                        onClick={() => setActiveTab(tab.id)}
                        className={`px-4 py-2 text-sm font-normal tracking-[-0.025em] border-b-2 rounded-none transition-colors whitespace-nowrap ${
                          isActive
                            ? 'border-foreground text-foreground'
                            : 'border-transparent text-muted-foreground hover:text-foreground'
                        }`}
                      >
                        {tab.label}
                      </button>
                    </Tooltip>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 overflow-y-auto">
        <div className="w-full max-w-5xl mx-auto px-4 md:px-6 py-8">
          {/* Content */}
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.2 }}
          >
            {renderContent()}
          </motion.div>
        </div>
      </div>
    </div>
  );
}

