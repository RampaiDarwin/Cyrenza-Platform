/**
 * Cyrenza SSE Client — Content-Block Model
 *
 * Anthropic-aligned SSE client with 10 event types:
 * agent_routed, message_start, content_block_start, content_block_delta,
 * content_block_stop, message_delta, message_stop, ping, error, safety_warning
 *
 * Endpoint: POST /v1/chat/completions (SSE)
 */

import { getAccessToken } from '../api/interceptors';
import { isAuth0Mode } from '@/lib/auth-mode';
import type {
  StreamErrorEvent,
  ConnectionState,
  AgentRoutedEvent,
  RoutingAmbiguousEvent,
  MessageStartEvent,
  ContentBlockStartEvent,
  ContentBlockDeltaEvent,
  ContentBlockStopEvent,
  MessageDeltaEvent,
  PingEvent,
  SafetyWarningEvent,
  ToolResultEvent,
  ToolExecutingEvent,
  ToolProgressEvent,
  ExecutionPlanEvent,
  PhaseStartEvent,
  PhaseCompleteEvent,
  TokenBudgetWarningEvent,
  ProviderSwitchEvent,
  ApprovalRequestedEvent,
  ApprovalResumedEvent,
  ApprovalDecision,
  ChoiceEvent,
  ChoiceOption,
  ConsultationStartEvent,
  ConsultationDeltaEvent,
  ConsultationStopEvent,
  ConsultationStatus,
  ContentBlock,
  ContentDelta,
  StopReason,
} from './types';

// =============================================================================
// TYPES
// =============================================================================

export interface SSEClientOptions {
  url: string;
  body?: Record<string, unknown>;
  headers?: Record<string, string>;
  /**
   * HTTP method. Defaults to POST (the chat completions endpoint). Use GET
   * for the resume endpoint (`GET /v1/chat/completions/{stream_id}/resume`),
   * which expects only the `Last-Event-ID` header — no body.
   */
  method?: 'GET' | 'POST';
  /**
   * v4 late-April 2026 — last event_id seen before disconnect. When provided,
   * passed as `Last-Event-ID` header so the server replays buffered events
   * from the Redis accumulator (Phase A1 "SSE stream accumulation").
   */
  lastEventId?: string | null;

  // ── Content-block model callbacks (10 events) ──
  onAgentRouted?: (event: AgentRoutedEvent) => void;
  onRoutingAmbiguous?: (event: RoutingAmbiguousEvent) => void;
  onMessageStart?: (event: MessageStartEvent) => void;
  onBlockStart?: (event: ContentBlockStartEvent) => void;
  onBlockDelta?: (event: ContentBlockDeltaEvent) => void;
  onBlockStop?: (event: ContentBlockStopEvent) => void;
  onMessageDelta?: (event: MessageDeltaEvent) => void;
  onMessageStop?: () => void;
  onPing?: (event: PingEvent) => void;
  onError?: (error: StreamErrorEvent) => void;
  onSafetyWarning?: (event: SafetyWarningEvent) => void;
  onToolResult?: (event: ToolResultEvent) => void;
  onToolExecuting?: (event: ToolExecutingEvent) => void;
  onToolProgress?: (event: ToolProgressEvent) => void;

  // ── Orchestration events (complex multi-phase requests) ──
  onExecutionPlan?: (event: ExecutionPlanEvent) => void;
  onPhaseStart?: (event: PhaseStartEvent) => void;
  onPhaseComplete?: (event: PhaseCompleteEvent) => void;

  // ── Informational events ──
  onTokenBudgetWarning?: (event: TokenBudgetWarningEvent) => void;
  onProviderSwitch?: (event: ProviderSwitchEvent) => void;

  // ── Approval gate (v4 April 2026 — human-in-the-loop) ──
  onApprovalRequested?: (event: ApprovalRequestedEvent) => void;
  onApprovalResumed?: (event: ApprovalResumedEvent) => void;

