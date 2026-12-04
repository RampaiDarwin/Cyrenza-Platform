/**
 * Public Cyrenza Assistant SSE client.
 *
 * This module intentionally knows nothing about agents, models, reasoning,
 * tools, reviewers or provider execution. Those belong to the backend's
 * private pipeline. The workspace receives only customer-facing product
 * events, and the same protocol is used for live delivery and replay.
 */

import type {
  AssistantPresentation,
  ConnectionState,
  EnrichedCitation,
  StopReason,
  StreamErrorEvent,
} from './types';

export interface AssistantMessageStartEvent {
  stream_id: string;
  message: {
    id: string;
    role: 'assistant';
    conversation_id: string;
  };
}

export interface AssistantTextDeltaEvent {
  stream_id: string;
  text: string;
}

export interface AssistantCitationEvent {
  stream_id: string;
  citation: EnrichedCitation;
}

export interface AssistantDocumentResult {
  artifact_id: string;
  title: string;
  format: string;
  filename?: string;
  download_url?: string;
  size_bytes?: number;
  artifact_type?: string;
  actions?: Array<'save_to_vault' | 'connect_to_deal'>;
}

export interface AssistantResultEvent {
  stream_id: string;
  result_id: string;
  kind: 'presentation' | 'document';
  presentation?: AssistantPresentation;
  document?: AssistantDocumentResult;
}

export interface AssistantUserActionEvent {
  stream_id: string;
  choice_id: string;
  prompt_text: string;
  options: Array<{ id: string; label: string; description?: string }>;
  default_option_id?: string | null;
  allow_freeform?: boolean;
  timeout_seconds?: number | null;
  action_kind?: 'answer' | 'choice' | 'confirmation' | 'upload' | 'approval';
  reason?: 'missing_evidence' | 'material_choice' | 'accepted_risk' | 'reserved_authority' | 'clarification';
  required_document_kinds?: string[];
  accepted_extensions?: string[];
  multiple?: boolean;
  target?: Record<string, unknown>;
}

export interface AssistantWarningEvent {
  stream_id: string;
  code: string;
  message: string;
}

export interface AssistantMessageStopEvent {
  stream_id: string;
  stop_reason: StopReason;
  metadata?: { duration_ms?: number; work_notes?: string[] };
}

export interface AssistantConversationTitleEvent {
  stream_id?: string;
  conversation_id: string;
  title: string;
}

export interface SSEClientOptions {
  url: string;
  body?: Record<string, unknown>;
  headers?: Record<string, string>;
  method?: 'GET' | 'POST';
  lastEventId?: string | null;
  onMessageStart?: (event: AssistantMessageStartEvent) => void;
  onTextDelta?: (event: AssistantTextDeltaEvent) => void;
  onCitation?: (event: AssistantCitationEvent) => void;
  onResult?: (event: AssistantResultEvent) => void;
  onUserAction?: (event: AssistantUserActionEvent) => void;
  onConversationTitle?: (event: AssistantConversationTitleEvent) => void;
  onWarning?: (event: AssistantWarningEvent) => void;
  onMessageStop?: (event: AssistantMessageStopEvent) => void;
  onPing?: (event: { stream_id: string }) => void;
  onError?: (error: StreamErrorEvent) => void;
  onStateChange?: (state: ConnectionState) => void;
  onStall?: () => void;
  onLastEventId?: (id: string) => void;
  onStreamId?: (id: string) => void;
  signal?: AbortSignal;
}

export interface SSEConnection {
  abort: () => void;
  readonly state: ConnectionState;
  readonly lastEventId: string | null;
}

export interface TabularStreamOptions {
  url: string;
  tabularId: string;
  onChange: () => void;
  onError: (error: StreamErrorEvent) => void;
  signal?: AbortSignal;
}

type PublicEventData = Record<string, unknown>;

function errorPayload(
  error_code: string,
  error_message: string,
  recoverable = false,
  extras: Partial<StreamErrorEvent> = {},
): StreamErrorEvent {
  return {
    error_code,
    error_message,
    recoverable,
    partial_content: false,
    ...extras,
  };
}

