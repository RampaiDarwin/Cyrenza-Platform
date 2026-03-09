/**
 * Cyrenza Chat Store Types
 * 
 * Comprehensive types for chat state management with 25 SSE events.
 */

import type { 
  PlanStep, 
  PlanStepStatus,
  ThinkingPhase,
  ReasoningType,
  SearchResultEvent,
  ProvenanceSource,
  CitationReference,
  ArtifactProgressEvent,
  ArtifactErrorEvent,
} from '@/lib/streaming/types';

export type { PlanStep, PlanStepStatus, CitationReference, ProvenanceSource };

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
  agent_type?: string;
  model?: string;
  tokens_used?: number;
  duration_ms?: number;
  sources?: ProvenanceSource[];
  thinking?: string;
  reasoning?: string;
  citations?: CitationReference[];
  // Persisted streaming indicators (survive after stream ends)
  tool_calls?: { tool_id: string; tool_name: string; status: 'running' | 'completed' | 'failed' }[];
  artifacts?: { artifact_id: string; type: string; title: string; format: string }[];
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
  vault_file_ids?: string[];        // Individual files from Vault
  vault_folder_paths?: string[];    // Folders — backend expands to all files (max 10 folders, 100 files each)
  source_ids?: string[];            // Synced sources to include
  artifact_ids?: string[];          // Previous artifacts to reference
  previous_messages?: number;
  system_prompt?: string;
}

// =============================================================================
// STREAMING STATE - Comprehensive for 25 Events
// =============================================================================

/** Thinking/Reasoning state */
export interface ThinkingState {
  isThinking: boolean;
  phase: ThinkingPhase | null;
  text: string | null;
  progress: number | null;
}

/** Reasoning stream state */
export interface ReasoningState {
  isStreaming: boolean;
  type: ReasoningType | null;
  content: string;
  chunks: string[];
  isExpanded: boolean;
}

/** Tool call state */
export interface ToolCallState {
  tool_id: string;
  tool_name: string;
  status: 'running' | 'completed' | 'failed';
  context_message?: string;
  result_chunks: string[];
  result_preview?: string;
  error?: string;
  duration_ms?: number;
  started_at: string;
  completed_at?: string;
}

/** Search state */
export interface SearchState {
  isSearching: boolean;
  query: string | null;
  results: SearchResultEvent[];
  stats: {
    total_found: number;
    duration_ms: number;
  } | null;
}

/** Summary state */
export interface SummaryState {
  isSummarizing: boolean;
  document_title: string | null;
  content: string;
  isExpanded: boolean;
}

/** Citation state */
export interface CitationState {
  sources: ProvenanceSource[];
  inlineCitations: Map<string, CitationReference>;
  citationMap: CitationReference[];
  isPanelOpen: boolean;
  selectedCitation: CitationReference | null;
}

/** Artifact state */
export interface StreamingArtifact {
  artifact_id: string;
  type: string;
  title: string;
  content: string;
  format: string;
  isStreaming: boolean;
  progress?: ArtifactProgressEvent;
  error?: ArtifactErrorEvent;
  download_url?: string;
  preview_url?: string;
}

/** Agent routing state */
export interface AgentRouting {
  isRouting: boolean;
  candidates?: number;
  strategy?: string;
  selectedAgent?: {
    agent_id: string;
    agent_name: string;
    agent_type: string;
    confidence: number;
    reason?: string;
  };
}

/** Plan state */
export interface PlanState {
  version: number;
  steps: PlanStep[];
  currentStepId: string | null;
  status: 'planning' | 'executing' | 'completed' | 'failed';
  isExpanded: boolean;
}

/** System state */
export interface SystemState {
  rateLimitWarning: {
    message: string;
    usage_percent: number;
  } | null;
  contextInfo: {
    total_tokens: number;
    element_count: number;
  } | null;
}

/** Complete streaming state */
export interface StreamingState {
  // Core
  isStreaming: boolean;
  currentMessageId: string | null;
  streamedContent: string;
  streamId: string | null;
  
  // Reasoning (4 events)
  thinking: ThinkingState;
  reasoning: ReasoningState;
  
  // Execution (4 events)
  plan: PlanState | null;
  toolCalls: ToolCallState[];
  activeToolId: string | null;
  
  // Search/RAG (3 events)
  search: SearchState;
  
  // Summary (3 events)
  summary: SummaryState;
  
  // Citations (3 events)
  citations: CitationState;
  
  // Artifacts (5 events)
  artifacts: StreamingArtifact[];
  streamingArtifactId: string | null;
  
  // Agent routing
  agentRouting: AgentRouting | null;
  
  // Model being used (from stream_start)
  activeModel: string | null;
  
  // System (4 events)
  system: SystemState;
  
  // Pending title (for new conversations where title arrives before conversation is created)
  pendingTitle: { conversationId: string; title: string } | null;
}

// =============================================================================
// CHAT STORE
// =============================================================================

export interface ChatState {
  conversations: Map<string, Conversation>;
  currentConversationId: string | null;
  messagesByConversation: Map<string, Message[]>;
  streaming: StreamingState;
  isLoading: boolean;
  isSending: boolean;
  error: string | null;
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
  setConversationTitleFromStream: (conversationId: string, title: string) => void;
  pinConversation: (conversationId: string, isPinned: boolean) => Promise<void>;

