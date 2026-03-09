/**
 * Cyrenza SSE Client
 * 
 * Server-Sent Events client for streaming chat and agent responses.
 * Handles all 25 backend stream event types.
 * 
 * Endpoint: POST /v1/chat/completions (SSE)
 */

import { getAccessToken, getTenantId, getWorkspaceId } from '../api/interceptors';
import type {
  SSEEvent,
  ChunkEvent,
  ThinkingEvent,
  ToolCallData,
  ArtifactEventData,
  ArtifactStartEvent,
  ArtifactSectionEvent,
  ArtifactDoneEvent,
  AgentRoutingEvent,
  AgentSelectedEvent,
  CitationEvent,
  SourceAddedEvent,
  StreamErrorEvent,
  StreamEndEvent,
  StreamStartEvent,
  PlanUpdateEvent,
  ConnectionState,
  // New event types (25 events)
  ReasoningStartEvent,
  ReasoningChunkEvent,
  ReasoningCompleteEvent,
  ToolCallStartEvent,
  ToolResultChunkEvent,
  ToolCallEndEvent,
  SearchStartEvent,
  SearchResultEvent,
  SearchCompleteEvent,
  SummaryStartEvent,
  SummaryChunkEvent,
  SummaryCompleteEvent,
  ProvenanceEvent,
  CitationInlineEvent,
  CitationMapEvent,
  ArtifactChunkEvent,
  ArtifactProgressEvent,
  ArtifactCompleteEvent,
  ArtifactErrorEvent,
  ContextUsedEvent,
  HeartbeatEvent,
  RateLimitWarningEvent,
  AttachmentPendingEvent,
} from './types';

// =============================================================================
// TYPES
// =============================================================================

export interface SSEClientOptions {
  url: string;
  body?: Record<string, unknown>;
  headers?: Record<string, string>;
  
  // Stream lifecycle callbacks
  onStreamStart?: (event: StreamStartEvent) => void;
  onStreamEnd?: (event: StreamEndEvent) => void;
  onHeartbeat?: (event: HeartbeatEvent) => void;
  
  // Content callbacks
  onChunk?: (chunk: ChunkEvent) => void;
  onContentComplete?: (content: string) => void;
  
  // Reasoning callbacks (4 events)
  onThinking?: (thinking: ThinkingEvent) => void;
  onReasoningStart?: (event: ReasoningStartEvent) => void;
  onReasoningChunk?: (event: ReasoningChunkEvent) => void;
  onReasoningComplete?: (event: ReasoningCompleteEvent) => void;
  
  // Execution callbacks (4 events)
  onPlanUpdate?: (plan: PlanUpdateEvent) => void;
  onToolCallStart?: (event: ToolCallStartEvent) => void;
  onToolResultChunk?: (event: ToolResultChunkEvent) => void;
  onToolCallEnd?: (event: ToolCallEndEvent) => void;
  
  // Search/RAG callbacks (3 events)
  onSearchStart?: (event: SearchStartEvent) => void;
  onSearchResult?: (event: SearchResultEvent) => void;
  onSearchComplete?: (event: SearchCompleteEvent) => void;
  
  // Summary callbacks (3 events)
  onSummaryStart?: (event: SummaryStartEvent) => void;
  onSummaryChunk?: (event: SummaryChunkEvent) => void;
  onSummaryComplete?: (event: SummaryCompleteEvent) => void;
  
  // Provenance & Citation callbacks (3 events)
  onProvenance?: (event: ProvenanceEvent) => void;
  onCitationInline?: (event: CitationInlineEvent) => void;
  onCitationMap?: (event: CitationMapEvent) => void;
  
  // Artifact callbacks (5 events)
  onArtifactStart?: (event: ArtifactStartEvent) => void;
  onArtifactChunk?: (event: ArtifactChunkEvent) => void;
  onArtifactProgress?: (event: ArtifactProgressEvent) => void;
  onArtifactComplete?: (event: ArtifactCompleteEvent) => void;
  onArtifactError?: (event: ArtifactErrorEvent) => void;
  
  // System callbacks (4 events)
  onContextUsed?: (event: ContextUsedEvent) => void;
  onRateLimitWarning?: (event: RateLimitWarningEvent) => void;
  onConversationTitle?: (event: { conversation_id: string; title: string }) => void;
  
  // Attachment callbacks (1 event)
  onAttachmentPending?: (event: AttachmentPendingEvent) => void;
  
