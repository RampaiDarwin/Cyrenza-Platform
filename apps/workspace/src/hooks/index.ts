/**
 * Cyrenza React Query Hooks
 * 
 * Unified export for all data fetching hooks.
 * 
 * @example
 * import { useAgents, useVaultFiles, useBilling } from '@/hooks';
 * 
 * const { data: agents } = useAgents();
 * const { data: files } = useVaultFiles(folderId);
 */

// =============================================================================
// AGENTS
// =============================================================================

export {
  agentKeys,
  useAgents,
  useAgent,
  useAgentCatalog,
  useAgentIndustries,
  useAgentsByIndustry,
  useAsyncJob,
  useExecuteAgent,
  useCancelJob,
  useRetryJob,
  useSearchAgents,
} from './useAgents';

// Agents Data Hook (Hybrid: React Query + Zustand UI)
export { useAgentsData } from './useAgentsData';
export type { AdaptedAgent } from './useAgentsData';

// =============================================================================
// VAULT
// =============================================================================

export {
  vaultKeys,
  useVaultFiles,
  useVaultFile,
  useFileProcessingStatus,
  useVaultFolders,
  useVaultFolder,
  useFolderContents,
  useVaultReviews,
  useVaultReview,
  useUploadFile,
  useDeleteFile,
  useMoveFile,
  useCreateFolder,
  useRenameFolder,
  useDeleteFolder,
  useStartReview,
  useDeleteReview,
  useVaultSearch,
} from './useVault';

// Vault Data Hook (Hybrid: React Query + Zustand UI)
export { useVaultData } from './useVaultData';
export type { AdaptedFolder, AdaptedFile } from './useVaultData';

// =============================================================================
// BILLING
// =============================================================================

export {
  billingKeys,
  useSubscription,
  useUsage,
  useUsageHistory,
  usePricing,
  useInvoicePreview,
  useInvoices,
  usePaymentMethods,
  useCreateSubscription,
  useUpgradeSubscription,
  useCancelSubscription,
  useGetPortalUrl,
  useAddPaymentMethod,
  useConfirmPaymentMethod,
  useSetDefaultPaymentMethod,
  useRemovePaymentMethod,
  useDownloadInvoice,
} from './useBilling';

// Billing Data Hook (Hybrid: React Query + Zustand UI)
export { useBillingData } from './useBillingData';
export type { PlanDisplay } from './useBillingData';

// =============================================================================
// WORKSPACES
// =============================================================================

export {
  workspaceKeys,
  useWorkspaces,
  useWorkspace,
  useWorkspaceMembers,
  useWorkspaceTemplates,
  useWorkspaceTemplateCategories,
  useCreateWorkspace,
  useUpdateWorkspace,
  useDeleteWorkspace,
  useArchiveWorkspace,
  useDuplicateWorkspace,
  useLeaveWorkspace,
  useTransferWorkspaceOwnership,
  useCreateFromTemplate,
  useAddWorkspaceMember,
  useUpdateWorkspaceMember,
  useRemoveWorkspaceMember,
} from './useWorkspaces';

// Workspaces Data Hook (Hybrid: React Query + Zustand UI)
export { useWorkspacesData } from './useWorkspacesData';
export type { AdaptedWorkspace } from './useWorkspacesData';

// =============================================================================
// GOVERNANCE
// =============================================================================

export {
  governanceKeys,
  useApprovals,
  useCreateApproval,
  useApprove,
  useReject,
  useAuditLogs,
  useGenerateAuditReport,
  useComplianceFrameworks,
  useComplianceFramework,
  useComplianceControls,
  usePolicies,
  usePolicy,
  useCreatePolicy,
  useRisks,
  useRisk,
} from './useGovernance';

// =============================================================================
// ADMIN
// =============================================================================

export {
  adminKeys,
  useAdminUsers,
  useAdminUser,
  useInviteUser,
  useUpdateUserRole,
  useRemoveUser,
  useAdminAgents,
  useAdminAgent,
  useToggleAgent,
  useAdminModels,
  useToggleModel,
  useSetDefaultModel,
  useAdminPolicies,
  useAdminPolicy,
  useCreateAdminPolicy,
  useUpdateAdminPolicy,
  useDeleteAdminPolicy,
  useToggleAdminPolicy,
  useAdminRoles,
  useCreateRole,
  useUpdateRole,
  useDeleteRole,
  useAdminConnections,
  useAdminConnection,
  useDeleteAdminConnection,
  useSyncAdminConnection,
  useAdminSSO,
  useUpdateSSO,
  useDeleteSSO,
  useTestSSO,
  useAdminSharing,
  useUpdateSharing,
  useAdminExports,
  useUpdateExports,
  useToggleExportFormat,
  useAdminActivity,
  useAdminAnalytics,
  useAdminAgentAnalytics,
  useAdminUserAnalytics,
  useAdminBilling,
  useAdminOrganization,
  useUpdateOrganization,
  useBulkInviteUsers,
  useAdminInvitations,
  useCancelInvitation,
  useResendInvitation,
  useUploadPolicy,
  useAdminBranding,
  useUpdateBranding,
  useUploadBrandingLogo,
  useDeleteBrandingLogo,
  useAdminTemplates,
  useUploadTemplate,
  useDeleteTemplate,
  useRequestDataExport,
  useDataExportStatus,
  useDataExports,
  useSuspendWorkspace,
  useRestoreWorkspace,
  useAdminSections,
} from './useAdmin';

// =============================================================================
// MODELS
// =============================================================================

export {
  modelKeys,
  useModels,
  useModel,
  useModelConfig,
  useModelUsage,
} from './useModels';

// =============================================================================
// ENCYCLOPEDIA
// =============================================================================

export {
  encyclopediaKeys,
  useEncyclopediaEntries,
  useFlatEntries,
  useEncyclopediaEntry,
  useEncyclopediaEntryBySlug,
  useEncyclopediaCategories,
  useEntryVersions,
  useEncyclopediaSearch,
  useCreateEntry,
  useUpdateEntry,
  useDeleteEntry,
  usePublishEntry,
} from './useEncyclopedia';

// =============================================================================
// CHAT CONVERSATIONS
// =============================================================================

export {
  conversationKeys,
  useChatConversations,
  useFlatConversations,
} from './useChatConversations';

// =============================================================================
// API HOOKS (Auth0 Compatible)
// =============================================================================

export {
  useApi,
  useMutation,
  useLazyApi,
} from './useApi';
