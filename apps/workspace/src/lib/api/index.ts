/**
 * Cyrenza API Client
 * 
 * Unified export for all API modules.
 * 
 * @example
 * import { authApi, chatApi, vaultApi } from '@/lib/api';
 * 
 * await authApi.login({ email, password });
 * const conversations = await chatApi.listConversations();
 */

// =============================================================================
// Core Client
// =============================================================================

export {
  apiClient,
  get,
  post,
  put,
  patch,
  del,
  upload,
  download,
  getApiBaseUrl,
  clearInflightRequests,
} from './client';

export type { RequestOptions, ClientConfig } from './client';

// =============================================================================
// Interceptors
// =============================================================================

export {
  setAccessToken,
  getAccessToken,
  clearTokens,
  setTenantId,
  getTenantId,
  setWorkspaceId,
  getWorkspaceId,
} from './interceptors';

// =============================================================================
// Errors
// =============================================================================

export {
  ApiError,
  AuthError,
  ValidationError,
  RateLimitError,
  UploadLockedError,
  UploadByteBudgetError,
  NetworkError,
  TimeoutError,
  NotFoundError,
  ConflictError,
  ExternalServiceError,
  isApiError,
  isAuthError,
  isValidationError,
  isRateLimitError,
  isNetworkError,
  isTimeoutError,
  isNotFoundError,
  isConflictError,
  isExternalServiceError,
  isErrorCategory,
  requiresReauth as requiresReauthFromCode,
  isValidationCategory,
  isTransientError,
  getErrorMessage as getErrorMessageFromCode,
  GeneralErrorCodes,
  ValidationErrorCodes,
  AuthenticationErrorCodes,
  AuthorizationErrorCodes,
  ResourceErrorCodes,
  ConflictErrorCodes,
  ExternalServiceErrorCodes,
  TransientErrorCodes,
  FatalErrorCodes,
  ErrorCodes,
  RETRYABLE_STATUS_CODES,
  RETRYABLE_ERROR_CODES,
} from './errors';

export type {
  ErrorCode,
  ErrorName,
  APIErrorDetail,
  APIErrorResponse,
} from './errors';

// =============================================================================
// Error Handler
// =============================================================================

export {
  handleApiError,
  setToastFunction,
  getErrorMessage,
  isNetworkRelatedError,
  requiresReauth,
} from './errorHandler';

// =============================================================================
// API Modules
// =============================================================================

export { authApi } from './auth';
export { usersApi } from './users';
export { orgApi } from './org';
export { chatApi } from './chat';
export { agentsApi } from './agents';
export { vaultApi } from './vault';
export { sourcesApi } from './sources';
export { connectionsApi } from './connections';
export { knowledgeApi } from './knowledge';
export { artifactsApi } from './artifacts';
export { artifactTemplatesApi } from './artifactTemplates';
export { encyclopediaApi } from './encyclopedia';
export { sourceConnectionsApi } from './sourceConnections';
export { workspacesApi } from './workspaces';
export { workflowsApi } from './workflows';
export type {
  ExecutionPhase,
  GoldenExample,
  WorkflowSpec,
  WorkflowRevision,
  WorkflowRunStatus,
  WorkflowRunSummary,
  WorkflowRun,
  WorkflowSummary,
  Workflow,
  SaveFromConversationRequest,
  WorkflowSpecUpdates,
  WorkflowPatchRequest,
  WorkflowRunRequest,
  WorkflowSource,
  WorkflowVertical,
  DeliverableType,
  CatalogInputType,
  CatalogRequiredInput,
  CatalogBlock,
  WorkflowForkRequest,
  WorkflowForkResponse,
  WorkflowListResponse,
  WorkflowListParams,
  RunInputValidationDetail,
} from './workflows';
export { triggersApi } from './triggers';
export { briefsApi } from './briefs';
export { billingApi } from './billing';
export { apiKeysApi } from './apiKeys';
export { healthApi } from './health';
export { modelsApi } from './models';
export { schedulesApi } from './schedules';
export { webhooksApi } from './webhooks';
export { documentsApi } from './documents';
export { governanceApi } from './governance';
export {
  adminV4Api,
  adminWorkspacesApi,
  adminUsersApi,
  adminAgentsApi,
  adminModelsApi,
  adminPoliciesApi,
  adminRolesApi,
  adminConnectionsApi,
  adminSSOApi,
  adminSharingApi,
  adminExportsApi,
  adminActivityApi,
  adminAnalyticsApi,
  adminBillingApi,
  adminOrganizationApi,
} from './admin';
export { fetchDevToken, isDevMode, isDevTokenAvailable } from './devAuth';
export type { DevTokenResponse } from './devAuth';