  // Legacy callbacks (backward compatibility)
  onToolCall?: (tool: ToolCallData) => void;
  onToolStart?: (tool: ToolCallData) => void;
  onToolEnd?: (tool: ToolCallData) => void;
  onArtifact?: (artifact: ArtifactEventData) => void;
  onArtifactToken?: (artifactId: string, token: string) => void;
  onArtifactSection?: (section: ArtifactSectionEvent) => void;
  onArtifactDone?: (artifact: ArtifactDoneEvent) => void;
  onAgentRouting?: (routing: AgentRoutingEvent) => void;
  onAgentSelected?: (agent: AgentSelectedEvent) => void;
  onCitation?: (citation: CitationEvent) => void;
  onSourceAdded?: (source: SourceAddedEvent) => void;
  onComponent?: (component: Record<string, unknown>) => void;
  onError?: (error: StreamErrorEvent) => void;
  onDone?: (done: StreamEndEvent) => void;
  onStateChange?: (state: ConnectionState) => void;
  signal?: AbortSignal;
}

export interface SSEConnection {
  abort: () => void;
  state: ConnectionState;
}

// =============================================================================
// SSE CLIENT
// =============================================================================

/**
 * Create an SSE connection for streaming responses.
 * 
 * @example
 * const connection = streamChat({
 *   url: chatApi.getStreamUrl(),
 *   body: { message: 'Hello', conversation_id: '123' },
 *   onChunk: ({ content }) => {
 *     setResponse(prev => prev + content);
 *   },
 *   onDone: ({ message_id }) => {
 *     console.log('Message complete:', message_id);
 *   },
 * });
 * 
 * // To cancel:
 * connection.abort();
 */
export function streamChat(options: SSEClientOptions): SSEConnection {
  const controller = new AbortController();
  const signal = options.signal || controller.signal;
  
  let state: ConnectionState = 'connecting';
  
  const updateState = (newState: ConnectionState) => {
    state = newState;
    options.onStateChange?.(newState);
  };

  // Build headers
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    'Accept': 'text/event-stream',
    ...options.headers,
  };

  // Add auth headers
  const token = getAccessToken();
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const tenantId = getTenantId();
  if (tenantId) {
    headers['X-Tenant-ID'] = tenantId;
  }

  const workspaceId = getWorkspaceId();
  if (workspaceId) {
    headers['X-Workspace-ID'] = workspaceId;
  }

  headers['X-Request-ID'] = crypto.randomUUID();

  // Make the streaming request
  (async () => {
    try {
      const response = await fetch(options.url, {
        method: 'POST',
        headers,
        body: JSON.stringify({ ...options.body, stream: true }),
        signal,
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        updateState('error');
        options.onError?.({
          error_code: errorData.error?.code || 'STREAM_ERROR',
          error_message: errorData.error?.message || `HTTP ${response.status}`,
          recoverable: false,
          partial_content: false,
          code: errorData.error?.code || 'STREAM_ERROR',
          message: errorData.error?.message || `HTTP ${response.status}`,
          details: errorData.error?.details,
        });
        return;
      }

      updateState('connected');

      const reader = response.body?.getReader();
      if (!reader) {
        updateState('error');
        options.onError?.({
          error_code: 'NO_STREAM',
          error_message: 'Response body is not readable',
          recoverable: false,
          partial_content: false,
          code: 'NO_STREAM',
          message: 'Response body is not readable',
        });
        return;
      }

      const decoder = new TextDecoder();
      let buffer = '';
      let currentEventType = '';

      while (true) {
        const { done, value } = await reader.read();
        
        if (done) {
          updateState('disconnected');
          break;
        }

        buffer += decoder.decode(value, { stream: true });
        // Normalize CRLF → LF (some HTTP proxies inject \r)
        const lines = buffer.replace(/\r\n/g, '\n').split('\n');
        buffer = lines.pop() || '';

        for (const line of lines) {
          // Handle event type line
          if (line.startsWith('event: ')) {
            currentEventType = line.slice(7).trim();
          }
          // Handle data line
          else if (line.startsWith('data: ')) {
            const rawPayload = line.slice(6).trim();

            // Explicit [DONE] sentinel — not JSON, signals stream end
            if (rawPayload === '[DONE]') {
              updateState('disconnected');
              break;
            }

            try {
              const data = JSON.parse(rawPayload);
              // Backend sends: event: token, data: {"content": "..."}
              // Convert to our internal format
              if (currentEventType) {
                handleEventWithType(currentEventType, data, options);
                currentEventType = ''; // Reset for next event
              } else if (data.type) {
                // Legacy format: data: {"type": "chunk", "data": {...}}
                handleEvent(data, options);
              }
            } catch {
              // Skip malformed JSON (but not [DONE], handled above)
            }
          }
          // Empty line resets current event
          else if (line === '') {
            currentEventType = '';
          }
        }
      }
    } catch (error) {
      if (signal.aborted) {
        updateState('disconnected');
        return;
      }
      
      updateState('error');
      options.onError?.({
        error_code: 'STREAM_ERROR',
        error_message: error instanceof Error ? error.message : 'Stream error occurred',
        recoverable: false,
        partial_content: false,
        code: 'STREAM_ERROR',
        message: error instanceof Error ? error.message : 'Stream error occurred',
      });
    }
  })();

  return {
    abort: () => controller.abort(),
    get state() {
      return state;
    },
  };
}