  // ── Structured-decision affordance (2026-05-11) ──
  // Replaces prose-decision anti-pattern; FE renders a button picker.
  onChoice?: (event: ChoiceEvent) => void;
  // Gate 9 chat-path reviewer verdict (2026-05-11). Optional — the
  // event only fires when the reviewer completes within the BE's
  // wait window; if it doesn't, the badge appears on next reload
  // from MessageRow.metadata_['chat_review'].
  onChatReviewVerdict?: (event: {
    stream_id: string;
    message_id: string;
    review_status: 'passed' | 'failed' | 'not_reviewed';
    judge_model: string;
    issues: Array<{
      issue_class: string;
      severity: string;
      excerpt?: string;
      rationale?: string;
    }>;
  }) => void;

  // ── Nested consultation (v4 April 2026 — sub-specialist delegation) ──
  onConsultationStart?: (event: ConsultationStartEvent) => void;
  onConsultationDelta?: (event: ConsultationDeltaEvent) => void;
  onConsultationStop?: (event: ConsultationStopEvent) => void;

  // ── Gateway events (not part of content-block model but still emitted) ──
  onConversationTitle?: (event: { conversation_id: string; title: string }) => void;

  // ── Connection lifecycle ──
  onStateChange?: (state: ConnectionState) => void;
  onStall?: () => void;
  onLastEventId?: (id: string) => void;

  signal?: AbortSignal;
}

export interface SSEConnection {
  abort: () => void;
  state: ConnectionState;
  lastEventId: string | null;
}

// =============================================================================
// TOKEN FRESHNESS (SSE bypass for Axios interceptors)
// =============================================================================

async function ensureFreshToken(): Promise<string | null> {
  if (isAuth0Mode) return null;
  const token = getAccessToken();
  const isBrowser = typeof window !== 'undefined';
  if (!isBrowser) return token;

  const { getLocalAccessTokenExpiry, refreshLocalToken } = await import('@/lib/auth/localSession');
  const expiresAt = getLocalAccessTokenExpiry();
  if (expiresAt) {
    const bufferMs = 30_000;
    if (Date.now() + bufferMs >= expiresAt) {
      try {
        const data = await refreshLocalToken();
        return data.access_token;
      } catch {
        return token;
      }
    }
  }

  return token;
}

async function refreshTokenOnUnauthorized(): Promise<string | null> {
  if (isAuth0Mode) return null;
  try {
    const { refreshLocalToken } = await import('@/lib/auth/localSession');
    const data = await refreshLocalToken();
    return data.access_token;
  } catch {
    return null;
  }
}

// =============================================================================
// SSE CLIENT
// =============================================================================

