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
// WORKFLOWS
// =============================================================================

export {
  workflowKeys,
  useWorkflowTemplates,
  useWorkflowTemplate,
  useCreateWorkflowTemplate,
  useUpdateWorkflowTemplate,
  useDeleteWorkflowTemplate,
  usePublishWorkflowTemplate,
  useWorkflowRuns,
  useWorkflowRun,
  useWorkflowRunMessages,
  useWorkflowRunCheckpoints,
  useStartWorkflowRun,
  useSendWorkflowMessage,
  usePauseWorkflowRun,
  useResumeWorkflowRun,
  useCancelWorkflowRun,
  usePendingCheckpoints,
  useRespondToCheckpoint,
} from './useWorkflows';

// =============================================================================
// ADMIN
// =============================================================================

export {
  adminKeys,
  // Users
  useAdminUsers,
  useAdminUser,
  useInviteUser,
  useUpdateUserRole,
  useRemoveUser,
  // Agents
  useAdminAgents,
  useAdminAgent,
  useToggleAgent,
  // Models
  useAdminModels,
  useToggleModel,
  useSetDefaultModel,
  // Policies
  useAdminPolicies,
  useAdminPolicy,
  useCreateAdminPolicy,
  useUpdateAdminPolicy,
  useDeleteAdminPolicy,
  useToggleAdminPolicy,
  // Roles
  useAdminRoles,
  useCreateRole,
  useUpdateRole,
  useDeleteRole,
  // Connections
  useAdminConnections,
  useAdminConnection,
  useDeleteAdminConnection,
  useSyncAdminConnection,
  // SSO
  useAdminSSO,
  useUpdateSSO,
  useDeleteSSO,
  useTestSSO,
  // Sharing
  useAdminSharing,
  useUpdateSharing,
  // Exports
  useAdminExports,
  useUpdateExports,
  useToggleExportFormat,
  // Activity
  useAdminActivity,
  // Analytics
  useAdminAnalytics,
  useAdminAgentAnalytics,
  useAdminUserAnalytics,
  // Billing
  useAdminBilling,
  // Organization
  useAdminOrganization,
  useUpdateOrganization,
  // Invitations
  useBulkInviteUsers,
  useAdminInvitations,
  useCancelInvitation,
  useResendInvitation,
  // Policy upload
  useUploadPolicy,
  // Branding
  useAdminBranding,
  useUpdateBranding,
  useUploadBrandingLogo,
  useDeleteBrandingLogo,
  useAdminTemplates,
  useUploadTemplate,
  useDeleteTemplate,
  // Data export (GDPR)
  useRequestDataExport,
  useDataExportStatus,
  useDataExports,
  // Workspace lifecycle
  useSuspendWorkspace,
  useRestoreWorkspace,
  // Navigation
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