/**
 * Handle backend SSE events (25 event types)
 * Maps backend event types to our callback handlers
 */
function handleEventWithType(
  eventType: string, 
  data: Record<string, unknown>, 
  options: SSEClientOptions
): void {
  switch (eventType) {
    // ==========================================================================
    // STREAM LIFECYCLE
    // ==========================================================================
    
    case 'stream_start':
    case 'start':
      (options as { _conversationId?: string })._conversationId = data.conversation_id as string;
      (options as { _streamId?: string })._streamId = data.stream_id as string;
      options.onStreamStart?.({
        stream_id: (data.stream_id as string) || '',
        model: (data.model as string) || 'unknown',
        agent_id: (data.agent_id as string) || null,
        workspace_id: (data.workspace_id as string) || null,
        request_id: (data.request_id as string) || null,
        timestamp: (data.timestamp as string) || new Date().toISOString(),
        conversation_id: data.conversation_id as string,
      });
      break;
      
    case 'stream_end':
    case 'done': {
      const doneEvent = {
        stream_id: (options as { _streamId?: string })._streamId || (data.stream_id as string) || '',
        tokens_used: (data.tokens_used as number) || 0,
        duration_ms: (data.duration_ms as number) || 0,
        finish_reason: (data.finish_reason as 'stop' | 'length' | 'cancelled' | 'error') || 'stop',
        timestamp: (data.timestamp as string) || new Date().toISOString(),
        conversation_id: (options as { _conversationId?: string })._conversationId || (data.conversation_id as string) || '',
        message_id: (data.message_id as string) || '',
        full_content: data.full_content as string | undefined,
      };
      options.onStreamEnd?.(doneEvent);
      options.onDone?.(doneEvent);
      break;
    }
      
    case 'stream_error':
    case 'error':
      options.onError?.({
        stream_id: (options as { _streamId?: string })._streamId,
        error_code: (data.error_code as string) || (data.code as string) || 'STREAM_ERROR',
        error_message: (data.error_message as string) || (data.message as string) || 'An error occurred',
        recoverable: (data.recoverable as boolean) ?? false,
        partial_content: (data.partial_content as boolean) ?? false,
        code: (data.code as string) || 'STREAM_ERROR',
        message: (data.message as string) || 'An error occurred',
        details: data.details as Record<string, unknown>,
      });
      break;
      
    case 'heartbeat':
      options.onHeartbeat?.({ sequence: (data.sequence as number) || 0 });
      break;

    // ==========================================================================
    // CONTENT EVENTS
    // ==========================================================================
    
    case 'content_chunk':
    case 'token':
      options.onChunk?.({ content: data.content as string, is_final: data.is_final as boolean });
      break;
      
    case 'content_complete':
      options.onContentComplete?.(data.content as string);
      break;

    // ==========================================================================
    // REASONING EVENTS (4)
    // ==========================================================================
    
    case 'thinking':
      options.onThinking?.({ 
        status: (data.status as ThinkingEvent['status']) || (data.stage as ThinkingEvent['status']) || 'thinking',
        phase: (data.phase as ThinkingEvent['phase']) || (data.stage as ThinkingEvent['phase']),
        text: (data.text as string) || (data.thought as string) || (data.content as string),
        progress: data.progress as number,
      });
      break;
      
    case 'reasoning_start':
      options.onReasoningStart?.({
        reasoning_type: data.reasoning_type as ReasoningStartEvent['reasoning_type'],
        estimated_tokens: data.estimated_tokens as number,
      });
      break;
      
    case 'reasoning_chunk':
      options.onReasoningChunk?.({
        content: data.content as string,
        index: data.index as number,
      });
      break;
      
    case 'reasoning_complete':
      options.onReasoningComplete?.({
        full_text: data.full_text as string,
        chunk_count: data.chunk_count as number,
        token_count: data.token_count as number,
      });
      break;
      
    case 'routing':
      options.onThinking?.({ 
        status: 'thinking', 
        text: (data.step as string) || (data.text as string) || 'Routing...',
      });
      break;

    // ==========================================================================
    // EXECUTION EVENTS (4)
    // ==========================================================================
      
    case 'plan_update':
      options.onPlanUpdate?.({
        version: (data.plan_version as number) || (data.version as number) || 1,
        steps: (data.steps as PlanUpdateEvent['steps']) || [],
        current_step: (data.current_step_id as string) || (data.current_step as string | number),
        status: (data.status as PlanUpdateEvent['status']) || 'executing',
        plan_title: data.plan_title as string | undefined,
      });
      break;
      
    case 'tool_call_start':
    case 'tool_start':
      options.onToolCallStart?.({
        tool_id: (data.tool_id as string) || (data.invocation_id as string),
        tool_name: data.tool_name as string,
        args_preview: data.args_preview as string,
        context_message: data.context_message as string,
      });
      // Legacy support
      options.onToolStart?.({
        tool_id: data.tool_id as string,
        tool_name: data.tool_name as string,
        status: 'start',
        input: data.input as Record<string, unknown>,
      });
      break;
      
    case 'tool_result_chunk':
      options.onToolResultChunk?.({
        tool_id: data.tool_id as string,
        content: data.content as string,
        index: data.index as number,
      });
      break;
      
    case 'tool_call_end':
    case 'tool_end':
      options.onToolCallEnd?.({
        tool_id: (data.tool_id as string) || (data.invocation_id as string),
        tool_name: data.tool_name as string,
        success: data.success as boolean ?? !data.error,
        duration_ms: data.duration_ms as number,
        result_preview: data.result_preview as string,
        error: data.error as string,
      });
      // Legacy support
      options.onToolEnd?.({
        tool_id: data.tool_id as string,
        tool_name: data.tool_name as string,
        status: 'end',
        output: data.output,
        error: data.error as string,
        duration_ms: data.duration_ms as number,
      });
      break;
      
    case 'tool_call': {
      const toolData: ToolCallData = {
        tool_id: data.tool_id as string,
        tool_name: data.tool_name as string,
        status: data.status as 'start' | 'end',
        input: data.input as Record<string, unknown>,
        output: data.output,
        error: data.error as string,
        duration_ms: data.duration_ms as number,
      };
      options.onToolCall?.(toolData);
      if (toolData.status === 'start') {
        options.onToolStart?.(toolData);
      } else {
        options.onToolEnd?.(toolData);
      }
      break;
    }

    // ==========================================================================
    // SEARCH/RAG EVENTS (3)
    // ==========================================================================
    
    case 'search_start':
      options.onSearchStart?.({
        query: data.query as string,
        search_type: data.search_type as SearchStartEvent['search_type'],
        sources: data.sources as SearchStartEvent['sources'],
        estimated_results: data.estimated_results as number,
      });
      break;
      
    case 'search_result':
      options.onSearchResult?.({
        source_id: data.source_id as string,
        title: data.title as string,
        snippet: data.snippet as string,
        relevance_score: data.relevance_score as number,
        deep_link_uri: data.deep_link_uri as string,
        rank: data.rank as number,
        source_type: data.source_type as SearchResultEvent['source_type'],
        page: data.page as number,
        section: data.section as string,
      });
      break;
      
    case 'search_complete':
      options.onSearchComplete?.({
        total_found: data.total_found as number,
        total_returned: data.total_returned as number,
        duration_ms: data.duration_ms as number,
        sources_searched: data.sources_searched as number,
        query_tokens: data.query_tokens as number,
      });
      break;

    // ==========================================================================
    // SUMMARY EVENTS (3)
    // ==========================================================================
    
    case 'summary_start':
      options.onSummaryStart?.({
        document_ids: data.document_ids as string[],
        document_title: data.document_title as string,
        summary_type: data.summary_type as SummaryStartEvent['summary_type'],
        target_length: data.target_length as SummaryStartEvent['target_length'],
        estimated_tokens: data.estimated_tokens as number,
      });
      break;
      
    case 'summary_chunk':
      options.onSummaryChunk?.({
        content: data.content as string,
        index: data.index as number,
        section_name: data.section_name as string,
      });
      break;
      
    case 'summary_complete':
      options.onSummaryComplete?.({
        full_text: data.full_text as string,
        chunk_count: data.chunk_count as number,
        token_count: data.token_count as number,
        compression_ratio: data.compression_ratio as number,
        duration_ms: data.duration_ms as number,
      });
      break;

    // ==========================================================================
    // PROVENANCE & CITATION EVENTS (3)
    // ==========================================================================
    
    case 'provenance':
      options.onProvenance?.({
        sources: data.sources as ProvenanceEvent['sources'],
      });
      break;
      
    case 'citation_inline':
      options.onCitationInline?.({
        marker: data.marker as string,
        position: data.position as number,
        source: data.source as CitationInlineEvent['source'],
      });
      break;
      
    case 'citation_map':
      options.onCitationMap?.({
        citations: data.citations as CitationMapEvent['citations'],
      });
      break;
      
    case 'citation':
      options.onCitation?.({
        text: data.text as string,
        source_id: data.source_id as string,
        source_title: data.source_title as string,
        page: data.page as number,
      });
      break;
      
    case 'source_added':
      options.onSourceAdded?.({
        source_id: data.source_id as string,
        source_title: data.source_title as string,
        source_type: data.source_type as SourceAddedEvent['source_type'],
        url: data.url as string,
        snippet: data.snippet as string,
        relevance_score: data.relevance_score as number,
        page: data.page as number,
      });
      break;

    // ==========================================================================
    // ARTIFACT EVENTS (5)
    // ==========================================================================
    
    case 'artifact_start':
    case 'chat:artifact_start':
      options.onArtifactStart?.({
        artifact_id: data.artifact_id as string,
        type: data.type as string,
        title: data.title as string,
        format: data.format as string,
        description: data.description as string,
        estimated_tokens: data.estimated_tokens as number,
      });
      break;
      
    case 'artifact_chunk':
    case 'chat:artifact_token':
    case 'artifact_token':
      options.onArtifactChunk?.({
        artifact_id: data.artifact_id as string,
        content: data.content as string,
        index: data.index as number ?? 0,
        section_name: data.section_name as string,
      });
      // Legacy support
      options.onArtifactToken?.(data.artifact_id as string, data.content as string);
      break;
      
    case 'artifact_progress':
      options.onArtifactProgress?.({
        artifact_id: data.artifact_id as string,
        percent: data.percent as number,
        current_step: data.current_step as string,
        steps_completed: data.steps_completed as number,
        total_steps: data.total_steps as number,
      });
      break;
      
    case 'artifact_complete':
    case 'chat:artifact_done':
    case 'artifact_done':
      options.onArtifactComplete?.({
        artifact_id: data.artifact_id as string,
        type: data.type as string,
        title: data.title as string,
        format: data.format as string,
        download_url: data.download_url as string,
        preview_url: data.preview_url as string,
        thumbnail_url: data.thumbnail_url as string,
        file_size_bytes: data.file_size_bytes as number,
        page_count: data.page_count as number,
        duration_ms: data.duration_ms as number,
        sources: data.sources as ArtifactCompleteEvent['sources'],
      });
      // Legacy support
      options.onArtifactDone?.(data as unknown as ArtifactDoneEvent);
      break;
      
    case 'artifact_error':
      options.onArtifactError?.({
        artifact_id: data.artifact_id as string,
        code: data.code as ArtifactErrorEvent['code'],
        message: data.message as string,
        recoverable: data.recoverable as boolean,
      });
      break;
      
    case 'chat:artifact_section':
    case 'artifact_section':
      options.onArtifactSection?.(data as unknown as ArtifactSectionEvent);
      break;
      
    case 'artifact_created':
    case 'artifact':
      options.onArtifact?.({
        artifact_id: data.artifact_id as string,
        type: data.type as string,
        title: data.title as string,
        content: data.content as string,
        format: data.format as string,
      });
      break;

    // ==========================================================================
    // SYSTEM EVENTS (3)
    // ==========================================================================
    
    case 'context_used':
      options.onContextUsed?.({
        context_version_id: data.context_version_id as string,
        total_tokens: data.total_tokens as number,
        element_count: (data.element_count as number) ?? (data.elements_count as number),
        memory_included: data.memory_included as boolean,
        workspace_context_used: (data.workspace_context_used as boolean) ?? (data.workspace_context as boolean),
        conversation_turns: (data.conversation_turns as number) ?? (data.conversation_history_turns as number),
      });
      break;
      
    case 'rate_limit_warning':
      options.onRateLimitWarning?.({
        limit_type: data.limit_type as RateLimitWarningEvent['limit_type'],
        current_usage: data.current_usage as number,
        max_limit: data.max_limit as number,
        reset_at: data.reset_at as string,
        message: data.message as string,
      });
      break;
      
    case 'conversation_title':
      options.onConversationTitle?.({
        conversation_id: data.conversation_id as string,
        title: data.title as string,
      });
      break;

    // ==========================================================================
    // ATTACHMENT EVENTS (1)
    // ==========================================================================
    
    case 'attachment_pending':
      options.onAttachmentPending?.({
        file_id: data.file_id as string,
        filename: data.filename as string,
        status: data.status as AttachmentPendingEvent['status'],
        phase: data.phase as number,
        estimated_ready_seconds: data.estimated_ready_seconds as number,
        content_available: data.content_available as boolean,
        chunk_count: data.chunk_count as number,
        message: data.message as string,
      });
      break;

    // ==========================================================================
    // LEGACY EVENTS
    // ==========================================================================
      
    case 'agent_routing':
      options.onAgentRouting?.({
        status: 'routing',
        candidates: data.candidates as number,
        strategy: data.strategy as string,
      });
      break;
      
    case 'agent_selected':
      options.onAgentSelected?.({
        agent_id: data.agent_id as string,
        agent_name: data.agent_name as string,
        agent_type: (data.agent_type as string) || (data.industry as string) || 'general',
        confidence: (data.confidence as number) || 1.0,
        reason: data.reason as string,
      });
      break;
      
    case 'component':
      options.onComponent?.(data);
      break;
  }
}

