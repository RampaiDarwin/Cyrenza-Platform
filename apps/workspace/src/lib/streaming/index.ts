/**
 * Cyrenza Streaming Module — Content-Block Model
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
  ArtifactInfo,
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
// =============================================================================

export {
  useSSE,
  useWebSocket,
  useAgentStream,
  useWorkflowStream,
} from './hooks';

// =============================================================================
// TYPES — Content-Block Model (9 events)
// =============================================================================

export type {
  // Event types
  SSEEventType,
  BaseEvent,
  CyrenzaSSEEvent,
  ContentBlockType,
  ContentBlock,
  ContentDelta,
  StopReason,

  // Event interfaces
  MessageStartEvent,
  ContentBlockStartEvent,
  ContentBlockDeltaEvent,
  ContentBlockStopEvent,
  MessageDeltaEvent,
  MessageStopEvent,
  PingEvent,
  StreamErrorEvent,
  StreamErrorCode,
  SafetyWarningEvent,

  // Data types (persisted metadata, NOT SSE events)
  PlanStep,
  PlanStepStatus,
  SourceLocation,
  ProvenanceSource,
  CitationReference,
  ArtifactType,
  ArtifactFormat,

  // WebSocket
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
} from './types';