export function streamChat(options: SSEClientOptions): SSEConnection {
  const controller = new AbortController();
  const signal = options.signal || controller.signal;

  let state: ConnectionState = 'connecting';
  let lastEventId: string | null = null;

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

  // X-Tenant-ID / X-Workspace-ID removed per backend v4 April 2026:
  // neither is read by any production handler. Tenant comes from JWT claims,
  // workspace comes from the request body (workspace_id).
  headers['X-Request-ID'] = crypto.randomUUID();

  // v4 late-April 2026 — SSE reconnect contract. If the caller supplied the
  // last event_id from a previous (interrupted) stream, pass it so the server
  // replays any events buffered after that point.
  if (options.lastEventId) {
    headers['Last-Event-ID'] = options.lastEventId;
  }

  (async () => {
    try {
      // Pre-flight: ensure token is fresh
      const freshToken = await ensureFreshToken();
      if (freshToken) {
        headers['Authorization'] = `Bearer ${freshToken}`;
      }

      const method = options.method ?? 'POST';
      // POST requests carry the chat-completion body; GET requests (resume
      // endpoint) carry only the Last-Event-ID header.
      const requestBody =
        method === 'POST' ? { ...options.body, stream: true } : null;
      const fetchInit = (): RequestInit =>
        requestBody !== null
          ? { method, headers, body: JSON.stringify(requestBody), signal }
          : { method, headers, signal };

      let response = await fetch(options.url, fetchInit());

      // Local dev tokens require an explicit refresh. Auth0 token refresh is
      // owned by the BFF and never exposed to this browser code.
      if (response.status === 401 && !isAuth0Mode) {
        const newToken = await refreshTokenOnUnauthorized();
        if (newToken) {
          headers['Authorization'] = `Bearer ${newToken}`;
          headers['X-Request-ID'] = crypto.randomUUID();
          response = await fetch(options.url, fetchInit());
        }
      }

      // Handle 429: rate limited
      if (response.status === 429) {
        const retryAfter = parseInt(response.headers.get('Retry-After') || '30', 10);
        const errorData = await response.json().catch(() => ({}));

        options.onError?.({
          error_code: 'RATE_LIMITED',
          error_message: (errorData.message as string) || `Rate limited. Retrying in ${retryAfter}s...`,
          recoverable: true,
          partial_content: false,
        });

        // Wait and retry once
        await new Promise(resolve => setTimeout(resolve, retryAfter * 1000));
        headers['X-Request-ID'] = crypto.randomUUID();
        response = await fetch(options.url, fetchInit());
      }

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        updateState('error');

        if (response.status === 401) {
          window.dispatchEvent(new CustomEvent('auth:logout', { detail: { reason: 'token_expired' } }));
        }

        // Gateway errors (502/503/504) — recoverable
        if (response.status === 502 || response.status === 503 || response.status === 504) {
          options.onError?.({
            error_code: 'GATEWAY_ERROR',
            error_message: `Server temporarily unavailable (${response.status}). Please try again.`,
            recoverable: true,
            partial_content: false,
          });
          return;
        }

        if (response.status === 429) {
          const retryAfter = response.headers.get('Retry-After') || '30';
          options.onError?.({
            error_code: 'RATE_LIMITED',
            error_message: (errorData.message as string) || `Rate limited. Please try again in ${retryAfter} seconds.`,
            recoverable: true,
            partial_content: false,
          });
          return;
        }

        if (response.status === 415) {
          const detail = (errorData.detail as string) || (errorData.message as string) || '';
          options.onError?.({
            error_code: 'UNSUPPORTED_MEDIA_TYPE',
            error_message: detail || 'One or more attached files have an unsupported format. Supported: PDF, DOCX, XLSX, CSV, TXT, MD, JSON.',
            recoverable: false,
            partial_content: false,
          });
          return;
        }

        if (response.status === 413) {
          const detail = (errorData.detail as string) || (errorData.message as string) || '';
          options.onError?.({
            error_code: 'FILE_TOO_LARGE',
            error_message: detail || 'One or more attached files exceed the 50 MB size limit. Please reduce the file size and try again.',
            recoverable: false,
            partial_content: false,
          });
          return;
        }

        // Generic error handling
        const errObj = typeof errorData.error === 'object' ? errorData.error : null;
        const flatDetail = typeof errorData.detail === 'string'
          ? errorData.detail
          : Array.isArray(errorData.detail)
            ? errorData.detail.map((d: { msg?: string }) => d.msg || JSON.stringify(d)).join('; ')
            : null;
        const errCode = errObj?.code
          || (errorData.code as string)
          || (response.status === 422 ? 'VALIDATION_ERROR' : 'STREAM_ERROR');
        const errMessage = errObj?.message
          || flatDetail
          || (typeof errorData.error === 'string' ? errorData.error : null)
          || (errorData.message as string)
          || `HTTP ${response.status}`;

        options.onError?.({
          error_code: errCode,
          error_message: errMessage,
          recoverable: false,
          partial_content: false,
          details: errObj?.details || (errorData.details as Record<string, unknown>),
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
        });
        return;
      }

      const decoder = new TextDecoder();
      let buffer = '';
      let currentEventType = '';
      let streamDone = false;
      const hasReceivedContent = false;
      const seenEventIds = new Set<string>();
      let dataLines: string[] = [];

      const dispatchEvent = () => {
        if (dataLines.length === 0) return;
        const rawPayload = dataLines.join('\n').trim();
        dataLines = [];

        if (!rawPayload) return;

        // [DONE] sentinel
        if (rawPayload === '[DONE]') {
          if (stallTimer) clearTimeout(stallTimer);
          streamDone = true;
          return;
        }

        let data: Record<string, unknown>;
        try {
          data = JSON.parse(rawPayload);
        } catch (parseError) {
          // If error event with gateway keywords, throw to trigger retry
          const isErrorEvent = currentEventType === 'error';
          const hasGatewayKeyword = /GATEWAY|PROXY|peer closed|incomplete chunked/i.test(rawPayload);
          if (isErrorEvent && hasGatewayKeyword) {
            const msgMatch = rawPayload.match(/"error_message"\s*:\s*"([^"]*)/);
            throw new Error(msgMatch?.[1] || 'gateway stream proxy error (truncated)');
          }
          if (process.env.NODE_ENV === 'development') {
            console.warn('[SSE] Dropped malformed JSON for event:', currentEventType, '| payload:', rawPayload.slice(0, 200), parseError);
          }
          return;
        }

        // Event deduplication — use event_id if present, fall back to stream_id+index hash
        const eventId = (data.event_id as string | undefined)
          || (data.stream_id && data.sequence_id !== undefined ? `${data.stream_id}:${data.sequence_id}` : undefined);
        if (eventId && seenEventIds.has(eventId)) return;
        if (eventId) seenEventIds.add(eventId);

        // Track last event ID for reconnection
        const sseId = data.sequence_id as number | undefined;
        if (sseId !== undefined) {
          lastEventId = String(sseId);
          options.onLastEventId?.(lastEventId);
        }

        // Dispatch to event handlers
        try {
          handleEvent(currentEventType, data, options);
          currentEventType = '';
        } catch (handlerError) {
          // Gateway errors: throw to trigger retry
          if (handlerError instanceof Error && /GATEWAY|PROXY/i.test(handlerError.message)) {
            throw handlerError;
          }
          console.error('[SSE] Event handler error for', currentEventType, ':', handlerError);
          currentEventType = '';
        }
      };

      // Stall detection: 10 min default (agents run 25 iterations / 50 tool calls)
      const stallTimeoutMs = 600000;
      let stallTimer: ReturnType<typeof setTimeout> | null = null;

      const resetStallTimer = () => {
        if (stallTimer) clearTimeout(stallTimer);
        stallTimer = setTimeout(() => {
          options.onStall?.();
          options.onError?.({
            error_code: 'STREAM_STALLED',
            error_message: `No events received for ${stallTimeoutMs / 1000}s — stream may be dead`,
            recoverable: true,
            partial_content: false,
          });
        }, stallTimeoutMs);
      };
      resetStallTimer();

      const MAX_BUFFER_SIZE = 1_048_576; // 1MB backpressure limit

      while (!streamDone) {
        // Backpressure: if buffer is too large, process current buffer before reading more
        if (buffer.length > MAX_BUFFER_SIZE) {
          console.warn(`[SSE] Buffer exceeds ${MAX_BUFFER_SIZE / 1024}KB, processing before reading more`);
          const lines = buffer.split('\n');
          buffer = lines.pop()!;
          for (const line of lines) {
            if (line.startsWith('event: ')) { dispatchEvent(); currentEventType = line.slice(7).trim(); }
            else if (line.startsWith('data: ')) { dataLines.push(line.slice(6)); }
            else if (line === '') { dispatchEvent(); }
          }
        }

        const { done, value } = await reader.read();

        if (done) {
          if (stallTimer) clearTimeout(stallTimer);
          dispatchEvent();
          updateState('disconnected');
          break;
        }

        resetStallTimer();
        const text = decoder.decode(value, { stream: true });
        buffer += text;

        const lines = buffer.split('\n');
        buffer = lines.pop()!; // Keep incomplete line

        for (const line of lines) {
          if (line.startsWith('event: ')) {
            // New event starting — dispatch any previous event first
            dispatchEvent();
            currentEventType = line.slice(7).trim();
          } else if (line.startsWith('data: ')) {
            dataLines.push(line.slice(6));
          } else if (line.startsWith('retry: ')) {
            // Backend-suggested reconnection delay (ignored for now)
          } else if (line.startsWith('id: ')) {
            lastEventId = line.slice(4).trim();
            options.onLastEventId?.(lastEventId);
          } else if (line.startsWith(':')) {
            // SSE comment — keepalive, reset stall timer
            resetStallTimer();
          } else if (line === '') {
            // Empty line = end of event frame
            dispatchEvent();
          }
        }
      }

      if (stallTimer) clearTimeout(stallTimer);

    } catch (error) {
      if (signal.aborted) {
        updateState('disconnected');
        return;
      }

      const errorMsg = error instanceof Error ? error.message : 'Stream error occurred';
      // Detect network failures across browsers:
      // Chrome: "Failed to fetch", Safari/WebKit: "Load failed", Firefox: "NetworkError"
      const isNetworkError = error instanceof TypeError
        || (error instanceof Error && /fetch|network|abort|Failed to fetch|Load failed|NetworkError/i.test(error.message));
      const isGatewayError = /GATEWAY|PROXY|peer closed|incomplete chunked/i.test(errorMsg);

      updateState('error');
      options.onError?.({
        error_code: isNetworkError ? 'STREAM_ERROR' : 'STREAM_ERROR',
        error_message: isNetworkError
          ? 'Unable to reach the server. Please check your connection and try again.'
          : errorMsg,
        recoverable: isNetworkError || isGatewayError,
        partial_content: false,
      });
    }
  })().catch((err) => {
    console.error('[SSE] Unhandled stream error:', err);
  });

  return {
    abort: () => controller.abort(),
    get state() { return state; },
    get lastEventId() { return lastEventId; },
  };
}

