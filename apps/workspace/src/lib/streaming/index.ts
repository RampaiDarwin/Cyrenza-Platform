/**
 * Cyrenza Streaming Module
 *
 * SSE and WebSocket clients for real-time communication.
 */

// =============================================================================
// SSE CLIENT
// =============================================================================

export {
  streamChat,
  streamChatMessage,
  streamAgentExecution,
} from './sse';

export type {
  SSEClientOptions,
  SSEConnection,
} from './sse';

// =============================================================================
// WEBSOCKET CLIENT
// =============================================================================

export {
  WebSocketClient,
  getWebSocketClient,
  disconnectWebSocket,
} from './websocket';

// =============================================================================
// STREAM HANDLERS
// Note: ChatStreamHandler removed - chat streaming handled directly via streamChat() in chatStore
// =============================================================================

export {
  AgentStreamHandler,
  executeAgentStream,
  WorkflowStreamHandler,
  subscribeToWorkflow,
  VaultReviewHandler,
  subscribeToVaultReview,
} from './handlers';

export type {
  AgentExecuteRequest,
  AgentStreamCallbacks,
  AgentExecuteResult,
  WorkflowStreamCallbacks,
  VaultReview,
  ReviewFileResult,
  VaultReviewCallbacks,
} from './handlers';

// =============================================================================
// NOTIFICATIONS & CONNECTION MANAGER
// =============================================================================

export {
  notificationManager,
  requestNotificationPermission,
} from './notifications';

export type {
  NotificationType,
  Notification,
} from './notifications';

export { connectionManager } from './connectionManager';

// =============================================================================
// REACT HOOKS
// Note: useChatStream removed - chat streaming handled directly via chatStore
// =============================================================================

export {
  useSSE,
  useWebSocket,
  useAgentStream,
  useWorkflowStream,
} from './hooks';

// =============================================================================
// TYPES (32 SSE Events + WebSocket + Connection)
// =============================================================================

export type {
  // SSE Event Types
  SSEEventType,
  SSEEvent,
  ReasoningEventType,
  ExecutionEventType,
  SearchEventType,
  SummaryEventType,
  CitationEventType,
  ArtifactEventType,
  AttachmentEventType,
  SystemEventType,
  ContentEventType,
  
  // Stream Lifecycle
  StreamStartEvent,
  StreamEndEvent,
  StreamErrorEvent,
  
  // Content Events
  ChunkEvent,
  ContentCompleteEvent,
  
  // Reasoning Events (4)
  ThinkingEvent,
  ThinkingPhase,
  ReasoningType,
  ReasoningStartEvent,
  ReasoningChunkEvent,
  ReasoningCompleteEvent,
  
  // Execution Events (4)
  PlanStep,
  PlanStepStatus,
  PlanUpdateEvent,
  ToolCallStartEvent,
  ToolResultChunkEvent,
  ToolCallEndEvent,
  ToolCallData,
  
  // Search/RAG Events (3)
  SearchType,
  SearchSource,
  SearchStartEvent,
  SearchResultEvent,
  SearchCompleteEvent,
  
  // Summary Events (3)
  SummaryType,
  SummaryLength,
  SummaryStartEvent,
  SummaryChunkEvent,
  SummaryCompleteEvent,
  
  // Provenance & Citation Events (3)
  SourceLocation,
  ProvenanceSource,
  ProvenanceEvent,
  CitationInlineEvent,
  CitationReference,
  CitationMapEvent,
  CitationEvent,
  SourceAddedEvent,
  
  // Artifact Events (5)
  ArtifactType,
  ArtifactFormat,
  ArtifactStartEvent,
  ArtifactChunkEvent,
  ArtifactProgressEvent,
  ArtifactCompleteEvent,
  ArtifactErrorCode,
  ArtifactErrorEvent,
  ArtifactEventData,
  ArtifactSectionEvent,
  ArtifactTokenEvent,
  ArtifactDoneEvent,
  StreamingArtifactState,
  
  // System Events (4)
  ContextUsedEvent,
  HeartbeatEvent,
  RateLimitType,
  RateLimitWarningEvent,
  ConversationTitleEvent,
  
  // Attachment Events (1)
  AttachmentProcessingStatus,
  AttachmentPendingEvent,
  
  // Agent Routing (Legacy)
  AgentRoutingEvent,
  AgentSelectedEvent,

  // WebSocket Types
  WebSocketEventType,
  WebSocketClientEventType,
  WebSocketServerEventType,
  WebSocketMessage,
  NotificationPayload,
  WorkflowUpdatePayload,
  TaskUpdatePayload,
  PresencePayload,

  // Connection
  ConnectionState,
  ConnectionStatus,
  
  // Source Reference (Legacy)
  SourceReference,
  
  // Error Types
  ErrorEvent,
  DoneEvent,
} from './types';