/**
 * Handle individual SSE events (legacy format: {"type": "...", "data": {...}})
 * Routes to the new handleEventWithType for consistency
 */
function handleEvent(event: SSEEvent, options: SSEClientOptions): void {
  // Route to the unified handler
  handleEventWithType(event.type, event.data as Record<string, unknown>, options);
}

// =============================================================================
// CONVENIENCE FUNCTIONS
// =============================================================================

/**
 * Stream a chat message with simple text accumulation
 */
export async function streamChatMessage(
  url: string,
  message: string,
  conversationId?: string,
  onText: (text: string, isFinal: boolean) => void = () => {},
  signal?: AbortSignal
): Promise<StreamEndEvent | null> {
  return new Promise((resolve, reject) => {
    let fullText = '';
    
    const connection = streamChat({
      url,
      body: {
        message,
        conversation_id: conversationId,
      },
      onChunk: ({ content, is_final }) => {
        fullText += content;
        onText(fullText, is_final || false);
      },
      onError: (error) => {
        reject(new Error(error.message));
      },
      onDone: (done) => {
        resolve(done);
      },
      signal,
    });

    // Handle abort
    signal?.addEventListener('abort', () => {
      connection.abort();
      resolve(null);
    });
  });
}

/**
 * Stream agent execution
 */
export async function streamAgentExecution(
  url: string,
  prompt: string,
  options: {
    context?: Record<string, unknown>;
    attachments?: string[];
    onText?: (text: string) => void;
    onThinking?: (thinking: ThinkingEvent) => void;
    onTool?: (tool: ToolCallData) => void;
    onArtifact?: (artifact: ArtifactEventData) => void;
    signal?: AbortSignal;
  } = {}
): Promise<StreamEndEvent | null> {
  return new Promise((resolve, reject) => {
    let fullText = '';
    
    const connection = streamChat({
      url,
      body: {
        prompt,
        context: options.context,
        attachments: options.attachments,
      },
      onChunk: ({ content }) => {
        fullText += content;
        options.onText?.(fullText);
      },
      onThinking: options.onThinking,
      onToolStart: options.onTool,
      onToolEnd: options.onTool,
      onArtifact: options.onArtifact,
      onError: (error) => {
        reject(new Error(error.message));
      },
      onDone: (done) => {
        resolve(done);
      },
      signal: options.signal,
    });

    options.signal?.addEventListener('abort', () => {
      connection.abort();
      resolve(null);
    });
  });
}
