/**
 * Cyrenza Stores - Unified Barrel Export
 *
 * All Zustand stores for the Cyrenza Platform.
 * Import stores from here for consistent access across the application.
 */

// =============================================================================
// SHARED TYPES
// =============================================================================

export * from './types';

// =============================================================================
// DOMAIN STORES
// =============================================================================

// Auth Store - User authentication, session management
export {
  useAuthStore,
  selectUser,
  selectIsAuthenticated,
  selectCurrentWorkspaceId,
} from './auth';
export type {
  User,
  UserPreferences,
  LoginRequest,
  LoginResponse,
  AuthState,
  AuthActions,
  AuthStore,
} from './auth';

// Chat Store - Conversations, messages, streaming
export {
  useChatStore,
  selectConversation,
  selectCurrentConversation,
  selectConversationMessages,
  selectCurrentMessages,
  selectConversationsList,
  selectIsStreaming,
  selectStreamedContent,
  selectThinking,
  selectStreamingConversationId,
} from './chat';
export type {
  Message,
  MessageRole,
  MessageStatus,
  MessageMetadata,
  Conversation,
  StreamingState,
  SendMessageRequest,
  ChatState,
  ChatActions,
  ChatStore,
} from './chat';

// Agents Store - AI employees, execution management
export {
  useAgentsStore,
  selectAgent,
  selectAgentsList,
  selectSelectedAgent,
  selectAgentsByIndustry,
  selectFavoriteAgents,
  selectAvailableAgents,
  selectActiveExecution,
  selectActiveExecutions,
  selectAgentExecutions,
  selectIsAgentBusy,
} from './agents';
export type {
  Agent,
  AgentIndustry,
  AgentStatus,
  AgentConfig,
  AgentExecution,
  ExecutionStatus,
  ExecuteAgentRequest,
  AgentsState,
  AgentsActions,
  AgentsStore,
} from './agents';

// Vault Store - Folders, files, uploads
export {
  useVaultStore,
  selectCurrentFolder,
  selectUploadProgress,
} from './vault';
export type {
  VaultFolder,
  VaultFile,
  FileStatus,
  UploadProgress,
  UploadRequest,
  VaultState,
  VaultActions,
  VaultStore,
} from './vault';

// Sources Store - Knowledge sources, search, indexing
export {
  useSourcesStore,
  selectSourcesList,
  selectSourcesByType,
  selectProcessingSources,
  selectReadySources,
} from './sources';
export type {
  Source,
  SourceType,
  SourceStatus,
  SourceChunk,
  SearchResult,
  SourcesState,
  SourcesActions,
  SourcesStore,
} from './sources';

// Connections Store - OAuth, integrations
export {
  useConnectionsStore,
  selectConnectionsByProvider,
  selectConnectionsByCategory,
  selectActiveConnections,
  selectHasConnection,
} from './connections';
export type {
  Connection,
  ConnectionProvider,
  ConnectionStatus,
  ConnectionCategory,
  ProviderInfo,
  ConnectionsState,
  ConnectionsActions,
  ConnectionsStore,
} from './connections';

// Knowledge Store - Encyclopedia articles, categories
export {
  useKnowledgeStore,
  selectArticlesList,
  selectArticlesInCategory,
  selectPublishedArticles,
  selectRecentArticles,
  selectCategoryTree,
} from './knowledge';
export type {
  EncyclopediaArticle,
  ArticleStatus,
  KnowledgeCategory,
  KnowledgeState,
  KnowledgeActions,
  KnowledgeStore,
} from './knowledge';

// Artifacts Store - AI-generated outputs, versions
export {
  useArtifactsStore,
  selectArtifactsList,
  selectArtifactsByType,
  selectReadyArtifacts,
  selectRecentArtifacts,
} from './artifacts';
export type {
  Artifact,
  ArtifactType,
  ArtifactStatus,
  ArtifactVersion,
  ArtifactsState,
  ArtifactsActions,
  ArtifactsStore,
} from './artifacts';