  // Message actions
  fetchMessages: (conversationId: string) => Promise<void>;
  sendMessage: (request: SendMessageRequest) => Promise<void>;
  editMessage: (messageId: string, newContent: string) => Promise<void>;
  regenerateMessage: (messageId: string) => Promise<void>;
  deleteMessage: (messageId: string) => Promise<void>;

  // Content streaming
  appendStreamChunk: (chunk: string) => void;
  
  // Reasoning actions (4 events)
  setThinking: (phase: ThinkingPhase | null, text?: string, progress?: number) => void;
  startReasoning: (type: ReasoningType) => void;
  appendReasoningChunk: (content: string) => void;
  completeReasoning: (fullText: string) => void;
  toggleReasoningExpanded: () => void;
  
  // Execution actions (4 events)
  updatePlan: (plan: { version: number; steps: PlanStep[]; currentStepId?: string; status: 'planning' | 'executing' | 'completed' | 'failed' }) => void;
  updatePlanStep: (stepId: string, updates: Partial<PlanStep>) => void;
  togglePlanExpanded: () => void;
  startToolCall: (toolId: string, toolName: string, contextMessage?: string) => void;
  appendToolResult: (toolId: string, content: string) => void;
  endToolCall: (toolId: string, success: boolean, resultPreview?: string, error?: string, durationMs?: number) => void;
  
  // Search actions (3 events)
  startSearch: (query: string) => void;
  addSearchResult: (result: SearchResultEvent) => void;
  completeSearch: (totalFound: number, durationMs: number) => void;
  
  // Summary actions (3 events)
  startSummary: (documentTitle: string) => void;
  appendSummaryChunk: (content: string) => void;
  completeSummary: () => void;
  toggleSummaryExpanded: () => void;
  
  // Citation actions (3 events)
  setProvenance: (sources: ProvenanceSource[]) => void;
  addInlineCitation: (marker: string, citation: CitationReference) => void;
  setCitationMap: (citations: CitationReference[]) => void;
  toggleCitationPanel: () => void;
  selectCitation: (citation: CitationReference | null) => void;
  
  // Artifact actions (5 events)
  startArtifact: (artifact: { artifact_id: string; type: string; title: string; format: string }) => void;
  appendArtifactChunk: (artifactId: string, content: string) => void;
  updateArtifactProgress: (artifactId: string, progress: ArtifactProgressEvent) => void;
  completeArtifact: (artifactId: string, downloadUrl: string, previewUrl?: string) => void;
  setArtifactError: (artifactId: string, error: ArtifactErrorEvent) => void;
  
  // Agent routing
  setAgentRouting: (routing: { candidates?: number; strategy?: string }) => void;
  setAgentSelected: (agent: { agent_id: string; agent_name: string; agent_type: string; confidence: number; reason?: string }) => void;
  
  // System actions (3 events)
  setRateLimitWarning: (message: string, usagePercent: number) => void;
  setContextInfo: (totalTokens: number, elementCount: number) => void;
  
  // Stream lifecycle
  startStream: (streamId: string, conversationId: string) => void;
  finalizeStream: (messageId: string, fullContent: string) => void;
  cancelStream: () => Promise<void>;

  // State actions
  setError: (error: string | null) => void;
  reset: () => void;
  
  // Legacy (backward compatibility)
  setThinkingLegacy: (thinking: string | null) => void;
  addToolCall: (toolCall: { tool_id: string; tool_name: string; status: 'running' | 'completed' | 'failed'; input?: Record<string, unknown>; started_at: string }) => void;
  updateToolCall: (toolId: string, updates: Partial<ToolCallState>) => void;
  addArtifact: (artifact: StreamingArtifact) => void;
  startArtifactStream: (artifact: { artifact_id: string; type: string; title: string; format: string }) => void;
  appendArtifactToken: (artifactId: string, token: string) => void;
  finalizeArtifact: (artifact: StreamingArtifact) => void;
  addCitation: (citation: { text: string; source_id: string; source_title: string; page?: number }) => void;
}

export type ChatStore = ChatState & ChatActions;

// =============================================================================
// INITIAL STATES
// =============================================================================

export const initialThinkingState: ThinkingState = {
  isThinking: false,
  phase: null,
  text: null,
  progress: null,
};

export const initialReasoningState: ReasoningState = {
  isStreaming: false,
  type: null,
  content: '',
  chunks: [],
  isExpanded: false,
};

export const initialSearchState: SearchState = {
  isSearching: false,
  query: null,
  results: [],
  stats: null,
};

export const initialSummaryState: SummaryState = {
  isSummarizing: false,
  document_title: null,
  content: '',
  isExpanded: false,
};

export const initialCitationState: CitationState = {
  sources: [],
  inlineCitations: new Map(),
  citationMap: [],
  isPanelOpen: false,
  selectedCitation: null,
};

export const initialSystemState: SystemState = {
  rateLimitWarning: null,
  contextInfo: null,
};

export const initialStreamingState: StreamingState = {
  isStreaming: false,
  currentMessageId: null,
  streamedContent: '',
  streamId: null,
  thinking: initialThinkingState,
  reasoning: initialReasoningState,
  plan: null,
  toolCalls: [],
  activeToolId: null,
  search: initialSearchState,
  summary: initialSummaryState,
  citations: initialCitationState,
  artifacts: [],
  streamingArtifactId: null,
  agentRouting: null,
  activeModel: null,
  system: initialSystemState,
  pendingTitle: null,
};
