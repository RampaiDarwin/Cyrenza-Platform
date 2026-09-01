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

export interface AssistantActivityEvent {
  stream_id: string;
  activity_id: string;
  status: 'running' | 'completed' | 'failed';
  label: string;
  progress?: number;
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
  onActivity?: (event: AssistantActivityEvent) => void;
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
  signal?: AbortSignal;
}

export interface SSEConnection {
  abort: () => void;
  readonly state: ConnectionState;
  readonly lastEventId: string | null;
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
    case 'activity':
      options.onActivity?.({
        stream_id,
        activity_id: String(data.activity_id || ''),
        status: data.status as AssistantActivityEvent['status'],
        label: String(data.label || 'Cyrenza is working'),
        ...(typeof data.progress === 'number' ? { progress: data.progress } : {}),
      });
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
    case 'message_stop':
      options.onMessageStop?.({
        stream_id,
        stop_reason: (data.stop_reason || 'end_turn') as StopReason,
      });
      break;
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

async function readHttpError(response: Response): Promise<StreamErrorEvent> {
  const payload = await response.json().catch(() => ({})) as Record<string, unknown>;
  const detail = typeof payload.detail === 'string' ? payload.detail : undefined;
  const message = typeof payload.message === 'string' ? payload.message : detail;
  if (response.status === 401) {
    window.dispatchEvent(new CustomEvent('auth:logout', { detail: { reason: 'token_expired' } }));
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
  const controller = new AbortController();
  const signal = options.signal || controller.signal;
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
    const resetStall = () => {
      if (stallTimer) clearTimeout(stallTimer);
      stallTimer = setTimeout(() => {
        options.onStall?.();
        options.onError?.(errorPayload(
          'STREAM_STALLED',
          'Cyrenza has not returned an update for ten minutes.',
          true,
        ));
      }, 600_000);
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
      });
      if (!response.ok) {
        updateState('error');
        options.onError?.(await readHttpError(response));
        return;
      }
      if (!response.body) {
        updateState('error');
        options.onError?.(errorPayload('NO_STREAM', 'Response body is not readable.'));
        return;
      }

      updateState('connected');
      resetStall();
      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      const seen = new Set<string>();
      let buffer = '';
      let eventType = '';
      let eventId = '';
      let dataLines: string[] = [];
      let stopped = false;

      const dispatch = () => {
        if (!eventType || dataLines.length === 0) return;
        const raw = dataLines.join('\n').trim();
        dataLines = [];
        if (!raw || raw === '[DONE]') return;
        if (eventId && seen.has(eventId)) return;
        let data: PublicEventData;
        try {
          data = JSON.parse(raw) as PublicEventData;
        } catch {
          return;
        }
        if (eventId) {
          seen.add(eventId);
          lastEventId = eventId;
          options.onLastEventId?.(eventId);
        }
        dispatchPublicEvent(eventType, data, options);
        if (eventType === 'message_stop') stopped = true;
      };

      while (!stopped) {
        const { done, value } = await reader.read();
        if (done) break;
        resetStall();
        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split(/\r?\n/);
        buffer = lines.pop() || '';
        for (const line of lines) {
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
      if (buffer || dataLines.length) dispatch();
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
    }
  })();

  return {
    abort: () => controller.abort(),
    get state() { return state; },
    get lastEventId() { return lastEventId; },
  };
}