// Encyclopedia Store - Curated knowledge entries, versioning, workflow
export {
  useEncyclopediaStore,
  selectEntry,
  selectEntriesList,
  selectEntriesByCategory,
  selectEntriesByStatus,
  selectPublishedEntries,
  selectDraftEntries,
  selectSelectedEntry,
  selectEntryVersions,
  selectSearchResults as selectEncyclopediaSearchResults,
  selectIsLoading as selectEncyclopediaIsLoading,
  selectIsSaving as selectEncyclopediaIsSaving,
} from './encyclopedia';
export type {
  EncyclopediaEntry,
  EntryCategory,
  EntryStatus,
  RelationType,
  WorkflowAction as EncyclopediaWorkflowAction,
  EntryVersion,
  EntryRelation,
  CategoryInfo,
  EntrySearchResult,
  CreateEntryRequest,
  UpdateEntryRequest,
  SearchEntriesRequest,
  EntrySuggestion,
  SuggestionType,
  SuggestionStatus,
  EncyclopediaState,
  EncyclopediaActions,
  EncyclopediaStore,
} from './encyclopedia';

// Source Connections Store - External integrations, OAuth, sync jobs
export {
  useSourceConnectionsStore,
  selectConnectors,
  selectAvailableConnectors,
  selectConnection,
  selectConnectionsList,
  selectConnectionsByType,
  selectActiveConnections as selectActiveSourceConnections,
  selectSelectedConnection,
  selectActiveSyncJob,
  selectSyncJobs,
  selectSources,
  selectIsOAuthPending,
  selectIsLoading as selectSourceConnectionsIsLoading,
  selectIsSyncing,
} from './sourceConnections';
export type {
  Connector,
  ConnectorType,
  Connection as SourceConnection,
  ConnectionStatus as SourceConnectionStatus,
  SyncStatus,
  IngestionStatus,
  SyncJob,
  Source as SyncedSource,
  SourceMetadata as SyncedSourceMetadata,
  CreateConnectionRequest,
  UpdateConnectionRequest,
  TriggerSyncRequest,
  SourceConnectionsState,
  SourceConnectionsActions,
  SourceConnectionsStore,
} from './sourceConnections';

// Workspaces Store - Workspace management, members, invitations
export {
  useWorkspacesStore,
  selectCurrentWorkspace,
  selectWorkspacesList,
  selectWorkspaceMembers,
  selectPendingInvitations,
} from './workspaces';
export type {
  Workspace,
  WorkspaceType,
  WorkspaceSettings,
  WorkspaceStats,
  WorkspaceMember,
  WorkspaceInvitation,
  InvitationStatus,
  WorkspacesState,
  WorkspacesActions,
  WorkspacesStore,
} from './workspaces';

// Workflows Store - Prompt-based workflow system, templates, runs, checkpoints
export {
  useWorkflowsStore,
  selectTemplatesList,
  selectActiveTemplates,
  selectCurrentTemplate,
  selectRunsList,
  selectActiveRunsList,
  selectCurrentRun,
  selectCurrentRunMessages,
  selectPendingCheckpointsList,
  selectHasActiveRuns,
  selectIsStreaming as selectWorkflowIsStreaming,
  // Legacy selectors (deprecated)
  selectWorkflowsList,
  selectActiveWorkflows,
  selectWorkflowRuns,
} from './workflows';
export type {
  // Core types
  WorkflowIndustry,
  WorkflowTemplate,
  WorkflowTemplateStatus,
  WorkflowRun,
  WorkflowRunStatus,
  WorkflowMessage,
  WorkflowMessageRole,
  WorkflowPhase,
  PhaseStatus,
  // Checkpoints
  Checkpoint,
  CheckpointType,
  CheckpointStatus,
  CheckpointOption,
  CheckpointResponse,
  // Materials and Sources
  ReferenceMaterial,
  MaterialType,
  DataSource,
  DataSourceType,
  ExpectedOutput,
  ArtifactType as WorkflowArtifactType,
  WorkflowArtifact,
  // Streaming
  WorkflowStreamingState,
  // Requests
  CreateTemplateRequest,
  UpdateTemplateRequest,
  StartRunRequest,
  SendWorkflowMessageRequest,
  RespondToCheckpointRequest,
  // Responses
  WorkflowMessageResponse,
  MessageComponent,
  // Store types
  WorkflowsState,
  WorkflowsActions,
  WorkflowsStore,
  // Legacy types (deprecated)
  Workflow,
  WorkflowStatus,
  CreateWorkflowRequest,
  UpdateWorkflowRequest,
  RunWorkflowRequest,
} from './workflows';