function dispatchPublicEvent(
  eventType: string,
  data: PublicEventData,
  options: SSEClientOptions,
): void {
  const stream_id = String(data.stream_id || '');
  switch (eventType) {
    case 'message_start': {
      const message = (data.message || {}) as Record<string, unknown>;
      options.onMessageStart?.({
        stream_id,
        message: {
          id: String(message.id || ''),
          role: 'assistant',
          conversation_id: String(message.conversation_id || ''),
        },
      });
      break;
    }
    case 'text_delta':
      options.onTextDelta?.({ stream_id, text: String(data.text || '') });
      break;
    case 'citation':
      if (data.citation && typeof data.citation === 'object') {
        options.onCitation?.({
          stream_id,
          citation: data.citation as unknown as EnrichedCitation,
        });
      }
      break;
    case 'result':
      options.onResult?.({
        stream_id,
        result_id: String(data.result_id || ''),
        kind: data.kind as AssistantResultEvent['kind'],
        ...(data.presentation && typeof data.presentation === 'object'
          ? { presentation: data.presentation as AssistantPresentation }
          : {}),
        ...(data.document && typeof data.document === 'object'
          ? { document: data.document as AssistantDocumentResult }
          : {}),
      });
      break;
    case 'user_action':
      options.onUserAction?.({
        stream_id,
        choice_id: String(data.choice_id || ''),
        prompt_text: String(data.prompt_text || ''),
        options: Array.isArray(data.options)
          ? data.options as AssistantUserActionEvent['options']
          : [],
        ...(data.default_option_id !== undefined
          ? { default_option_id: data.default_option_id as string | null }
          : {}),
        ...(data.allow_freeform !== undefined
          ? { allow_freeform: Boolean(data.allow_freeform) }
          : {}),
        ...(data.timeout_seconds !== undefined
          ? { timeout_seconds: data.timeout_seconds as number | null }
          : {}),
        ...(data.action_kind ? { action_kind: data.action_kind as AssistantUserActionEvent['action_kind'] } : {}),
        ...(data.reason ? { reason: data.reason as AssistantUserActionEvent['reason'] } : {}),
        ...(Array.isArray(data.required_document_kinds)
          ? { required_document_kinds: data.required_document_kinds as string[] }
          : {}),
        ...(Array.isArray(data.accepted_extensions)
          ? { accepted_extensions: data.accepted_extensions as string[] }
          : {}),
        ...(data.multiple !== undefined ? { multiple: Boolean(data.multiple) } : {}),
        ...(data.target && typeof data.target === 'object'
          ? { target: data.target as Record<string, unknown> }
          : {}),
      });
      break;
    case 'conversation_title':
      options.onConversationTitle?.({
        stream_id,
        conversation_id: String(data.conversation_id || ''),
        title: String(data.title || ''),
      });
      break;
    case 'warning':
      options.onWarning?.({
        stream_id,
        code: String(data.code || 'warning'),
        message: String(data.message || 'Cyrenza requires your attention.'),
      });
      break;
    case 'message_stop': {
      const metadata = data.metadata && typeof data.metadata === 'object' && !Array.isArray(data.metadata)
        ? data.metadata as Record<string, unknown> : null;
      options.onMessageStop?.({
        stream_id,
        stop_reason: (data.stop_reason || 'end_turn') as StopReason,
        ...(metadata ? {
          metadata: {
            ...(typeof metadata.duration_ms === 'number' && Number.isFinite(metadata.duration_ms) && metadata.duration_ms >= 0 ? { duration_ms: metadata.duration_ms } : {}),
            ...(Array.isArray(metadata.work_notes) ? { work_notes: metadata.work_notes.filter((note: unknown): note is string => typeof note === 'string').slice(0, 8) } : {}),
          },
        } : {}),
      });
      break;
    }
    case 'ping':
      options.onPing?.({ stream_id });
      break;
    case 'stream_error':
      options.onError?.(errorPayload(
        String(data.error_code || 'STREAM_ERROR'),
        String(data.error_message || 'The response was interrupted.'),
        Boolean(data.recoverable),
        {
          stream_id,
          partial_content: Boolean(data.partial_content),
          ...(typeof data.retry_after_ms === 'number'
            ? { retry_after_ms: data.retry_after_ms }
            : {}),
        },
      ));
      break;
    default:
      // Private backend events are never accepted by the workspace consumer.
      break;
  }
}

