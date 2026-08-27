/**
 * Cyrenza API Client
 * 
 * Unified export for all API modules.
 * 
 * @example
 * import { authApi, chatApi, vaultApi } from '@/lib/api';
 * 
 * const user = await authApi.me();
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
export { vaultApi } from './vault';
export type {
  VaultEvidenceInspection,
  VaultSearchResponse,
} from './vault';
export { dealIntakeApi } from './dealIntake';
export type {
  DealIntake,
  DealIntakeDetail,
  DealIntakeFile,
  DealIntakeList,
  DealIntakeStatus,
} from './dealIntake';
export { connectionsApi } from './connections';
export type {
  ConfiguredConnector,
  ConnectedSourceItem,
  ConnectedSourcePage,
  ConnectorVerification,
} from './connections';
export { artifactsApi } from './artifacts';
export { artifactTemplatesApi } from './artifactTemplates';
export { workspacesApi } from './workspaces';
export { creApi } from './cre';
export { productionApi } from './production';
export type {
  ProductionAcceptance,
  ProductionContract,
  ProductionCorrection,
  ProductionCostRate,
  ProductionDeliverable,
  ProductionDeliverableList,
  ProductionDeliverableListParams,
  ProductionDelegationSignal,
  ProductionEvaluation,
  ProductionException,
  ProductionFinding,
  ProductionMetrics,
  ProductionReviewSession,
  ProductionVersion,
  ProductionVersionDetail,
  ProductionVersionList,
} from './production';
export { documentIntelligenceApi } from './documentIntelligence';
export type {
  CandidateFact,
  CandidateFactList,
  DocumentExtractionRun,
  DocumentInterpretationList,
  DocumentRelationship,
  DocumentRelationshipList,
} from './documentIntelligence';
export { valuationApi } from './valuation';
export type { ValuationRun } from './valuation';
export { policyApi } from './policy';
export type {
  DealPolicyEvaluation,
  DealPolicyException,
  FirmPolicyRule,
  FirmPolicySet,
  FirmPolicyVersion,
  FirmPolicyVersionDetail,
  FirmPolicyVersionComparison,
} from './policy';
export { propertyPerformanceApi } from './propertyPerformance';
export type {
  PropertyAssetEvent,
  PropertyCovenant,
  PropertyCovenantResult,
  PropertyLifecycleDeal,
  PropertyMilestone,
  PropertyPerformancePeriod,
  PropertySurveillanceReview,
} from './propertyPerformance';
export { firmIntelligenceApi } from './firmIntelligence';
export type {
  CorpusDocument,
  FirmIntelligenceCorpus,
  FirmIntelligenceSettings,
} from './firmIntelligence';
export { streamTabularRun } from './tabular';
export type {
  TabularRunStreamController,
  TabularRunStreamOptions,
  TabularRunStreamState,
} from './tabular';
export type {
  CreTableRow,
  AssetClass,
  Deal,
  DealAnalysisKind,
  DealCreate,
  DealContract,
  DealDetail,
  DealActivityContract,
  DealActivityParams,
  DealCommercialContextContract,
  DealDocument,
  DealPrecedentDetailContract,
  DealPrecedentListContract,
  DealPrecedentListParams,
  DealRoomContract,
  DealRoomParams,
  DealPropertyLinkContract,
  DealPropertyLinkListContract,
  DealStage,
  DealStatus,
  DealTransactionSummary,
  DealType,
  DealVariance,
  DecisionPackage,
  DiligenceIssue,
  FirmIntelligenceRecord,
  FirmIntelligenceRecordType,
  Property,
  ProfessionalWorkContract,
  ProfessionalWorkDetail,
  ProfessionalWorkEnvelope,
  ProfessionalWorkListContract,
  ProfessionalWorkRevision,
  ProfessionalWorkSummary,
  ProfessionalAttention,
  PerformanceLearningDetailContract,
  PerformanceLearningListContract,
  PerformanceLearningListParams,
  ReviewStatus,
  StandardCandidate,
  StandardCandidateEnvelope,
  StandardCandidateListContract,
  StandardCandidatePromotionContract,
  UnderwritingRun,
  TabularCellContract,
  TabularActivityContract,
  TabularColumnContract,
  TabularGridContract,
  TabularReviewContract,
  TabularReviewListContract,
  TabularSchedulePositionContract,
  TabularRunContract,
  TabularRunEvent,
  TabularRunEventName,
} from './cre';
export { apiKeysApi } from './apiKeys';
export { healthApi } from './health';

// =============================================================================
// Types
// =============================================================================

export type {
  // Common
  PaginatedResponse,
  ApiResponse,
  ErrorResponse,
  
  // Auth
  User,
  UserResponse,
  
  // Chat
  ChatRequest,
  ChatResponse,
  Message,
  Conversation,
  ConversationResponse,
  ConversationListResponse,
  
  // Vault
  VaultFile,
  FileListResponse,
  UploadResponse,
  Folder,
  FolderListResponse,
  FolderCreateRequest,
  FolderResponse,
  Citation,
  
  // Connections
  Connection,
  ConnectionListResponse,
  ConnectionAuthUrl,
  
  // Artifacts
  Artifact,
  ArtifactListResponse,
  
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
  WorkspaceResponse,
  WorkspaceListResponse,
  WorkspaceCreate,
  WorkspaceSettings,
  MemberResponse,
  MemberListResponse,
  MemberRole,
  AddMemberRequest,
} from './workspaces';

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

// Artifact types (from artifacts.ts)
export type {
  ArtifactType,
  ArtifactFormat,
  ArtifactVersion,
  ArtifactMetadata,
  ArtifactPreviewResponse,
  ConversationArtifactSummary,
} from './artifacts';

// Artifact template types (from artifactTemplates.ts)
export type {
  ArtifactTemplate,
  ArtifactTemplateCreateRequest,
  ArtifactTemplateFormat,
} from './artifactTemplates';