// Billing Store - Subscriptions, usage, invoices
export {
  useBillingStore,
  selectSubscription,
  selectCurrentPlan,
  selectCurrentUsage,
  selectUsagePercentage,
  selectDefaultPaymentMethod,
} from './billing';
export type {
  Subscription,
  SubscriptionStatus,
  Plan,
  PlanTier,
  PlanLimits,
  Usage,
  UsageMetrics,
  Invoice,
  InvoiceStatus,
  PaymentMethod,
  BillingState,
  BillingActions,
  BillingStore,
} from './billing';

// Models Store - AI model configuration, usage
export {
  useModelsStore,
  selectModelsList,
  selectModelsByProvider,
  selectAvailableModels,
  selectSelectedModel,
  selectDefaultModel,
} from './models';
export type {
  Model,
  ModelProvider,
  ModelCapability,
  ModelPricing,
  ModelConfig,
  ModelUsage,
  ModelsState,
  ModelsActions,
  ModelsStore,
} from './models';

// UI Store - Theme, sidebar, panels, modals, notifications
export {
  useUIStore,
  selectTheme,
  selectResolvedTheme,
  selectIsDarkMode,
  selectSidebar,
  selectIsSidebarCollapsed,
  selectPanel,
  selectIsPanelOpen,
  selectModal,
  selectIsModalOpen,
  selectCommandPalette,
  selectIsCommandPaletteOpen,
  selectNotifications,
  selectToasts,
  selectIsGlobalLoading,
} from './ui';
export type {
  Theme,
  ModalType,
  ModalState,
  PanelPosition,
  PanelState,
  SidebarState,
  CommandPaletteState,
  NotificationType,
  Notification,
  Toast,
  UIState,
  UIActions,
  UIStore,
} from './ui';

// Settings Store - User profile, notifications, security
export { useSettingsStore } from './settings';
export type {
  UserProfile,
  NotificationPreferences,
  NotificationPreferencesAdapted,
  SecuritySettings,
  SecuritySettingsAdapted,
  TrustedDevice,
  SettingsState,
  SettingsActions,
  SettingsStore,
} from './settings';

// Admin Store - Organization, billing, users, security management
export { useAdminStore } from './admin';
export type {
  OrganizationProfile,
  OrganizationBranding,
  AdminTab,
  AdminState,
  AdminActions,
  AdminStore,
} from './admin';

// =============================================================================
// UI STATE STORES (Client State Only)
// =============================================================================

// Vault UI Store - Selection, navigation, modals (NOT server data)
export { useVaultUIStore } from './vault';
export type {
  VaultUIState,
  VaultUIActions,
  VaultUIStore,
  UploadProgress as VaultUploadProgress,
} from './vault/vaultUIStore';

// Billing UI Store - Tabs, modals, form state (NOT subscription data)
export { useBillingUIStore } from './billing';
export type {
  BillingTab,
  BillingInterval,
  BillingUIState,
  BillingUIActions,
  BillingUIStore,
} from './billing/billingUIStore';

// Workspaces UI Store - Navigation, modals, selection (NOT workspace data)
export { useWorkspacesUIStore } from './workspaces';
export type {
  WorkspaceTab,
  WorkspaceView,
  WorkspacesUIState,
  WorkspacesUIActions,
  WorkspacesUIStore,
} from './workspaces/workspacesUIStore';

// Agents UI Store - View, filters, job tracking (NOT agent data)
export { useAgentsUIStore } from './agents';
export type {
  AgentView,
  AgentFilter,
  JobProgress,
  AgentsUIState,
  AgentsUIActions,
  AgentsUIStore,
} from './agents/agentsUIStore';

// =============================================================================
// LEGACY COMPATIBILITY EXPORTS
// =============================================================================

// Theme store alias - useUIStore provides theme functionality
export { useUIStore as useThemeStore } from './ui';

// Workspace alias
export { useWorkspacesStore as useWorkspace } from './workspaces';

// Records store compatibility - combines sources, artifacts, knowledge
// Components should migrate to using individual stores directly
export {
  useSourcesStore as useRecordsStore,
} from './sources';

// AI Employees alias - maps to Agents store
export { useAgentsStore as useAIEmployeesStore } from './agents';

// Workspace store alias for DocPanel etc.
export { useUIStore as useWorkspaceStore } from './ui';

// File management alias - maps to Vault store
export { useVaultStore as useFileManagement } from './vault';

// Import management alias - maps to Vault store
export { useVaultStore as useImportStore } from './vault';
