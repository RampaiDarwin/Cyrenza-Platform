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
  NetworkError,
  TimeoutError,
  isApiError,
  isAuthError,
  isValidationError,
  isRateLimitError,
  isNetworkError,
  isTimeoutError,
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
export { chatApi } from './chat';
export { agentsApi } from './agents';
export { vaultApi } from './vault';
export { sourcesApi } from './sources';
export { connectionsApi } from './connections';
export { knowledgeApi } from './knowledge';
export { artifactsApi } from './artifacts';
export { workspacesApi } from './workspaces';
export { workflowsApi } from './workflows';
export { automationsApi } from './automations';
export { triggersApi } from './triggers';
export { billingApi } from './billing';
export { modelsApi } from './models';
export { documentsApi } from './documents';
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
  
  // Artifacts
  Artifact,
  ArtifactListResponse,
  
  // Workflows
  Workflow,
  WorkflowListResponse,
  WorkflowCreateRequest,
  WorkflowUpdateRequest,
  WorkflowStep,
  WorkflowTrigger,
  WorkflowInstance,
  WorkflowInstanceListResponse,
  WorkflowTemplate,
  WorkflowTemplateListResponse,
  WorkflowVersion,
  WorkflowVersionListResponse,
  ValidateWorkflowRequest,
  ValidateWorkflowResponse,
  ExecuteWorkflowRequest,
  ExecuteWorkflowResponse,
  
  // Billing
  Plan,
  Subscription,
  Usage,
  Invoice,
  PaymentMethod,
  BillingData,
} from './types';

// Workspace types (from workspaces.ts)
export type {
  Workspace,
  WorkspaceMember,
  WorkspaceInvite,
} from './workspaces';

// Automation types (from automations.ts)
export type {
  Automation,
  AutomationTrigger,
  AutomationAction,
  AutomationCondition,
  AutomationRun,
} from './automations';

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
} from './models';

// Document types (from documents.ts)
export type {
  Document,
  DocumentChunk,
  ExtractionResult,
} from './documents';