// =============================================================================
// EVENT HANDLER — Content-Block Model (9 events)
// =============================================================================

function handleEvent(
  eventType: string,
  data: Record<string, unknown>,
  options: SSEClientOptions,
): void {
  switch (eventType) {
    case 'agent_routed':
      options.onAgentRouted?.({
        stream_id: data.stream_id as string,
        timestamp: (data.timestamp as string) || new Date().toISOString(),
        sequence_id: (data.sequence_id as number) || 0,
        event_id: (data.event_id as string) || '',
        agent_id: data.agent_id as string,
        agent_name: data.agent_name as string,
        industry: data.industry as string,
        routing: data.routing as AgentRoutedEvent['routing'],
      });
      break;

    case 'routing_ambiguous':
      options.onRoutingAmbiguous?.({
        stream_id: data.stream_id as string,
        timestamp: (data.timestamp as string) || new Date().toISOString(),
        sequence_id: (data.sequence_id as number) || 0,
        event_id: (data.event_id as string) || '',
        candidates: (data.candidates as RoutingAmbiguousEvent['candidates']) || [],
        suggested_prompt: data.suggested_prompt as string | undefined,
        timeout_seconds: data.timeout_seconds as number | undefined,
      });
      break;

    case 'message_start':
      options.onMessageStart?.({
        stream_id: data.stream_id as string,
        timestamp: (data.timestamp as string) || new Date().toISOString(),
        sequence_id: (data.sequence_id as number) || 0,
        event_id: (data.event_id as string) || '',
        message: data.message as MessageStartEvent['message'],
      });
      break;

    case 'content_block_start':
      options.onBlockStart?.({
        stream_id: data.stream_id as string,
        timestamp: (data.timestamp as string) || new Date().toISOString(),
        sequence_id: (data.sequence_id as number) || 0,
        event_id: (data.event_id as string) || '',
        index: data.index as number,
        content_block: data.content_block as ContentBlock,
      });
      break;

    case 'content_block_delta':
      options.onBlockDelta?.({
        stream_id: data.stream_id as string,
        timestamp: (data.timestamp as string) || new Date().toISOString(),
        sequence_id: (data.sequence_id as number) || 0,
        event_id: (data.event_id as string) || '',
        index: data.index as number,
        delta: data.delta as ContentDelta,
      });
      break;

    case 'content_block_stop':
      options.onBlockStop?.({
        stream_id: data.stream_id as string,
        timestamp: (data.timestamp as string) || new Date().toISOString(),
        sequence_id: (data.sequence_id as number) || 0,
        event_id: (data.event_id as string) || '',
        index: data.index as number,
        metadata: (data.metadata as Record<string, unknown>) || {},
      });
      break;

    case 'message_delta':
      options.onMessageDelta?.({
        stream_id: data.stream_id as string,
        timestamp: (data.timestamp as string) || new Date().toISOString(),
        sequence_id: (data.sequence_id as number) || 0,
        event_id: (data.event_id as string) || '',
        delta: data.delta as { stop_reason: StopReason },
        usage: (data.usage as { input_tokens?: number; output_tokens?: number }) || {},
        // Pass through the documented top-level MessageDeltaEvent fields the
        // handler consumes. These were previously dropped here: the actual
        // post-fallback model/provider (stale-label fix), the plan-mode
        // checkpoint signal, and the M3.4 memory-spine manifest.
        ...(data.model_used !== undefined ? { model_used: data.model_used as string } : {}),
        ...(data.provider_used !== undefined ? { provider_used: data.provider_used as string } : {}),
        ...(data.awaiting_checkpoint_confirmation !== undefined
          ? { awaiting_checkpoint_confirmation: data.awaiting_checkpoint_confirmation as boolean }
          : {}),
        ...(data.context_manifest !== undefined
          ? { context_manifest: data.context_manifest as MessageDeltaEvent['context_manifest'] }
          : {}),
      });
      break;

    case 'message_stop':
      options.onMessageStop?.();
      break;

    case 'ping':
      options.onPing?.({
        stream_id: data.stream_id as string,
        timestamp: (data.timestamp as string) || new Date().toISOString(),
        sequence_id: (data.sequence_id as number) || 0,
        event_id: (data.event_id as string) || '',
        sequence: (data.sequence as number) || 0,
        tool_progress: data.tool_progress as PingEvent['tool_progress'],
      });
      break;

    case 'stream_error':  // v4 event name
    case 'error': {
      const errCode = (data.error_code as string) || 'STREAM_ERROR';
      const errMsg = (data.error_message as string) || 'An error occurred';

      // Gateway proxy errors: throw to trigger reconnection
      const isGatewayError = /GATEWAY|PROXY/i.test(errCode)
        || /peer closed|proxy|gateway|incomplete chunked/i.test(errMsg);
      if (isGatewayError) {
        throw new Error(errMsg);
      }

      // Recoverable errors with retry_after_ms: auto-retry
      const isRecoverable = (data.recoverable as boolean) ?? false;
      const retryAfterMs = data.retry_after_ms as number | undefined;
      if (isRecoverable && retryAfterMs && retryAfterMs > 0) {
        throw new Error(errMsg);
      }

      options.onError?.({
        stream_id: data.stream_id as string,
        error_code: errCode,
        error_message: errMsg,
        recoverable: isRecoverable,
        partial_content: (data.partial_content as boolean) ?? false,
        retry_after_ms: retryAfterMs,
        details: data.details as Record<string, unknown>,
      });
      break;
    }

    case 'safety_warning':
      options.onSafetyWarning?.({
        stream_id: data.stream_id as string,
        phase: data.phase as SafetyWarningEvent['phase'],
        warnings: data.warnings as SafetyWarningEvent['warnings'],
      });
      break;

    case 'tool_result':
      options.onToolResult?.({
        stream_id: data.stream_id as string,
        timestamp: (data.timestamp as string) || new Date().toISOString(),
        sequence_id: (data.sequence_id as number) || 0,
        event_id: (data.event_id as string) || '',
        tool_use_id: data.tool_use_id as string,
        tool_name: data.tool_name as string,
        is_error: (data.is_error as boolean) ?? false,
        input: data.input as Record<string, unknown> | undefined,
        output: data.output as string | undefined,
        execution_time_ms: data.execution_time_ms as number | undefined,
        full_size_bytes: data.full_size_bytes as number | undefined,
        display_label: data.display_label as string | undefined,
      });
      break;

    case 'tool_executing':
      options.onToolExecuting?.({
        stream_id: data.stream_id as string,
        timestamp: (data.timestamp as string) || new Date().toISOString(),
        sequence_id: (data.sequence_id as number) || 0,
        event_id: (data.event_id as string) || '',
        tool_use_id: data.tool_use_id as string,
        tool_name: data.tool_name as string,
        input: data.input as Record<string, unknown> | undefined,
        display_label: data.display_label as string | undefined,
        started_at: data.started_at as string | undefined,
      });
      break;

    case 'tool_progress':
      options.onToolProgress?.({
        stream_id: data.stream_id as string,
        timestamp: (data.timestamp as string) || new Date().toISOString(),
        sequence_id: (data.sequence_id as number) || 0,
        event_id: (data.event_id as string) || '',
        tool_use_id: data.tool_use_id as string,
        tool_name: data.tool_name as string,
        phase: (data.phase as string) || '',
        percent: data.percent as number | undefined,
        message: data.message as string | undefined,
      });
      break;

    // Orchestration events
    case 'execution_plan':
      options.onExecutionPlan?.({
        stream_id: data.stream_id as string,
        timestamp: (data.timestamp as string) || new Date().toISOString(),
        sequence_id: (data.sequence_id as number) || 0,
        event_id: (data.event_id as string) || '',
        plan: data.plan as ExecutionPlanEvent['plan'],
      });
      break;

    case 'phase_start':
      options.onPhaseStart?.({
        stream_id: data.stream_id as string,
        timestamp: (data.timestamp as string) || new Date().toISOString(),
        sequence_id: (data.sequence_id as number) || 0,
        event_id: (data.event_id as string) || '',
        phase_id: data.phase_id as string,
        phase_type: data.phase_type as PhaseStartEvent['phase_type'],
        description: data.description as string,
      });
      break;

    case 'phase_complete':
      options.onPhaseComplete?.({
        stream_id: data.stream_id as string,
        timestamp: (data.timestamp as string) || new Date().toISOString(),
        sequence_id: (data.sequence_id as number) || 0,
        event_id: (data.event_id as string) || '',
        phase_id: data.phase_id as string,
        phase_type: data.phase_type as PhaseCompleteEvent['phase_type'],
        success: (data.success as boolean) ?? true,
        duration_ms: (data.duration_ms as number) || 0,
        summary: data.summary as string | undefined,
      });
      break;

    // Informational events
    case 'token_budget_warning':
      options.onTokenBudgetWarning?.({
        type: 'token_budget_warning',
        used_tokens: data.used_tokens as number,
        budget: data.budget as number,
        usage_pct: data.usage_pct as number,
      });
      break;

    case 'provider_switch':
      options.onProviderSwitch?.({
        type: 'provider_switch',
        from_provider: data.from_provider as string,
        to_provider: data.to_provider as string,
        to_model: data.to_model as string,
        reason: data.reason as string,
      });
      break;

    // Approval gate events (v4 April 2026 — human-in-the-loop)
    case 'approval_requested':
      options.onApprovalRequested?.({
        ...(data as unknown as ApprovalRequestedEvent),
        execution_id: data.execution_id as string,
        phase_id: data.phase_id as string,
        summary: (data.summary as string) ?? '',
        next_phase: (data.next_phase as string) ?? '',
        options: (data.options as ApprovalDecision[]) ?? ['approve', 'reject', 'feedback'],
      });
      break;

    case 'approval_resumed':
      options.onApprovalResumed?.({
        ...(data as unknown as ApprovalResumedEvent),
        execution_id: data.execution_id as string,
        decision: data.decision as ApprovalDecision,
      });
      break;

    // Structured-decision affordance (2026-05-11). FE renders the
    // ChoicePicker; user clicks; choice id flows back into the next
    // user turn as structured metadata.
    case 'choice':
      options.onChoice?.({
        ...(data as unknown as ChoiceEvent),
        choice_id: data.choice_id as string,
        prompt_text: (data.prompt_text as string) ?? '',
        options: (data.options as ChoiceOption[]) ?? [],
        default_option_id: (data.default_option_id as string | null) ?? null,
        allow_freeform: Boolean(data.allow_freeform),
        timeout_seconds: (data.timeout_seconds as number | null) ?? null,
      });
      break;

    // Gate 9 chat-path reviewer verdict (2026-05-11). Fired between
    // message_delta and message_stop when the post-stream reviewer
    // landed within the BE's wait window. Carries the verdict so the
    // FE can attach a badge to the just-streamed message.
    case 'chat_review_verdict':
      options.onChatReviewVerdict?.({
        stream_id: data.stream_id as string,
        message_id: data.message_id as string,
        review_status: data.review_status as
          | 'passed' | 'failed' | 'not_reviewed',
        judge_model: (data.judge_model as string) || '',
        issues: (data.issues as Array<{
          issue_class: string;
          severity: string;
          excerpt?: string;
          rationale?: string;
        }>) ?? [],
      });
      break;

    // Nested consultation (sub-specialist delegation)
    case 'consultation_start':
      options.onConsultationStart?.({
        stream_id: data.stream_id as string,
        timestamp: (data.timestamp as string) || new Date().toISOString(),
        sequence_id: (data.sequence_id as number) || 0,
        event_id: (data.event_id as string) || '',
        consultation_id: data.consultation_id as string,
        parent_tool_use_id: data.parent_tool_use_id as string | undefined,
        specialist_agent_id: data.specialist_agent_id as string,
        specialist_agent_name: data.specialist_agent_name as string,
        sub_question: (data.sub_question as string) || '',
      });
      break;

    case 'consultation_delta':
      options.onConsultationDelta?.({
        stream_id: data.stream_id as string,
        timestamp: (data.timestamp as string) || new Date().toISOString(),
        sequence_id: (data.sequence_id as number) || 0,
        event_id: (data.event_id as string) || '',
        consultation_id: data.consultation_id as string,
        delta: (data.delta as string) || '',
      });
      break;

    case 'consultation_stop':
      options.onConsultationStop?.({
        stream_id: data.stream_id as string,
        timestamp: (data.timestamp as string) || new Date().toISOString(),
        sequence_id: (data.sequence_id as number) || 0,
        event_id: (data.event_id as string) || '',
        consultation_id: data.consultation_id as string,
        status: (data.status as ConsultationStatus) || 'completed',
        answer_summary: data.answer_summary as string | undefined,
        confidence: data.confidence as number | undefined,
        caveats: data.caveats as string[] | undefined,
        duration_ms: data.duration_ms as number | undefined,
        error_message: data.error_message as string | undefined,
      });
      break;

    // Gateway event — not part of content-block model but backend still emits it
    case 'conversation_title':
      options.onConversationTitle?.({
        conversation_id: data.conversation_id as string,
        title: data.title as string,
      });
      break;

    default:
      // Unknown events silently ignored — forward compat
      break;
  }
}