async function readHttpError(response: Response, tableStream = false): Promise<StreamErrorEvent> {
  const payload = await response.json().catch(() => ({})) as Record<string, unknown>;
  const detail = typeof payload.detail === 'string' ? payload.detail : undefined;
  const message = typeof payload.message === 'string' ? payload.message : detail;
  if (response.status === 401) {
    window.dispatchEvent(new CustomEvent('auth:logout', { detail: { reason: 'token_expired' } }));
  }
  if ([401, 403, 404, 410].includes(response.status)) {
    return errorPayload('ACCESS_REVOKED', tableStream ? 'Access to this table is no longer available.' : 'Access to this conversation is no longer available.');
  }
  if (response.status === 429) {
    const seconds = Number(response.headers.get('Retry-After') || '30');
    return errorPayload('RATE_LIMITED', message || `Rate limited. Please try again in ${seconds} seconds.`, true, {
      retry_after_ms: seconds * 1000,
    });
  }
  if ([502, 503, 504].includes(response.status)) {
    return errorPayload('GATEWAY_ERROR', `Server temporarily unavailable (${response.status}).`, true);
  }
  if (response.status === 413) {
    return errorPayload('FILE_TOO_LARGE', message || 'An attached file exceeds the size limit.');
  }
  if (response.status === 415) {
    return errorPayload('UNSUPPORTED_MEDIA_TYPE', message || 'An attached file format is not supported.');
  }
  return errorPayload(
    response.status === 422 ? 'VALIDATION_ERROR' : 'STREAM_ERROR',
    message || `HTTP ${response.status}`,
  );
}

export function streamChat(options: SSEClientOptions): SSEConnection {
  return openStream(options);
}

/** Same authenticated SSE transport; table events never become chat messages. */
export function streamTabular(options: TabularStreamOptions): SSEConnection {
  return openStream({ url: options.url, method: 'GET', signal: options.signal, onError: options.onError }, options);
}