// =============================================================================
// Types
// =============================================================================

export type {
  // Common
  PaginatedResponse,
  ApiResponse,
  ErrorResponse,
  
  // Auth
  LoginRequest,
  LoginResponse,
  RegisterRequest,
  RegisterResponse,
  RefreshRequest,
  RefreshResponse,
  User,
  UserResponse,
  
  // Chat
  ChatRequest,
  ChatResponse,
  Message,
  Conversation,
  ConversationResponse,
  ConversationListResponse,
  
  // Agents
  Agent,
  AgentListResponse,
  AgentExecuteRequest,
  AgentExecuteResponse,
  Industry,
  IndustryListResponse,
  
  // Vault
  VaultFile,
  FileListResponse,
  UploadResponse,
  Folder,
  FolderListResponse,
  FolderCreateRequest,
  FolderResponse,
  ReviewStartRequest,
  Review,
  ReviewResponse,
  ReviewListResponse,
  Citation,
  FileProcessingStatus,
  VaultSearchRequest,
  VaultSearchResult,
  
  // Sources
  Source,
  SourceListResponse,
  SourceCreateRequest,
  
  // Connections
  Connection,
  ConnectionListResponse,
  ConnectionAuthUrl,
  
  // Knowledge
  KnowledgeArticle,
  KnowledgeListResponse,
  KnowledgeCreateRequest,
  KnowledgeEntry,
  KnowledgePattern,
  KnowledgeStats,
  KnowledgeSearchResult,
  
  // Artifacts
  Artifact,
  ArtifactListResponse,
  
  // Billing
  Plan,
  PricingTier,
  Subscription,
  CreateSubscriptionRequest,
  UsageSummary,
  UsageHistoryItem,
  Usage,
  Invoice,
  InvoiceLineItem,
  InvoicePreview,
  PaymentMethod,
  BillingData,
  RecordRunRequest,
  UpdateSeatsRequest,
  UpdateVerticalsRequest,
  
  // Workspace Templates
  WorkspaceTemplate,
  WorkspaceTemplateCategory,
  
  // Triggers
  Trigger as TriggerType,
  TriggerConfig as TriggerConfigType,
  TriggerLog,
  
  // Async Jobs
  AsyncJob,
} from './types';

// Users types (from users.ts)
export type {
  UserProfileUpdate,
  UserProfileResponse,
} from './users';

// Org types (from org.ts)
export type {
  Industry as OrgIndustry,
  OrgRole,
  InvitationCreateRequest,
  InvitationCreateResponse,
  BulkInviteRequest as OrgBulkInviteRequest,
  BulkInviteResponse as OrgBulkInviteResponse,
  Invitation as OrgInvitation,
  OrgUser,
  OrgBilling,
  OrgBranding,
  OrgSettings,
  OrgSettingsUpdate,
  ActivityLogEntry,
} from './org';

// Workspace types (from workspaces.ts)
export type {
  Workspace,
  WorkspaceMember,
  WorkspaceInvite,
  WorkspaceResponse,
  WorkspaceListResponse,
  WorkspaceCreate,
  WorkspaceUpdate,
  WorkspaceSettings,
  WorkspaceUserSettings,
  MemberResponse,
  MemberListResponse,
  MemberRole,
  AddMemberRequest,
  UpdateMemberRequest,
  TransferOwnershipRequest,
  DuplicateWorkspaceRequest,
} from './workspaces';

// Trigger types (from triggers.ts)
export type {
  Trigger,
  TriggerConfig,
  TriggerTarget,
  TriggerExecution,
} from './triggers';

