/**
 * Cyrenza SSE Client
 * 
 * Server-Sent Events client for streaming chat and agent responses.
 * Handles all backend stream event types.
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
  StreamErrorEvent,
  StreamEndEvent,
  StreamStartEvent,
  PlanUpdateEvent,
  ConnectionState,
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
  onHeartbeat?: () => void;
  // Content callbacks
  onChunk?: (chunk: ChunkEvent) => void;
  onContentComplete?: (content: string) => void;
  // Reasoning callbacks
  onThinking?: (thinking: ThinkingEvent) => void;
  onPlanUpdate?: (plan: PlanUpdateEvent) => void;
  // Tool callbacks
  onToolStart?: (tool: ToolCallData) => void;
  onToolEnd?: (tool: ToolCallData) => void;
  // Legacy: complete artifact in single event
  onArtifact?: (artifact: ArtifactEventData) => void;
  // Streaming artifact callbacks
  onArtifactStart?: (artifact: ArtifactStartEvent) => void;
  onArtifactToken?: (artifactId: string, token: string) => void;
  onArtifactSection?: (section: ArtifactSectionEvent) => void;
  onArtifactDone?: (artifact: ArtifactDoneEvent) => void;
  // Agent routing callbacks
  onAgentRouting?: (routing: AgentRoutingEvent) => void;
  onAgentSelected?: (agent: AgentSelectedEvent) => void;
  // Citation callback
  onCitation?: (citation: CitationEvent) => void;
  // Component callback (rich UI)
  onComponent?: (component: Record<string, unknown>) => void;
  // Error callback
  onError?: (error: StreamErrorEvent) => void;
  // Legacy done callback (maps to onStreamEnd)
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
        const lines = buffer.split('\n');
        buffer = lines.pop() || '';

        for (const line of lines) {
          // Handle event type line
          if (line.startsWith('event: ')) {
            currentEventType = line.slice(7).trim();
          }
          // Handle data line
          else if (line.startsWith('data: ')) {
            try {
              const data = JSON.parse(line.slice(6));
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
              // Skip malformed JSON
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
 * Handle backend SSE events (event: type, data: {...})
 * Maps backend event types to our callback handlers
 * 
 * Complete event mapping:
 * - Stream Lifecycle: stream_start, start, stream_end, done, stream_error, error, heartbeat
 * - Content: content_chunk, token, content_complete
 * - Reasoning: thinking, plan_update, agent_routing, agent_selected
 * - Tools: tool_call_start, tool_start, tool_call_end, tool_end
 * - Artifacts: artifact_created, artifact, chat:artifact_start, artifact_start, etc.
 * - Components: component
 * - Citations: citation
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
    
    // Stream started
    case 'stream_start':
    case 'start':
      // Store conversation_id for later use
      (options as { _conversationId?: string })._conversationId = data.conversation_id as string;
      (options as { _streamId?: string })._streamId = data.stream_id as string;
      options.onStreamStart?.({
        stream_id: data.stream_id as string,
        conversation_id: data.conversation_id as string,
        agent_id: data.agent_id as string,
      });
      break;
      
    // Stream ended
    case 'stream_end':
    case 'done':
      const doneEvent = {
        message_id: (data.message_id as string) || '',
        conversation_id: (options as { _conversationId?: string })._conversationId || (data.conversation_id as string) || '',
        tokens_used: data.tokens_used as number | undefined,
        full_content: data.full_content as string | undefined,
      };
      options.onStreamEnd?.(doneEvent);
      options.onDone?.(doneEvent); // Legacy support
      break;
      
    // Stream error
    case 'stream_error':
    case 'error':
      options.onError?.({
        code: (data.code as string) || 'STREAM_ERROR',
        message: (data.message as string) || 'An error occurred',
        recoverable: data.recoverable as boolean,
        details: data.details as Record<string, unknown>,
      });
      break;
      
    // Heartbeat (keep-alive)
    case 'heartbeat':
      options.onHeartbeat?.();
      break;

    // ==========================================================================
    // CONTENT EVENTS
    // ==========================================================================
    
    // Content chunk/token
    case 'content_chunk':
    case 'token':
      options.onChunk?.({ content: data.content as string, is_final: data.is_final as boolean });
      break;
      
    // Content complete
    case 'content_complete':
      options.onContentComplete?.(data.content as string);
      break;

    // ==========================================================================
    // AGENT REASONING EVENTS
    // ==========================================================================
    
    // Thinking (with optional stage)
    case 'thinking':
      options.onThinking?.({ 
        status: (data.status as ThinkingEvent['status']) || 'thinking',
        stage: data.stage as ThinkingEvent['stage'],
        text: (data.text as string) || (data.content as string),
      });
      break;
      
    // Routing step (display as thinking)
    case 'routing':
      options.onThinking?.({ 
        status: 'thinking', 
        text: (data.step as string) || (data.text as string) || 'Routing...',
      });
      break;
      
    // Plan update (agent's todo list)
    case 'plan_update':
      options.onPlanUpdate?.({
        version: (data.version as number) || 1,
        steps: (data.steps as PlanUpdateEvent['steps']) || [],
        current_step: data.current_step as string | number,
        status: (data.status as PlanUpdateEvent['status']) || 'executing',
      });
      break;
      
    // Agent routing in progress
    case 'agent_routing':
      options.onAgentRouting?.({
        status: 'routing',
        candidates: data.candidates as number,
        strategy: data.strategy as string,
      });
      break;
      
    // Agent selected
    case 'agent_selected':
      options.onAgentSelected?.({
        agent_id: data.agent_id as string,
        agent_name: data.agent_name as string,
        agent_type: (data.agent_type as string) || (data.industry as string) || 'general',
        confidence: (data.confidence as number) || 1.0,
        reason: data.reason as string,
      });
      break;

    // ==========================================================================
    // TOOL EXECUTION EVENTS
    // ==========================================================================
    
    // Tool call started
    case 'tool_call_start':
    case 'tool_start':
      options.onToolStart?.({
        tool_id: data.tool_id as string,
        tool_name: data.tool_name as string,
        status: 'start',
        input: data.input as Record<string, unknown>,
      });
      break;
      
    // Tool call ended
    case 'tool_call_end':
    case 'tool_end':
      options.onToolEnd?.({
        tool_id: data.tool_id as string,
        tool_name: data.tool_name as string,
        status: 'end',
        output: data.output,
        error: data.error as string,
        duration_ms: data.duration_ms as number,
      });
      break;

    // ==========================================================================
    // ARTIFACT EVENTS
    // ==========================================================================
    
    // Legacy: complete artifact in single event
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
      
    // Streaming artifact start
    case 'chat:artifact_start':
    case 'artifact_start':
      options.onArtifactStart?.({
        artifact_id: data.artifact_id as string,
        type: data.type as string,
        title: data.title as string,
        format: data.format as string,
        estimated_tokens: data.estimated_tokens as number,
      });
      break;
      
    // Streaming artifact token
    case 'chat:artifact_token':
    case 'artifact_token':
      options.onArtifactToken?.(data.artifact_id as string, data.content as string);
      break;
      
    // Streaming artifact section
    case 'chat:artifact_section':
    case 'artifact_section':
      options.onArtifactSection?.(data as unknown as ArtifactSectionEvent);
      break;
      
    // Streaming artifact done
    case 'chat:artifact_done':
    case 'artifact_done':
      options.onArtifactDone?.(data as unknown as ArtifactDoneEvent);
      break;

    // ==========================================================================
    // COMPONENT EVENTS
    // ==========================================================================
    
    // Rich UI component
    case 'component':
      options.onComponent?.(data);
      break;

    // ==========================================================================
    // CITATION EVENTS
    // ==========================================================================
    
    case 'citation':
      options.onCitation?.({
        text: data.text as string,
        source_id: data.source_id as string,
        source_title: data.source_title as string,
        page: data.page as number,
      });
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
