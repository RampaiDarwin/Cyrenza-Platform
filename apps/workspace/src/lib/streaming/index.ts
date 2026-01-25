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
// TYPES
// =============================================================================

export type {
  // SSE Types
  SSEEventType,
  SSEEvent,
  ChunkEvent,
  ThinkingEvent,
  CitationEvent,
  
  // Stream Lifecycle
  StreamStartEvent,
  StreamEndEvent,
  StreamErrorEvent,
  ContentCompleteEvent,
  
  // Plan/Reasoning Types
  PlanStep,
  PlanStepStatus,
  PlanUpdateEvent,
  
  // Tool Types
  ToolCallData,
  
  // Artifact Types
  ArtifactEventData,
  ArtifactStartEvent,
  ArtifactTokenEvent,
  ArtifactSectionEvent,
  ArtifactDoneEvent,
  StreamingArtifactState,
  
  // Agent Routing Types
  AgentRoutingEvent,
  AgentSelectedEvent,

  // WebSocket Types
  WebSocketEventType,
  WebSocketMessage,
  NotificationPayload,
  WorkflowUpdatePayload,
  TaskUpdatePayload,
  PresencePayload,

  // Connection
  ConnectionState,
  ConnectionStatus,
  
  // Source Reference
  SourceReference,
} from './types';

