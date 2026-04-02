/**
 * Cyrenza SSE Client — Content-Block Model
 *
 * Anthropic-aligned SSE client with 9 event types:
 * message_start, content_block_start, content_block_delta,
 * content_block_stop, message_delta, message_stop, ping, error, safety_warning
 *
 * Endpoint: POST /v1/chat/completions (SSE)
 */

import { getAccessToken, getTenantId, getWorkspaceId } from '../api/interceptors';
import type {
  StreamErrorEvent,
  ConnectionState,
  MessageStartEvent,
  ContentBlockStartEvent,
  ContentBlockDeltaEvent,
  ContentBlockStopEvent,
  MessageDeltaEvent,
  PingEvent,
  SafetyWarningEvent,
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

  // ── Content-block model callbacks (9 events) ──
  onMessageStart?: (event: MessageStartEvent) => void;
  onBlockStart?: (event: ContentBlockStartEvent) => void;
  onBlockDelta?: (event: ContentBlockDeltaEvent) => void;
  onBlockStop?: (event: ContentBlockStopEvent) => void;
  onMessageDelta?: (event: MessageDeltaEvent) => void;
  onMessageStop?: () => void;
  onPing?: (event: PingEvent) => void;
  onError?: (error: StreamErrorEvent) => void;
  onSafetyWarning?: (event: SafetyWarningEvent) => void;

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
  const token = getAccessToken();
  const isBrowser = typeof window !== 'undefined';
  if (!isBrowser) return token;

  const expiryStr = localStorage.getItem('cyrenza_token_expiry');
  if (expiryStr) {
    const expiresAt = parseInt(expiryStr, 10);
    const bufferMs = 30_000;
    if (Date.now() + bufferMs >= expiresAt) {
      try {
        const { refreshCyrenzaToken } = await import('@/lib/auth/tokenExchange');
        const data = await refreshCyrenzaToken();
        return data.access_token;
      } catch {
        return token;
      }
    }
  }

  return token;
}

async function refreshTokenOnUnauthorized(): Promise<string | null> {
  try {
    const { refreshCyrenzaToken } = await import('@/lib/auth/tokenExchange');
    const data = await refreshCyrenzaToken();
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

  const tenantId = getTenantId();
  if (tenantId) {
    headers['X-Tenant-ID'] = tenantId;
  }

  const workspaceId = getWorkspaceId();
  if (workspaceId) {
    headers['X-Workspace-ID'] = workspaceId;
    headers['X-Cy-Workspace'] = workspaceId;
  }

  headers['X-Request-ID'] = crypto.randomUUID();

  (async () => {
    try {
      // Pre-flight: ensure token is fresh
      const freshToken = await ensureFreshToken();
      if (freshToken) {
        headers['Authorization'] = `Bearer ${freshToken}`;
      }

      const requestBody = { ...options.body, stream: true };

      let response = await fetch(options.url, {
        method: 'POST',
        headers,
        body: JSON.stringify(requestBody),
        signal,
      });

      // Handle 401: refresh token and retry once
      if (response.status === 401) {
        const newToken = await refreshTokenOnUnauthorized();
        if (newToken) {
          headers['Authorization'] = `Bearer ${newToken}`;
          headers['X-Request-ID'] = crypto.randomUUID();
          response = await fetch(options.url, {
            method: 'POST',
            headers,
            body: JSON.stringify(requestBody),
            signal,
          });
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
        response = await fetch(options.url, {
          method: 'POST',
          headers,
          body: JSON.stringify(requestBody),
          signal,
        });
      }

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        updateState('error');

        if (response.status === 401) {
          window.dispatchEvent(new CustomEvent('auth:logout', { detail: { reason: 'token_expired' } }));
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
      let hasReceivedContent = false;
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

        // Event deduplication
        const eventId = data.event_id as string | undefined;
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
      let stallTimeoutMs = 600000;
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

      while (!streamDone) {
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
