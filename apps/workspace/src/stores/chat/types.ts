/**
 * Cyrenza Chat Store Types
 */

// =============================================================================
// IMPORTS FROM STREAMING TYPES
// =============================================================================

import type { PlanStep, PlanStepStatus } from '@/lib/streaming/types';

export type { PlanStep, PlanStepStatus };

// =============================================================================
// MESSAGE
// =============================================================================

export type MessageRole = 'user' | 'assistant' | 'system';
export type MessageStatus = 'sending' | 'sent' | 'failed' | 'streaming';

export interface Message {
  message_id: string;
  conversation_id: string;
  role: MessageRole;
  content: string;
  created_at: string;
  status: MessageStatus;
  metadata?: MessageMetadata;
}

export interface MessageMetadata {
  agent_id?: string;
  agent_name?: string;
  model?: string;
  tokens_used?: number;
  duration_ms?: number;
  sources?: MessageSource[];
  thinking?: string;
}

export interface MessageSource {
  source_id: string;
  title: string;
  excerpt?: string;
  relevance_score?: number;
}

// =============================================================================
// CONVERSATION
// =============================================================================

export interface Conversation {
  id: string;
  title: string;
  agent_id?: string;
  messages: Message[];
  created_at: string;
  updated_at: string;
  is_pinned: boolean;
  metadata?: ConversationMetadata;
}

export interface ConversationMetadata {
  total_messages?: number;
  last_message_preview?: string;
  tags?: string[];
}

// =============================================================================
// CHAT REQUESTS
// =============================================================================

export interface SendMessageRequest {
  content: string;
  agent_id?: string;
  model?: string;
  context?: ChatContext;
}

export interface ChatContext {
  source_ids?: string[];
  previous_messages?: number;
  system_prompt?: string;
}

// =============================================================================
// STREAMING
// =============================================================================

export interface ToolCall {
  tool_id: string;
  tool_name: string;
  status: 'running' | 'completed' | 'failed';
  input?: Record<string, unknown>;
  output?: unknown;
  error?: string;
  started_at: string;
  completed_at?: string;
}

export interface StreamingArtifact {
  artifact_id: string;
  type: string;
  title: string;
  content: string;
  format: string;
  /** Whether artifact is still streaming tokens */
  isStreaming?: boolean;
  /** Section boundaries for structured artifacts */
  sections?: ArtifactSection[];
}

export interface ArtifactSection {
  section_id: string;
  section_title: string;
  section_type: 'heading' | 'paragraph' | 'list' | 'code' | 'table' | 'custom';
  content?: string;
}

export interface StreamingCitation {
  text: string;
  source_id: string;
  source_title: string;
  page?: number;
}

/** Agent routing state during streaming */
export interface AgentRouting {
  /** Whether agent selection is in progress */
  isRouting: boolean;
  /** Number of candidate agents considered */
  candidates?: number;
  /** Routing strategy used */
  strategy?: string;
  /** Selected agent info (once selected) */
  selectedAgent?: {
    agent_id: string;
    agent_name: string;
    agent_type: string;
    confidence: number;
    reason?: string;
  };
}

/** Agent plan state during streaming */
export interface PlanState {
  /** Version number of the plan */
  version: number;
  /** List of plan steps */
  steps: PlanStep[];
  /** Current step being executed (step_id) */
  currentStepId: string | null;
  /** Overall plan status */
  status: 'planning' | 'executing' | 'completed' | 'failed';
}

/** Thinking stage for reasoning display */
export type ThinkingStage = 'planning' | 'reasoning' | 'synthesizing';

export interface StreamingState {
  isStreaming: boolean;
  currentMessageId: string | null;
  streamedContent: string;
  /** Current thinking text */
  thinking: string | null;
  /** Current thinking stage for UI differentiation */
  thinkingStage: ThinkingStage | null;
  toolCalls: ToolCall[];
  artifacts: StreamingArtifact[];
  /** Currently streaming artifact ID (if any) */
  streamingArtifactId: string | null;
  citations: StreamingCitation[];
  /** Agent routing/selection state */
  agentRouting: AgentRouting | null;
  /** Agent plan state (for multi-step reasoning) */
  plan: PlanState | null;
  /** Stream ID for tracking */
  streamId: string | null;
}

// =============================================================================
// CHAT STORE
// =============================================================================

export interface ChatState {
  // Conversations
  conversations: Map<string, Conversation>;
  currentConversationId: string | null;

  // Messages (denormalized for quick access)
  messagesByConversation: Map<string, Message[]>;

  // Streaming
  streaming: StreamingState;

  // Loading
  isLoading: boolean;
  isSending: boolean;
  error: string | null;

  // Pagination
  hasMoreConversations: boolean;
  conversationsCursor: string | null;
}

export interface ChatActions {
  // Conversation actions
  fetchConversations: (limit?: number) => Promise<void>;
  fetchMoreConversations: () => Promise<void>;
  createConversation: (title?: string, agentId?: string) => string;
  selectConversation: (conversationId: string | null) => void;
  deleteConversation: (conversationId: string) => Promise<void>;
  updateConversationTitle: (conversationId: string, title: string) => Promise<void>;
  pinConversation: (conversationId: string, isPinned: boolean) => Promise<void>;

  // Message actions
  fetchMessages: (conversationId: string) => Promise<void>;
  sendMessage: (request: SendMessageRequest) => Promise<void>;
  editMessage: (messageId: string, newContent: string) => Promise<void>;
  regenerateMessage: (messageId: string) => Promise<void>;
  deleteMessage: (messageId: string) => Promise<void>;

  // Streaming actions
  appendStreamChunk: (chunk: string) => void;
  setThinking: (thinking: string | null) => void;
  addToolCall: (toolCall: ToolCall) => void;
  updateToolCall: (toolId: string, updates: Partial<ToolCall>) => void;
  // Legacy: complete artifact in single event
  addArtifact: (artifact: StreamingArtifact) => void;
  // Streaming artifact actions
  startArtifactStream: (artifact: { artifact_id: string; type: string; title: string; format: string }) => void;
  appendArtifactToken: (artifactId: string, token: string) => void;
  addArtifactSection: (artifactId: string, section: ArtifactSection) => void;
  finalizeArtifact: (artifact: StreamingArtifact) => void;
  addCitation: (citation: StreamingCitation) => void;
  // Agent routing actions
  setAgentRouting: (routing: { candidates?: number; strategy?: string }) => void;
  setAgentSelected: (agent: { agent_id: string; agent_name: string; agent_type: string; confidence: number; reason?: string }) => void;
  // Plan/reasoning actions
  setThinkingWithStage: (thinking: string | null, stage?: ThinkingStage) => void;
  updatePlan: (plan: { version: number; steps: PlanStep[]; currentStepId?: string; status: 'planning' | 'executing' | 'completed' | 'failed' }) => void;
  updatePlanStep: (stepId: string, updates: Partial<PlanStep>) => void;
  // Stream lifecycle
  startStream: (streamId: string, conversationId: string) => void;
  finalizeStream: (messageId: string, fullContent: string) => void;
  cancelStream: () => void;

  // State actions
  setError: (error: string | null) => void;
  reset: () => void;
}

export type ChatStore = ChatState & ChatActions;