function openStream(options: SSEClientOptions, table?: TabularStreamOptions): SSEConnection {
  const controller = new AbortController();
  const signal = controller.signal;
  const abort = () => controller.abort();
  const page = typeof window === 'undefined' ? null : window;
  const pageExit = (event: PageTransitionEvent) => { if (!event.persisted) abort(); };
  // Leaving the page ends delivery, never the entrusted backend assignment.
  // Explicit cancellation avoids teardown-time errors and replay callbacks.
  page?.addEventListener('pagehide', pageExit);
  // Safari cancels reads before pagehide. Abort the read-only subscription
  // early so its network-error callback cannot reconnect the leaving page.
  if (table) page?.addEventListener('beforeunload', abort);
  if (options.signal?.aborted) abort();
  else options.signal?.addEventListener('abort', abort, { once: true });
  let state: ConnectionState = 'connecting';
  let lastEventId: string | null = options.lastEventId || null;

  const updateState = (next: ConnectionState) => {
    state = next;
    options.onStateChange?.(next);
  };

  const headers: Record<string, string> = {
    Accept: 'text/event-stream',
    'Content-Type': 'application/json',
    'X-Request-ID': crypto.randomUUID(),
    ...options.headers,
  };
  if (lastEventId) headers['Last-Event-ID'] = lastEventId;

  void (async () => {
    let stallTimer: ReturnType<typeof setTimeout> | undefined;
    let reader: ReadableStreamDefaultReader<Uint8Array> | undefined;
    const cancelReader = () => { void reader?.cancel().catch(() => undefined); };
    const resetStall = () => {
      if (stallTimer) clearTimeout(stallTimer);
      stallTimer = setTimeout(() => {
        options.onStall?.();
        options.onError?.(errorPayload(
          'STREAM_STALLED',
          table ? 'Live table updates were interrupted.' : 'Cyrenza has not returned an update for ten minutes.',
          true,
        ));
        if (table) abort();
      }, table ? 30_000 : 600_000);
    };

    try {
      const method = options.method || 'POST';
      const response = await fetch(options.url, {
        method,
        headers,
        ...(method === 'POST'
          ? { body: JSON.stringify({ ...options.body, stream: true }) }
          : {}),
        signal,
        credentials: 'same-origin',
        cache: 'no-store',
      });
      if (signal.aborted) return;
      if (!response.ok) {
        updateState('error');
        options.onError?.(await readHttpError(response, Boolean(table)));
        return;
      }
      if (table && !response.headers.get('content-type')?.includes('text/event-stream')) {
        options.onError?.(errorPayload('INVALID_STREAM', 'Live table updates are unavailable.', true));
        return;
      }
      if (!response.body) {
        updateState('error');
        options.onError?.(errorPayload('NO_STREAM', 'Response body is not readable.'));
        return;
      }

      const streamId = response.headers.get('x-stream-id');
      if (streamId) options.onStreamId?.(streamId);
      updateState('connected');
      resetStall();
      reader = response.body.getReader();
      signal.addEventListener('abort', cancelReader, { once: true });
      const decoder = new TextDecoder();
      const seen = new Set<string>();
      let buffer = '';
      let eventType = '';
      let eventId = '';
      let dataLines: string[] = [];
      let stopped = false;
      let errorReported = false;

      const dispatch = () => {
        if (!eventType || dataLines.length === 0) return;
        const raw = dataLines.join('\n').trim();
        dataLines = [];
        if (!raw || raw === '[DONE]') return;
        if (eventId && (table ? eventId === lastEventId : seen.has(eventId))) return;
        let data: PublicEventData;
        try {
          data = JSON.parse(raw) as PublicEventData;
        } catch {
          return;
        }
        if (!data || typeof data !== 'object' || Array.isArray(data)) return;
        if (eventId) {
          if (!table) seen.add(eventId);
          lastEventId = eventId;
          options.onLastEventId?.(eventId);
        }
        if (table) {
          if (eventType === 'tabular_changed' && data.tabular_id === table.tabularId) table.onChange();
          else if (eventType === 'stream_error') {
            dispatchPublicEvent(eventType, data, options);
            stopped = true;
          }
        } else dispatchPublicEvent(eventType, data, options);
        if (!table && eventType === 'message_stop') stopped = true;
        if (eventType === 'stream_error') errorReported = true;
      };

      while (!stopped && !signal.aborted) {
        const { done, value } = await reader.read();
        if (done) break;
        resetStall();
        buffer += decoder.decode(value, { stream: true });
        if (table && buffer.length > 65_536) throw new Error('Invalid live table event');
        const lines = buffer.split(/\r?\n/);
        buffer = lines.pop() || '';
        for (const line of lines) {
          if (stopped || signal.aborted) break;
          if (line.startsWith('event:')) {
            dispatch();
            eventType = line.slice(6).trim();
            eventId = '';
          } else if (line.startsWith('id:')) {
            eventId = line.slice(3).trim();
          } else if (line.startsWith('data:')) {
            dataLines.push(line.slice(5).trimStart());
          } else if (line === '') {
            dispatch();
            eventType = '';
            eventId = '';
          }
        }
      }
      if (!signal.aborted && !stopped && (buffer || dataLines.length)) dispatch();
      if (!stopped && !errorReported && !signal.aborted) {
        options.onError?.(errorPayload(
          'STREAM_INTERRUPTED',
          table ? 'Live table updates were interrupted. Reconnect to retrieve the current table.' : 'The connection closed before the response finished. Reconnect to recover it.',
          true,
        ));
      }
      updateState('disconnected');
    } catch (error) {
      if (signal.aborted) {
        updateState('disconnected');
        return;
      }
      updateState('error');
      options.onError?.(errorPayload(
        'STREAM_ERROR',
        error instanceof Error ? error.message : 'Unable to reach Cyrenza.',
        true,
      ));
    } finally {
      if (stallTimer) clearTimeout(stallTimer);
      options.signal?.removeEventListener('abort', abort);
      page?.removeEventListener('pagehide', pageExit);
      if (table) page?.removeEventListener('beforeunload', abort);
      signal.removeEventListener('abort', cancelReader);
      await reader?.cancel().catch(() => undefined);
      reader?.releaseLock();
    }
  })();

  return {
    abort: () => controller.abort(),
    get state() { return state; },
    get lastEventId() { return lastEventId; },
  };
}