// =============================================================================
// CONVENIENCE FUNCTIONS
// =============================================================================

/**
 * Stream a chat message with simple text accumulation.
 * Returns when message_stop fires.
 */
export async function streamChatMessage(
  url: string,
  message: string,
  conversationId?: string,
  onText: (text: string, isFinal: boolean) => void = () => {},
  signal?: AbortSignal
): Promise<{ message_id?: string; stop_reason?: string } | null> {
  return new Promise((resolve, reject) => {
    let fullText = '';
    let messageId: string | undefined;
    let stopReason: string | undefined;

    const connection = streamChat({
      url,
      body: { message, conversation_id: conversationId },
      onMessageStart: (event) => {
        messageId = event.message?.id;
      },
      onBlockDelta: (event) => {
        if (event.delta.type === 'text_delta') {
          fullText += event.delta.text;
          onText(fullText, false);
        }
      },
      onMessageDelta: (event) => {
        stopReason = event.delta.stop_reason;
      },
      onMessageStop: () => {
        onText(fullText, true);
        resolve({ message_id: messageId, stop_reason: stopReason });
      },
      onError: (error) => {
        reject(new Error(error.error_message));
      },
      signal,
    });

    signal?.addEventListener('abort', () => {
      connection.abort();
      resolve(null);
    });
  });
}

/**
 * Stream agent execution with simple text accumulation.
 */
export async function streamAgentExecution(
  url: string,
  prompt: string,
  options: {
    context?: Record<string, unknown>;
    attachments?: string[];
    onText?: (text: string) => void;
    signal?: AbortSignal;
  } = {}
): Promise<{ message_id?: string; stop_reason?: string } | null> {
  return new Promise((resolve, reject) => {
    let fullText = '';
    let messageId: string | undefined;
    let stopReason: string | undefined;

    const connection = streamChat({
      url,
      body: {
        prompt,
        context: options.context,
        attachments: options.attachments,
      },
      onMessageStart: (event) => {
        messageId = event.message?.id;
      },
      onBlockDelta: (event) => {
        if (event.delta.type === 'text_delta') {
          fullText += event.delta.text;
          options.onText?.(fullText);
        }
      },
      onMessageDelta: (event) => {
        stopReason = event.delta.stop_reason;
      },
      onMessageStop: () => {
        resolve({ message_id: messageId, stop_reason: stopReason });
      },
      onError: (error) => {
        reject(new Error(error.error_message));
      },
      signal: options.signal,
    });

    options.signal?.addEventListener('abort', () => {
      connection.abort();
      resolve(null);
    });
  });
}