// Model types (from models.ts)
export type {
  Model,
  ModelConfig,
  ModelUsage,
  ModelTiers,
  ModelsResponse,
} from './models';

// Schedule types (from schedules.ts)
export type {
  Schedule,
  ScheduleCreateRequest,
} from './schedules';

// Webhook types (from webhooks.ts)
export type {
  Webhook,
  WebhookEvent,
  WebhookCreateRequest,
} from './webhooks';

// API Key types (from apiKeys.ts)
export type {
  ApiKeyCreateRequest,
  ApiKeyCreateResponse,
} from './apiKeys';

// Health types (from health.ts)
export type {
  HealthResponse,
  ServiceCheck,
} from './health';

// Document types (from documents.ts)
export type {
  Document,
  DocumentChunk,
  ExtractionResult,
} from './documents';

// Governance types (from governance.ts)
export type {
  Approval,
  ApprovalApprover,
  ApprovalComment,
  CreateApprovalRequest,
  ApprovalActionRequest,
  AuditLog,
  AuditLogFilters,
  AuditReportRequest,
  AuditReport,
  ComplianceFramework,
  ComplianceControl,
  ComplianceEvidence,
  Policy,
  PolicyRule,
  PolicyCondition,
  PolicyAction,
  PolicyScope,
  CreatePolicyRequest as GovernanceCreatePolicyRequest,
  UpdatePolicyRequest as GovernanceUpdatePolicyRequest,
  Risk,
} from './governance';

// Admin types (from admin.ts)
export type {
  AdminUser,
  AdminAgent,
  AdminModel,
  AdminPolicy,
  AdminPolicyRule,
  AdminConnection,
  AdminRole,
  AdminSSOConfig,
  AdminSharingSettings,
  AdminExportSettings,
  AdminExportFormat,
  AdminActivityLog,
  AdminAnalytics,
  AdminAgentAnalytics,
  AdminUserAnalytics,
  AdminOrganization,
  AdminOrgSettings,
  AdminBilling,
  InviteUserRequest,
  CreatePolicyRequest as AdminCreatePolicyRequest,
  UpdatePolicyRequest as AdminUpdatePolicyRequest,
  CreateRoleRequest,
  UpdateRoleRequest,
  UpdateSSOConfigRequest,
} from './admin';

// Encyclopedia types (from encyclopedia.ts)
export type {
  EncyclopediaEntry,
  EntryCategory,
  EntryStatus,
  RelationType,
  ChangeType,
  WorkflowAction,
  EntryCreateRequest,
  EntryUpdateRequest,
  EntryVersion,
  EntryRelation,
  EntryDiff,
  EntrySearchRequest,
  EntrySearchResponse,
  CategoryInfo,
  EntryListResponse,
  SuggestionType,
  SuggestionStatus,
  SuggestionAction,
  EntrySuggestion,
  SuggestionListResponse,
} from './encyclopedia';

// Source Connections types (from sourceConnections.ts)
export type {
  ConnectorType,
  ConnectionStatus,
  SyncType,
  SyncStatus,
  IngestionStatus,
  Connector,
  Connection as SourceConnection,
  ConnectionCreateRequest as SourceConnectionCreateRequest,
  OAuthInitResponse,
  OAuthCallbackResponse,
  SyncJob,
  TriggerSyncRequest,
  SourceProvenance,
  ExtractedEntity,
  SourceDocument,
  SourceListResponse as SourceDocumentListResponse,
} from './sourceConnections';

// Artifact types (from artifacts.ts)
export type {
  ArtifactType,
  ArtifactFormat,
  VersionStatus,
  ArtifactVersion,
  ArtifactMetadata,
  ArtifactCreateRequest,
  LineageNode,
  LineageEdge,
  LineageResponse,
  ArtifactResponse,
  ArtifactPreviewResponse,
  ConversationArtifactSummary,
} from './artifacts';

// Artifact template types (from artifactTemplates.ts)
export type {
  ArtifactTemplate,
  ArtifactTemplateCreateRequest,
  ArtifactTemplateFormat,
} from './artifactTemplates';
