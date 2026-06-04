/**
 * Cyrenza Chat Store
 *
 * Manages conversations, messages, and real-time streaming.
 */

import { create } from 'zustand';
import { devtools } from 'zustand/middleware';
import { chatApi } from '@/lib/api';
import type { StreamStateSnapshot } from '@/lib/api/chat';
import { streamChat, type SSEClientOptions } from '@/lib/streaming';
import { eventBus } from '@/lib/eventBus';
import { getAccessToken, getWorkspaceId } from '@/lib/api/interceptors';
import { notify } from '@/lib/notify';
import { createArtifactsSlice } from './chatStore.artifacts';
import { createToolCallsSlice } from './chatStore.toolCalls';
import { createPersistenceSlice } from './chatStore.persistence';
import { createStreamHandlers } from './chatStore.streamHandlers';
// UI store decoupled — communicate via eventBus to avoid circular dependency
import type {
  ChatStore,
  ChatState,
  Message,
  Conversation,
  SendMessageRequest,
  // 2026-05-10 (Tier 2C) — `StreamingArtifact`, `ToolCallState`, and
  // `ConsultationState` were only referenced by the inline slice bodies
  // that now live in chatStore.{artifacts,toolCalls,streamHandlers}.ts.
  // Imports moved with them.
} from './types';
import { initialStreamingState } from './types';
import { isSilentError, RateLimitError } from '@/lib/api/errors';
// 2026-05-10 (Tier 2C, slice #4) — `snippetFromMessage` is now consumed
// inside `chatStore.streamHandlers.ts`. `stripMarkdownForTitle` stays —
// title-stream entry calls it directly.
import { stripMarkdownForTitle } from '@/lib/conversation/title';

// Module-scoped rate limit timer — cleared on new rate limit or store reset
let _rateLimitTimerId: ReturnType<typeof setTimeout> | null = null;
function clearRateLimitTimer() {
  if (_rateLimitTimerId !== null) {
    clearTimeout(_rateLimitTimerId);
    _rateLimitTimerId = null;
  }
}

// Module-scoped dedupe Set for token budget warnings — a single conversation
// should only see the "context filling up" toast once. Cleared when a new
// conversation is selected or the store resets.
const _tokenBudgetWarnedConversations = new Set<string>();

// =============================================================================
// DocPanel emit helper
// =============================================================================
//
// 2026-05-10 — five separate call sites used to inline the same
// ``eventBus.emit('chat:open_doc_panel', { artifact_id, type, title,
// content, format })`` payload construction. DRY'd into a single
// helper so the shape lives in one place. If the DocPanel command
// ever needs an extra field (e.g. ``size_bytes`` or ``download_url``
// for cold-load rendering), it gets added here, not in five spots.
function _emitOpenDocPanel(args: {
  artifact_id: string;
  type: string;
  title: string;
  content: string;
  format: string;
}): void {
  eventBus.emit('chat:open_doc_panel', args);
}

// =============================================================================
// ACTIVE CONNECTION TRACKER
// =============================================================================
//
// Single in-flight SSE connection per app instance — Zustand's chat store is a
// singleton. Tracking the connection here (instead of casting it onto store
// state via `(get() as unknown as { _connection?: ... })._connection`) gives
// the type checker something real to work with and confines connection
// lifecycle to one place. `abortActiveConnection()` is idempotent — safe to
// call when nothing is in flight.
type StreamConnection = { abort: () => void };
let _activeConnection: StreamConnection | null = null;

function setActiveConnection(connection: StreamConnection | null) {
  // Clearing the connection is the universal "stream ended" signal. Pair it
  // with breadcrumb cleanup so every terminal path (onMessageStop, onError,
  // approval errors, etc.) leaves localStorage in a consistent state without
  // every site having to remember to call clearActiveStreamBreadcrumb.
  if (connection === null) {
    clearActiveStreamBreadcrumb();
  }
  _activeConnection = connection;
}

function abortActiveConnection(): boolean {
  if (!_activeConnection) {
    // No active connection but the breadcrumb may still be set if a previous
    // turn was orphaned (rare). Clear defensively.
    clearActiveStreamBreadcrumb();
    return false;
  }
  try {
    _activeConnection.abort();
  } catch (err) {
    console.warn('[ChatStore] abortActiveConnection: connection.abort() threw', err);
  }
  _activeConnection = null;
  clearActiveStreamBreadcrumb();
  return true;
}

// =============================================================================
// ACTIVE STREAM BREADCRUMB (recovery support)
// =============================================================================
//
// On every assistant turn, write a small {stream_id, conversation_id,
// message_id, started_at} record to localStorage. On terminal states clear
// it. On boot, if a record exists we know the user reloaded (or crashed)
// mid-turn — call `GET /v1/chat/completions/{stream_id}/state` to reconcile
// against the backend's snapshot (incrementally persisted via migration 073)
// and either integrate the completed turn or mark it as interrupted.
//
// localStorage is intentional: it survives reloads and crashes, where the
// Zustand store doesn't.

const ACTIVE_STREAM_KEY = 'cyrenza_active_stream';

export interface ActiveStreamBreadcrumb {
  stream_id: string;
  conversation_id: string;
  message_id: string;
  started_at: string;
  /** Whatever the user typed for this turn — used as the optimistic user
   *  message when reconstructing on boot (the user message itself is in
   *  the canonical messages table only after the turn finalises). */
  user_message?: string;
}

function safeStorage(): Storage | null {
  if (typeof window === 'undefined') return null;
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

function setActiveStreamBreadcrumb(crumb: ActiveStreamBreadcrumb): void {
  const storage = safeStorage();
  if (!storage) return;
  try {
    storage.setItem(ACTIVE_STREAM_KEY, JSON.stringify(crumb));
  } catch (err) {
    console.warn('[ChatStore] Failed to write active stream breadcrumb:', err);
  }
}

function clearActiveStreamBreadcrumb(): void {
  const storage = safeStorage();
  if (!storage) return;
  try {
    storage.removeItem(ACTIVE_STREAM_KEY);
  } catch {
    /* silent — clearing is best-effort */
  }
}

function readActiveStreamBreadcrumb(): ActiveStreamBreadcrumb | null {
  const storage = safeStorage();
  if (!storage) return null;
  try {
    const raw = storage.getItem(ACTIVE_STREAM_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as ActiveStreamBreadcrumb;
    if (!parsed?.stream_id || !parsed?.conversation_id || !parsed?.message_id) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

// =============================================================================
// STREAMING BATCHER — unified rAF batching for all high-frequency events
// =============================================================================

/**
 * Batches content, reasoning, and artifact chunk updates into a single
 * Zustand set() call per animation frame (~60fps). This prevents each
 * individual SSE token from triggering a separate React re-render.
 *
 * Lifecycle events (tool_call_start/end, artifact_start/complete, etc.)
 * are NOT batched — they fire immediately since they are one-shot.
 */
const streamingBatcher = (() => {
  let pendingContent = '';
  let pendingReasoning = '';
  let pendingArtifacts: Array<{ id: string; content: string }> = [];
  let rafId: number | null = null;
  let lastFlushTime = 0;
  let _get: (() => ChatStore) | null = null;
  let _set: ((partial: Partial<ChatStore> | ((state: ChatStore) => Partial<ChatStore>)) => void) | null = null;

  // ===========================================================================
  // CADENCE METERING
  // The network delivers tokens in unpredictable bursts: long pauses, then 200
  // chars in a single chunk. Naively flushing whatever arrived per rAF makes
  // streaming look choppy compared to Claude.ai / ChatGPT, which deliberately
  // smooth their cadence. We drain the content buffer at a steady character
  // rate per frame, slightly faster when behind, full-speed if the queue
  // grows very large (so we never visibly lag the model). Reasoning and
  // artifacts aren't metered — they don't drive the visible "typing" feel.
  //
  // Tuning:
  //   TARGET_CHARS_PER_SECOND — base human-readable cadence.
  //     2026-05-11: lowered from 120 → 60. At 5 chars/word that's
  //     ~720 chars/min ≈ 144 wpm — comfortable reading speed for
  //     dense analytical prose (professionals read at ~200-300 wpm
  //     on the page; metered streaming should be slightly below
  //     that so the eye lands on each clause). The previous 120
  //     felt like a firehose; users reported they couldn't read in
  //     real time and had to scroll back.
  //   CATCH_UP_THRESHOLD — buffer depth above which we accelerate so
  //     the user never feels the model is stuck.
  //   CATCH_UP_MULTIPLIER — how much to accelerate when behind.
  //     At base=60 + multiplier=2.0, catch-up rate is 120 chars/sec
  //     (the old "normal" rate) — fast enough to clear backlog
  //     without losing the reader.
  //   FORCE_DRAIN_THRESHOLD — buffer depth above which we drain
  //     everything in a single frame (prevents pathological lag on
  //     huge bursts, e.g. long code blocks emitted as one chunk).
  // ===========================================================================
  const TARGET_CHARS_PER_SECOND = 60;
  const CATCH_UP_THRESHOLD = 400;
  const CATCH_UP_MULTIPLIER = 2.0;
  const FORCE_DRAIN_THRESHOLD = 2000;

  const schedule = () => {
    if (rafId === null) {
      rafId = requestAnimationFrame(() => flush(false));
    }
  };

  /** Drain pending buffers into store state. With drainAll=false, only
   *  releases up to a per-frame character budget for visible content
   *  (metering). With drainAll=true, releases everything in a single
   *  call — used by flushSync at finalization. */
  const flush = (drainAll: boolean) => {
    rafId = null;
    if (!_get || !_set) return;
    if (!pendingContent && !pendingReasoning && pendingArtifacts.length === 0) return;

    const now = performance.now();
    const dt = lastFlushTime > 0 ? Math.min((now - lastFlushTime) / 1000, 0.1) : 1 / 60;
    lastFlushTime = now;

    // Decide drain budget for visible content.
    let charsBudget: number;
    if (drainAll || pendingContent.length >= FORCE_DRAIN_THRESHOLD) {
      // Massive burst (or sync flush) — drain it all so the user isn't
      // waiting seconds for visible output / no chunks survive finalize.
      charsBudget = pendingContent.length;
    } else {
      const rate =
        pendingContent.length > CATCH_UP_THRESHOLD
          ? TARGET_CHARS_PER_SECOND * CATCH_UP_MULTIPLIER
          : TARGET_CHARS_PER_SECOND;
      charsBudget = Math.max(1, Math.ceil(rate * dt));
    }

    // Snapshot pending buffers honoring the metering budget.
    const contentChunk = pendingContent.slice(0, charsBudget);
    pendingContent = pendingContent.slice(charsBudget);
    const reasoningChunk = pendingReasoning;
    const artifactChunks = pendingArtifacts.length > 0 ? [...pendingArtifacts] : null;
    pendingReasoning = '';
    if (artifactChunks) pendingArtifacts = [];

    // If we still have pending content after this drain, schedule another
    // frame so metering continues even when no new chunks arrive from the
    // network. Without this, a fast burst followed by network silence would
    // freeze with content still queued.
    if (pendingContent.length > 0 && !drainAll) {
      schedule();
    }

    // Use functional updater to avoid overwriting concurrent state changes
    // (e.g. onBlockStart adding to activeBlocks between our read and write)
    _set((state: ChatStore) => {
      const streaming = state.streaming;
      if (!streaming.isStreaming) return {};

      let newStreamedContent = streaming.streamedContent;
      let reasoning = streaming.reasoning;
      let artifacts = streaming.artifacts;
      let segments = streaming.segments;

      // --- Content chunks ---
      if (contentChunk) {
        newStreamedContent += contentChunk;

        // New array reference so selectors detect the change
        segments = [...segments];
        const lastSeg = segments[segments.length - 1];
        if (lastSeg && lastSeg.type === 'content') {
          segments[segments.length - 1] = { type: 'content', content: lastSeg.content + contentChunk };
        } else {
          segments.push({ type: 'content', content: contentChunk });
        }
      }

      // --- Reasoning chunks ---
      if (reasoningChunk) {
        const newBlocks = new Map(reasoning.blocks);
        if (reasoning.activeBlockId) {
          const active = newBlocks.get(reasoning.activeBlockId);
          if (active) {
            newBlocks.set(reasoning.activeBlockId, { ...active, content: active.content + reasoningChunk });
          }
        }
        reasoning = {
          ...reasoning,
          isStreaming: true,
          content: reasoning.content + reasoningChunk,
          chunks: [...reasoning.chunks, reasoningChunk],
          blocks: newBlocks,
        };
      }

      // --- Artifact chunks ---
      if (artifactChunks) {
        const chunksByArtifact = new Map<string, string>();
        for (const { id, content } of artifactChunks) {
          chunksByArtifact.set(id, (chunksByArtifact.get(id) || '') + content);
        }

        artifacts = artifacts.map((a) => {
          const chunk = chunksByArtifact.get(a.artifact_id);
          return chunk ? { ...a, content: a.content + chunk } : a;
        });

        // Update DocPanel content live
        for (const [artifactId] of chunksByArtifact) {
          const artifact = artifacts.find((a) => a.artifact_id === artifactId);
          if (artifact) {
            eventBus.emit('chat:artifact_content', { content: artifact.content });
          }
        }
      }

      return {
        streaming: {
          ...streaming,
          streamedContent: newStreamedContent,
          segments,
          reasoning,
          artifacts,
        },
      };
    });
  };

  return {
    init(get: () => ChatStore, set: (partial: Partial<ChatStore> | ((state: ChatStore) => Partial<ChatStore>)) => void) {
      _get = get;
      _set = set;
    },
    /** Force-flush all pending buffers synchronously. Call before finalizeStream
     *  to ensure content that arrived in the same event burst isn't lost.
     *  Bypasses cadence metering by passing drainAll=true. */
    flushSync() {
      if (rafId !== null) {
        cancelAnimationFrame(rafId);
        rafId = null;
      }
      flush(true);
    },
    /** Drop all pending buffers WITHOUT flushing. Call when the active stream
     *  is being torn down (conversation switch, abort, rapid send) so chunks
     *  don't land into the next stream's state. */
    reset() {
      pendingContent = '';
      pendingReasoning = '';
      pendingArtifacts = [];
      if (rafId !== null) {
        cancelAnimationFrame(rafId);
        rafId = null;
      }
    },
    content(chunk: string) {
      pendingContent += chunk;
      schedule();
    },
    reasoning(chunk: string) {
      pendingReasoning += chunk;
      schedule();
    },
    artifact(id: string, chunk: string) {
      pendingArtifacts.push({ id, content: chunk });
      schedule();
    },
  };
})();

// =============================================================================
// INITIAL STATE
// =============================================================================

const initialState: ChatState = {
  conversations: new Map(),
  currentConversationId: null,
  messagesByConversation: new Map(),
  streaming: initialStreamingState,
  isLoading: false,
  isSending: false,
  error: null,
  hasMoreConversations: true,
  conversationsCursor: null,
  rateLimitRetryAfter: null,
  matterContext: null,
};

// =============================================================================
// HELPERS
// =============================================================================

function generateTempId(): string {
  return `temp_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
}

/**
 * Convert raw backend/LLM error messages into user-friendly text.
 * The backend sometimes passes through raw provider errors (OpenAI, Anthropic)
 * that contain JSON, error codes, and parameter details users don't need to see.
 */
function humanizeStreamError(raw: string, code: string): string {
  const lower = raw.toLowerCase();

  // File upload errors (415 / 413)
  if (code === 'UNSUPPORTED_MEDIA_TYPE') {
    return raw.length < 150 ? raw : 'One or more attached files have an unsupported format. Supported: PDF, DOCX, XLSX, CSV, TXT, MD, JSON.';
  }
  if (code === 'FILE_TOO_LARGE') {
    return raw.length < 150 ? raw : 'One or more attached files exceed the 50 MB size limit. Please reduce the file size and try again.';
  }

  // Validation error (422)
  if (code === 'VALIDATION_ERROR') {
    return raw.length < 200 ? raw : 'The request was invalid. Please check your input and try again.';
  }

  // Temperature / parameter mismatch after model routing
  if (lower.includes('temperature') && lower.includes('unsupported')) {
    return 'The selected model doesn\'t support the requested settings. Please try again or switch models.';
  }

  // Context length exceeded
  if (lower.includes('context length') || lower.includes('maximum context') || lower.includes('token limit')) {
    return 'The conversation is too long for this model. Try starting a new conversation or shortening your message.';
  }

  // Rate limiting (fallback — primary 429 handling is in SSE client)
  if (code === 'RATE_LIMITED' || lower.includes('rate limit')) {
    return 'Too many requests. Please wait a moment and try again.';
  }

  // Content filter / moderation
  if (lower.includes('content filter') || lower.includes('content_policy') || lower.includes('moderation')) {
    return 'Your message was flagged by content filters. Please rephrase and try again.';
  }

  // Model not found / unavailable
  if (lower.includes('model not found') || lower.includes('does not exist') || lower.includes('model_not_found')) {
    return 'The requested model is currently unavailable. Please try again.';
  }

  // Gateway / proxy connection errors (e.g. Cloudflare, nginx, load balancer killed SSE mid-stream)
  if (lower.includes('gateway') || lower.includes('proxy') || lower.includes('peer closed') || lower.includes('incomplete chunked') || lower.includes('network error') || lower.includes('failed to fetch')) {
    return 'Connection interrupted — the server or network dropped the stream. Please try again.';
  }

  // New error codes from contract v2.1
  if (code === 'LLM_STREAM_ERROR' || code === 'LLM_TOOL_LOOP_ERROR') {
    return 'The AI model encountered an error while generating a response. Please try again.';
  }
  if (code === 'CONTEXT_COMPILATION_ERROR') {
    return 'Failed to prepare context for the request. Try removing some attached files.';
  }
  if (code === 'AGENT_ROUTING_ERROR') {
    return 'Failed to route your request to the right agent. Please try again.';
  }
  if (code === 'MODEL_ROUTING_ERROR') {
    return 'Failed to select an appropriate model. Please try again.';
  }
  if (code === 'ARTIFACT_GENERATION_FAILED') {
    return 'Failed to generate the requested document. Please try again.';
  }
  if (code === 'DELEGATION_FAILED') {
    return 'The agent could not delegate to a specialist. Please try again.';
  }
  if (code === 'TIMEOUT') {
    return 'The request timed out. Try a shorter message or simpler request.';
  }
  if (code === 'CANCELLED') {
    return 'The request was cancelled.';
  }

  // Generic LLM generation failure — strip the raw JSON
  if (lower.includes('llm_generation_error') || lower.includes('streaming failed')) {
    // Try to extract just the meaningful part
    const msgMatch = raw.match(/"message":\s*"([^"]+)"/);
    if (msgMatch) {
      return `Generation failed: ${msgMatch[1]}`;
    }
    return 'Failed to generate a response. Please try again.';
  }

  // Invalid request with param details
  if (lower.includes('invalid_request_error')) {
    const msgMatch = raw.match(/"message":\s*"([^"]+)"/);
    if (msgMatch) {
      return msgMatch[1];
    }
  }

  // If it's already short and clean, pass through
  if (raw.length < 120 && !raw.includes('{')) {
    return code !== 'STREAM_ERROR' ? `${raw} (${code})` : raw;
  }

  // Fallback: strip JSON noise
  const cleanMatch = raw.match(/message['":\s]+([^'"{}]+)/i);
  if (cleanMatch) {
    return cleanMatch[1].trim();
  }

  return 'Something went wrong. Please try again.';
}

const PII_LABELS: Record<string, string> = {
  email: 'email address',
  ssn: 'social security number',
  phone: 'phone number',
  credit_card: 'credit card number',
  ip_address: 'IP address',
};

function humanizePiiTypes(types: string[]): string {
  const labels = types.map(t => PII_LABELS[t] || t.replace(/_/g, ' '));
  if (labels.length === 1) return labels[0];
  if (labels.length === 2) return `${labels[0]} and ${labels[1]}`;
  return `${labels.slice(0, -1).join(', ')}, and ${labels[labels.length - 1]}`;
}

// stripMarkdownForTitle is now imported from '@/lib/conversation/title'
// to keep title fallback logic consistent across sidebar, header, and store.

// =============================================================================
// STORE
// =============================================================================

export const useChatStore = create<ChatStore>()(
  devtools(
    (set, get) => {
      // Initialize the streaming batcher with store accessors
      streamingBatcher.init(get, set);

      // 2026-05-10 (Tier 2C) — domain slices live in sibling files.
      // The artifacts slice was the proof-of-concept; the same
      // pattern can extract toolCalls / persistence / streamHandlers.
      // Each slice receives `set`, `get`, and the small set of module-
      // local helpers it needs (the eventBus emit helper, the
      // streamingBatcher).
      const artifactsSlice = createArtifactsSlice(set, get, {
        emitOpenDocPanel: _emitOpenDocPanel,
        streamingBatcher: { artifact: streamingBatcher.artifact.bind(streamingBatcher) },
      });
      // 2026-05-10 (Tier 2C, slice #2) — tool-call lifecycle actions live
      // in chatStore.toolCalls.ts. Pure state mutations, no external deps.
      const toolCallsSlice = createToolCallsSlice(set, get);
      // 2026-05-10 (Tier 2C, slice #3) — fetchMessages + finalizeStream live
      // in chatStore.persistence.ts. Reload-mid-stream and final-message
      // metadata write live there together.
      const persistenceSlice = createPersistenceSlice(set, get);

      return {
      ...initialState,
      ...artifactsSlice,
      ...toolCallsSlice,
      ...persistenceSlice,

      // =====================================================================
      // CONVERSATION ACTIONS
      // =====================================================================

      fetchConversations: async (limit = 20) => {
        // Skip if not authenticated (prevents race condition on startup)
        const token = getAccessToken();
        if (!token) {
          console.log('[ChatStore] Skipping fetchConversations - not authenticated yet');
          return;
        }
        
        set({ isLoading: true, error: null });

        try {
          const response = await chatApi.listConversations(1, limit);

          const conversations = new Map<string, Conversation>();
          const messagesByConversation = new Map<string, Message[]>();

          response.items.forEach((conv) => {
            const conversation: Conversation = {
              id: conv.id,
              title: stripMarkdownForTitle(conv.title || ''),
              agent_id: conv.agent_id,
              messages: [],
              created_at: conv.created_at,
              updated_at: conv.updated_at,
              is_pinned: false,
              metadata: { total_messages: conv.message_count },
            };
            conversations.set(conv.id, conversation);
            messagesByConversation.set(conv.id, []);
          });

          set({
            conversations,
            messagesByConversation,
            isLoading: false,
            hasMoreConversations: response.has_more,
          });
        } catch (error) {
          if (!isSilentError(error)) console.warn('Failed to fetch conversations - server may be unavailable:', (error as Error).message);
          set({ isLoading: false, error: (error as Error).message });
          // Don't throw - gracefully handle missing server
        }
      },

      fetchMoreConversations: async () => {
        const { hasMoreConversations, isLoading, conversations } = get();
        if (!hasMoreConversations || isLoading) return;

        set({ isLoading: true });

        try {
          const currentPage = Math.ceil(conversations.size / 20) + 1;
          const response = await chatApi.listConversations(currentPage, 20);

          const { messagesByConversation } = get();
          const newConversations = new Map(conversations);
          const newMessagesByConversation = new Map(messagesByConversation);

          response.items.forEach((conv) => {
            const conversation: Conversation = {
              id: conv.id,
              title: stripMarkdownForTitle(conv.title || ''),
              agent_id: conv.agent_id,
              messages: [],
              created_at: conv.created_at,
              updated_at: conv.updated_at,
              is_pinned: false,
              metadata: { total_messages: conv.message_count },
            };
            newConversations.set(conv.id, conversation);
            newMessagesByConversation.set(conv.id, []);
          });

          set({
            conversations: newConversations,
            messagesByConversation: newMessagesByConversation,
            isLoading: false,
            hasMoreConversations: response.has_more,
          });
        } catch (error) {
          set({ isLoading: false, error: (error as Error).message });
        }
      },

      createConversation: (title?: string, agentId?: string) => {
        // Create a local temporary conversation ID
        // Real conversation is created by backend when first message is sent
        // Don't add to sidebar until first message - backend will provide real ID and title
        const tempConversation = chatApi.createConversation(title, agentId);

        const { messagesByConversation } = get();
        const newMessagesByConversation = new Map(messagesByConversation);

        // Only track messages for temp conversation, don't add to conversations map (sidebar)
        newMessagesByConversation.set(tempConversation.id, []);

        set({
          messagesByConversation: newMessagesByConversation,
          currentConversationId: tempConversation.id,
          // Phase H — fresh conversation drops any stale matter anchor.
          // Caller (e.g. "New session in this matter" in MatterDetail) calls
          // setMatterContext immediately after.
          matterContext: null,
        });

        return tempConversation.id;
      },

      // Phase H (2026-05) — pin the active conversation to a matter so every
      // subsequent send forwards entity_type/entity_id.
      setMatterContext: (ctx) => {
        set({ matterContext: ctx });
      },

      selectConversation: (conversationId: string | null) => {
        const {
          streaming,
          currentConversationId,
          messagesByConversation,
        } = get();

        // Same conversation? No-op.
        if (conversationId === currentConversationId) return;

        // If a stream was in-flight on the previous conversation, tear it down
        // before switching. Otherwise the SSE keeps writing into the OLD
        // conversation's state while the UI renders the new one — and the
        // module-scoped batcher could leak chunks across conversations.
        if (streaming.isStreaming) {
          const aborted = abortActiveConnection();
          streamingBatcher.reset();

          // Mark the interrupted assistant message as partial so it surfaces
          // an "interrupted" indicator in history rather than getting stuck
          // on `status: 'streaming'` forever.
          const messageId = streaming.currentMessageId;
          const partialContent = streaming.streamedContent;
          if (currentConversationId && messageId) {
            const msgs = messagesByConversation.get(currentConversationId) || [];
            const updated = new Map(messagesByConversation);
            updated.set(currentConversationId, msgs.map((m) =>
              m.message_id === messageId
                ? {
                    ...m,
                    content: partialContent || m.content,
                    status: 'sent' as const,
                    metadata: {
                      ...m.metadata,
                      partial: true,
                      error: 'Response was interrupted (you switched conversations).',
                    },
                  }
                : m,
            ));
            set({ messagesByConversation: updated });
          }

          set({
            streaming: initialStreamingState,
            isSending: false,
            currentConversationId: conversationId,
            // Phase H — matter anchor follows the active conversation.
            // Switching conversations drops the anchor; the caller can
            // re-set it (e.g. when navigating from a matter detail page).
            matterContext: null,
          });

          if (aborted) {
            console.info('[ChatStore] Aborted in-flight stream — conversation switched');
          }
        } else {
          set({ currentConversationId: conversationId, matterContext: null });
        }

        if (conversationId) {
          // Always refetch from backend for real conversations to get persisted
          // assistant messages. Temp conversations only exist locally.
          const isTempConversation = conversationId.startsWith('temp-');
          if (!isTempConversation) {
            get().fetchMessages(conversationId);
          }
        }
      },

      deleteConversation: async (conversationId: string) => {
        const { conversations, messagesByConversation, currentConversationId } = get();

        // Optimistic delete
        const newConversations = new Map(conversations);
        const newMessagesByConversation = new Map(messagesByConversation);
        newConversations.delete(conversationId);
        newMessagesByConversation.delete(conversationId);

        set({
          conversations: newConversations,
          messagesByConversation: newMessagesByConversation,
          currentConversationId:
            currentConversationId === conversationId ? null : currentConversationId,
        });

        // Remove from React Query cache immediately (no refetch yet)
        eventBus.emit('chat:conversation_deleted', { conversationId });

        try {
          await chatApi.deleteConversation(conversationId);
          // Refetch only after server confirms deletion
          eventBus.emit('chat:conversation_deleted_confirmed', {});
        } catch (error) {
          // Rollback
          set({ conversations, messagesByConversation, currentConversationId });
          if (!isSilentError(error)) throw error;
        }
      },

      updateConversationTitle: async (conversationId: string, title: string) => {
        const { conversations } = get();
        const conversation = conversations.get(conversationId);
        if (!conversation) return;

        // Optimistic update
        const newConversations = new Map(conversations);
        newConversations.set(conversationId, { ...conversation, title });
        set({ conversations: newConversations });

        try {
          await chatApi.updateConversation(conversationId, title);
        } catch (error) {
          // Rollback
          set({ conversations });
          if (!isSilentError(error)) throw error;
        }
      },

      /**
       * Update conversation title from SSE stream event (no API call needed).
       * Called when backend auto-generates title after first message.
       * Fires immediately after stream_start, before any AI response content.
       */
      setConversationTitleFromStream: (conversationId: string, title: string) => {
        // Defensive: backend auto-title generators have been observed to
        // produce titles with markdown syntax (e.g. "# HR Manager Candidate
        // Analysis" or "**Project Apollo**"). Strip before storing so the
        // sidebar/header doesn't render raw markdown characters.
        const cleanTitle = stripMarkdownForTitle(title);

        const { conversations } = get();
        const conversation = conversations.get(conversationId);

        if (!conversation) {
          // Conversation doesn't exist yet - this can happen when:
          // 1. We're using a temp conversation that hasn't been replaced yet
          // 2. The conversation was just created by the backend
          // Store the title in streaming state to apply when conversation is created
          console.log(`[ChatStore] Storing pending title "${cleanTitle}" for conversation ${conversationId}`);
          set((state) => ({
            streaming: {
              ...state.streaming,
              pendingTitle: { conversationId, title: cleanTitle },
            },
          }));
          return;
        }

        // Only update if title is different (avoid unnecessary rerenders)
        if (conversation.title === cleanTitle) return;

        const newConversations = new Map(conversations);
        newConversations.set(conversationId, { ...conversation, title: cleanTitle });
        set({ conversations: newConversations });

        console.log(`[ChatStore] Auto-generated title set: "${cleanTitle}" for conversation ${conversationId}`);
      },

      pinConversation: async (conversationId: string, isPinned: boolean) => {
        const { conversations } = get();
        const conversation = conversations.get(conversationId);
        if (!conversation) return;

        // Optimistic update
        const newConversations = new Map(conversations);
        newConversations.set(conversationId, { ...conversation, is_pinned: isPinned });
        set({ conversations: newConversations });

        // Note: Pin functionality would need API support - for now just local state
      },

      // =====================================================================
      // MESSAGE ACTIONS
      // =====================================================================

      // 2026-05-10 (Tier 2C, slice #3) — `fetchMessages` lives in
      // chatStore.persistence.ts.

      sendMessage: async (request: SendMessageRequest) => {
        const { currentConversationId, messagesByConversation, streaming } = get();
        // Allow callers to target a specific conversation (e.g. side peek)
        let conversationId = request.conversation_id || currentConversationId;

        // Create local conversation if needed
        if (!conversationId) {
          conversationId = get().createConversation();
        }

        // Check if this is a temp conversation (starts with 'temp-')
        const isTempConversation = conversationId.startsWith('temp-');

        // If a stream is already in flight, tear it down first. Without this,
        // the second send races the first stream's onMessageStop and chunks
        // from both can interleave in the rAF batcher.
        if (streaming.isStreaming) {
          const prevMessageId = streaming.currentMessageId;
          const prevPartial = streaming.streamedContent;
          const prevConvId = currentConversationId;

          abortActiveConnection();
          streamingBatcher.reset();

          if (prevConvId && prevMessageId) {
            const msgs = get().messagesByConversation.get(prevConvId) || [];
            const updated = new Map(get().messagesByConversation);
            updated.set(prevConvId, msgs.map((m) =>
              m.message_id === prevMessageId
                ? {
                    ...m,
                    content: prevPartial || m.content,
                    status: 'sent' as const,
                    metadata: {
                      ...m.metadata,
                      partial: true,
                      error: 'Response was interrupted by a new message.',
                    },
                  }
                : m,
            ));
            set({ messagesByConversation: updated });
          }
          console.info('[ChatStore] Aborted in-flight stream — new message sent');
        }

        set({ isSending: true, error: null });

        // Skip user message creation when called from editMessage (message already exists)
        if (!request._skipUserMessage) {
          const tempMessageId = generateTempId();
          const userMessage: Message = {
            message_id: tempMessageId,
            conversation_id: conversationId,
            role: 'user',
            content: request.content,
            created_at: new Date().toISOString(),
            status: 'sending',
            ...(request.context && {
              metadata: {
                // Store inline file names for pill rendering; strip base64 data from persisted context
                inline_file_names: request.context.inline_files?.map(f => f.filename),
                context: {
                  ...request.context,
                  inline_files: undefined, // don't persist base64 blobs in message state
                },
              },
            }),
          };

          const messages = messagesByConversation.get(conversationId) || [];
          const newMessagesByConversation = new Map(messagesByConversation);
          newMessagesByConversation.set(conversationId, [...messages, userMessage]);
          set({ messagesByConversation: newMessagesByConversation });
        }

        try {
          // Start streaming
          const assistantMessageId = generateTempId();
          set({
            streaming: {
              ...initialStreamingState,
              isStreaming: true,
              currentMessageId: assistantMessageId,
              streamStartedAt: Date.now(),
              // In attach mode (workflow run), seed streamId immediately so
              // the existing transient-drop resume logic can re-attach via
              // Last-Event-ID without waiting for an onMessageStart event.
              ...(request._attachStreamId
                ? { streamId: request._attachStreamId }
                : {}),
            },
          });

          // Add placeholder assistant message
          const assistantMessage: Message = {
            message_id: assistantMessageId,
            conversation_id: conversationId,
            role: 'assistant',
            content: '',
            created_at: new Date().toISOString(),
            status: 'streaming',
            metadata: {
              agent_id: request.agent_id,
            },
          };

          const currentMessages = get().messagesByConversation.get(conversationId) || [];
          const updatedMessages = new Map(get().messagesByConversation);
          updatedMessages.set(conversationId, [...currentMessages, assistantMessage]);
          set({ messagesByConversation: updatedMessages });

          // Get auth token
          const token = getAccessToken();

          // Use streamChat from streaming module with ALL handlers
          const abortController = new AbortController();
          
          // Build request body matching v4 ChatCompletionsRequest schema
          const streamBody: Record<string, unknown> = {
            message: request.content,
            workspace_id: getWorkspaceId() || '',
            stream: true,
          };
          
          // Send model and agent_id as separate fields (backend schema requires this)
          if (request.model) {
            streamBody.model = request.model;
          }
          if (request.agent_id) {
            streamBody.agent_id = request.agent_id;
          }

          // Extended thinking
          if (request.thinking != null) {
            streamBody.thinking = request.thinking;
          }
          if (request.thinking_budget != null) {
            streamBody.thinking_budget = request.thinking_budget;
          }

          // Plan-mode opt-out for this turn (May 2026). The user-level
          // default (`skip_planning_default`) lives on the user row server-
          // side; the FE only sets this when the user explicitly skips on
          // THIS turn (e.g., from a "Skip plan" button on a plan card).
          if (request.skip_planning) {
            streamBody.skip_planning = true;
          }

          // Show-thinking opt-out for this turn (May 2026). Default stays
          // true server-side until the FE presence indicator is everywhere
          // — we only forward the explicit `false` so a user toggle hides
          // thinking blocks for THIS turn. The user-level default lives in
          // `auth.preferences.show_thinking_default` which the backend
          // reads directly.
          if (request.show_thinking === false) {
            streamBody.show_thinking = false;
          }

          // Always include conversation_id for title tracking
          // For new conversations, backend will generate one and return it in stream_start
          if (!isTempConversation) {
            streamBody.conversation_id = conversationId;
          }

          // v4: vault_file_ids is a top-level field in the request body.
          // Collect from all previous messages + current request context.
          const conversationMessages = messagesByConversation.get(conversationId) || [];
          const priorFileIds = new Set<string>();
          for (const msg of conversationMessages) {
            const ctx = msg.metadata?.context;
            if (ctx?.vault_file_ids) ctx.vault_file_ids.forEach((id: string) => priorFileIds.add(id));
            const meta = msg.metadata as Record<string, unknown> | undefined;
            if (meta?.vault_file_ids) (meta.vault_file_ids as string[]).forEach((id: string) => priorFileIds.add(id));
          }

          const currentContext = request.context || {};
          if (currentContext.vault_file_ids) currentContext.vault_file_ids.forEach((id: string) => priorFileIds.add(id));

          if (priorFileIds.size > 0) {
            streamBody.vault_file_ids = Array.from(priorFileIds);
          }

          // v4: vault_folder_ids — pass through from current request context
          if (currentContext.vault_folder_ids && (currentContext.vault_folder_ids as string[]).length > 0) {
            streamBody.vault_folder_ids = currentContext.vault_folder_ids;
          }

          // v4: inline_files — top-level field (base64-encoded files for server-side extraction)
          if (currentContext.inline_files && (currentContext.inline_files as unknown[]).length > 0) {
            streamBody.inline_files = currentContext.inline_files;
          }

          // v4 April 2026 — approval gate resume.
          // When resumeFromApproval() is the caller, these fields are present
          // and the backend re-enters the paused workflow. `message` will be
          // empty; any free-text feedback travels via approval_feedback.
          if (request.execution_id) {
            streamBody.execution_id = request.execution_id;
          }
          if (request.approval_decision) {
            streamBody.approval_decision = request.approval_decision;
          }
          if (request.approval_feedback) {
            streamBody.approval_feedback = request.approval_feedback;
          }

          // Phase H (2026-05) — matter anchoring + audience.
          // entity_type + entity_id together pin this chat to a matter; the
          // backend resolves the matter, routes to its assigned agent, loads
          // matter state into the prompt, and stamps matter_revision_at_write
          // on the assistant's response. Either the caller passes them
          // explicitly on the request, or the active conversation has a
          // pinned matter context (set when the user opened the chat from
          // a matter detail page) — in that case the store-level anchor
          // wins.
          const pinnedMatter = get().matterContext;
          if (request.entity_type && request.entity_id) {
            streamBody.entity_type = request.entity_type;
            streamBody.entity_id = request.entity_id;
          } else if (pinnedMatter) {
            streamBody.entity_type = pinnedMatter.entity_type;
            streamBody.entity_id = pinnedMatter.entity_id;
          }
          if (request.preferred_audience) {
            streamBody.preferred_audience = request.preferred_audience;
          }
          // 2026-05-11 — `requested_audience_variants` wiring removed
          // (CLAUDE.md principle #1: dormant feature deleted).

          // 2026-05-10 (Option C) — these three were previously
          // `let` closure vars on the sendMessage scope. Pulled onto
          // streaming state so the handler set is reasonable without
          // closure-tracing. Reset on every new stream via the
          // `set({ streaming: { ... }})` call below.
          set((state) => ({
            streaming: {
              ...state.streaming,
              serverMessageId: undefined,
              conversationMigrated: false,
              resumeAttempted: false,
            },
          }));

          // Phase G (2026-05-09) — when `_attachStreamId` is set we skip
          // the POST and attach to an existing SSE stream via the chat
          // resume endpoint. Used by workflow runs: POST /v1/workflows/{id}/run
          // returns 202 with a stream_id, which the dispatcher passes here
          // so the FE renders the agent's response live with all the same
          // handlers (plan mode, tool cards, citations, artifacts).
          const isAttachMode = Boolean(request._attachStreamId);
          const streamUrl = isAttachMode
            ? chatApi.getResumeStreamUrl(request._attachStreamId as string)
            : chatApi.getStreamUrl();

          // 2026-05-10 (Tier 2C, slice #4) — 26 of the 27 SSE handlers live
          // in chatStore.streamHandlers.ts. The factory takes the closure
          // refs (conversationId, assistantMessageId, isTempConversation,
          // request) plus the module-private helpers it needs. Only
          // `onError` stays inline below — it reassigns the module-mutable
          // `_rateLimitTimerId` and self-references `streamOptions` for
          // the Last-Event-ID resume path, both of which are awkward to
          // thread through a factory.
          const extractedHandlers = createStreamHandlers(set, get, {
            conversationId,
            assistantMessageId,
            isTempConversation,
            request,
            emitOpenDocPanel: _emitOpenDocPanel,
            setActiveConnection,
            setActiveStreamBreadcrumb,
            flushBatcher: () => streamingBatcher.flushSync(),
            tokenBudgetWarned: _tokenBudgetWarnedConversations,
            humanizePiiTypes,
          });

          const streamOptions: SSEClientOptions = {
            url: streamUrl,
            method: isAttachMode ? 'GET' : undefined,
            body: isAttachMode ? undefined : streamBody,
            headers: token ? { Authorization: `Bearer ${token}` } : undefined,
            ...extractedHandlers,


            // === error / stream_error ===
            onError: (error) => {
              // Auto-resume: try one Last-Event-ID replay before treating
              // this as terminal. The backend buffers events in Redis and
              // snapshots to Postgres, so a brief network drop can recover
              // without losing content. We skip resume for known-terminal
              // codes (rate limit, approval-state errors) and for the
              // "partial_content" case where the backend will send
              // message_delta + message_stop on the same stream anyway.
              const isRateLimitErr =
                error.error_code === 'RATE_LIMITED' ||
                error.error_code === 'RATE_LIMIT_EXCEEDED';
              const isApprovalErr =
                error.error_code === 'not_found' ||
                error.error_code === 'invalid_state' ||
                error.error_code === 'approval_expired' ||
                error.error_code === 'validation_error';
              if (
                error.recoverable === true &&
                !error.partial_content &&
                !get().streaming.resumeAttempted &&
                !isRateLimitErr &&
                !isApprovalErr
              ) {
                const { streamId, lastEventId: lastSeenId } = get().streaming;
                if (streamId && lastSeenId) {
                  set((state) => ({
                    streaming: { ...state.streaming, resumeAttempted: true },
                  }));
                  console.info(
                    `[ChatStore] SSE drop (${error.error_code || 'unknown'}); resuming via Last-Event-ID=${lastSeenId}`,
                  );
                  const resumeConn = streamChat({
                    ...streamOptions,
                    url: chatApi.getResumeStreamUrl(streamId),
                    method: 'GET',
                    body: undefined,
                    lastEventId: lastSeenId,
                  });
                  setActiveConnection(resumeConn);
                  return;
                }
              }

              // Rate limit handling
              if (error.error_code === 'RATE_LIMITED' || error.error_code === 'RATE_LIMIT_EXCEEDED') {
                const retryAfter = error.retry_after_ms ? Math.ceil(error.retry_after_ms / 1000) : 60;
                set({
                  isSending: false,
                  error: `Too many requests. Please wait ${retryAfter}s.`,
                  streaming: initialStreamingState,
                  rateLimitRetryAfter: retryAfter,
                });
                clearRateLimitTimer();
                _rateLimitTimerId = setTimeout(() => {
                  if (get().rateLimitRetryAfter === retryAfter) {
                    set({ rateLimitRetryAfter: null, error: null });
                  }
                  _rateLimitTimerId = null;
                }, retryAfter * 1000);
                return;
              }

              // v4 April 2026 — approval gate resume errors.
              // These arrive on the resume stream (triggered from resumeFromApproval).
              // `validation_error` keeps the card open so the user can correct their
              // input; the others are terminal and clear the pending gate.
              const approvalErrorCode = error.error_code as string | undefined;
              if (approvalErrorCode === 'not_found') {
                notify.error('That approval request no longer exists.');
                get().setPendingApproval(null);
                set({ streaming: initialStreamingState, isSending: false });
                setActiveConnection(null);
                return;
              }
              if (approvalErrorCode === 'invalid_state') {
                notify.error('This workflow is no longer paused.');
                get().setPendingApproval(null);
                set({ streaming: initialStreamingState, isSending: false });
                setActiveConnection(null);
                return;
              }
              if (approvalErrorCode === 'approval_expired') {
                notify.error('Approval window expired. Please restart the workflow.');
                get().setPendingApproval(null);
                set({ streaming: initialStreamingState, isSending: false });
                setActiveConnection(null);
                return;
              }
              if (approvalErrorCode === 'validation_error' && get().streaming.pendingApproval) {
                // Keep the approval card open so the user can supply feedback text.
                notify.error(error.error_message || 'Please provide feedback text.');
                set({ streaming: { ...get().streaming, isStreaming: false }, isSending: false });
                setActiveConnection(null);
                return;
              }

              const errorCode = error.error_code || 'STREAM_ERROR';
              const rawMessage = error.error_message || 'Stream error';
              console.error(`[ChatStore] Stream error: code=${errorCode} msg="${rawMessage}" recoverable=${error.recoverable} partial=${error.partial_content}`, error.details || '');

              const errorMsg = humanizeStreamError(rawMessage, errorCode);

              // When partial_content is true, the backend will send message_delta +
              // message_stop AFTER this error event. Don't reset streaming state —
              // let those events finalize the message with the partial content intact.
              if (error.partial_content) {
                const { messagesByConversation: currentMsgs, currentConversationId: convId } = get();
                if (convId) {
                  const msgs = currentMsgs.get(convId) || [];
                  const updatedMsgs = new Map(currentMsgs);
                  updatedMsgs.set(convId, msgs.map(m =>
                    m.message_id === assistantMessageId
                      ? {
                          ...m,
                          metadata: {
                            ...m.metadata,
                            error: errorMsg,
                            ...(error.recoverable && { recoverable: true }),
                          },
                        }
                      : m
                  ));
                  set({ messagesByConversation: updatedMsgs });
                }
                // Don't reset streaming — message_delta + message_stop will follow
                return;
              }

              // No partial content — full failure. Reset streaming state immediately.
              const { messagesByConversation: currentMsgs, currentConversationId: convId } = get();
              if (convId) {
                const msgs = currentMsgs.get(convId) || [];
                const updatedMsgs = new Map(currentMsgs);
                updatedMsgs.set(convId, msgs.map(m =>
                  m.message_id === assistantMessageId
                    ? {
                        ...m,
                        content: '',
                        status: 'failed' as const,
                        metadata: {
                          ...m.metadata,
                          error: errorMsg,
                          ...(error.recoverable && { recoverable: true }),
                        },
                      }
                    : m
                ));
                set({
                  error: error.recoverable ? null : errorMsg,
                  streaming: initialStreamingState,
                  isSending: false,
                  messagesByConversation: updatedMsgs,
                });
              } else {
                set({
                  error: errorMsg,
                  streaming: initialStreamingState,
                  isSending: false,
                });
              }
              // Clean up connection reference
              setActiveConnection(null);
            },
            signal: abortController.signal,
          };

          const connection = streamChat(streamOptions);

          // Store connection for potential cancellation; cleaned up in onMessageStop/onError
          setActiveConnection(connection);
        } catch (error) {
          setActiveConnection(null);
          // Handle rate limiting with cooldown timer
          if (error instanceof RateLimitError) {
            const retryAfter = error.retryAfterSeconds || 60;
            set({
              isSending: false,
              error: `Too many requests. Please wait ${retryAfter}s.`,
              streaming: initialStreamingState,
              rateLimitRetryAfter: retryAfter,
            });
            // Auto-clear cooldown after retry period
            clearRateLimitTimer();
            _rateLimitTimerId = setTimeout(() => {
              if (get().rateLimitRetryAfter === retryAfter) {
                set({ rateLimitRetryAfter: null, error: null });
              }
              _rateLimitTimerId = null;
            }, retryAfter * 1000);
            return;
          }
          set({
            isSending: false,
            error: (error as Error).message,
            streaming: initialStreamingState,
          });
          if (!isSilentError(error)) throw error;
        }
      },

      regenerateMessage: async (messageId: string) => {
        const { currentConversationId } = get();
        if (!currentConversationId) return;

        set({ isSending: true, error: null });

        try {
          await chatApi.regenerateMessage(currentConversationId, messageId);
          set({ isSending: false });
        } catch (error) {
          set({ isSending: false, error: (error as Error).message });
          if (!isSilentError(error)) throw error;
        }
      },

      editMessage: async (messageId: string, newContent: string) => {
        const { currentConversationId, messagesByConversation } = get();
        if (!currentConversationId) return;

        const messages = messagesByConversation.get(currentConversationId) || [];
        const messageIndex = messages.findIndex((m) => m.message_id === messageId);
        if (messageIndex === -1) return;

        // Truncate: keep messages up to and including the edited one, update its content
        const updatedMessages = messages.slice(0, messageIndex + 1).map((m, idx) =>
          idx === messageIndex ? { ...m, content: newContent } : m
        );

        const newMessagesByConversation = new Map(messagesByConversation);
        newMessagesByConversation.set(currentConversationId, updatedMessages);
        set({ messagesByConversation: newMessagesByConversation });

        // Skip temp conversations — backend doesn't know about them yet
        const isTempConversation = currentConversationId.startsWith('temp-');

        // Notify backend about the edit (fire-and-forget — the SSE stream is the real response)
        if (!isTempConversation) {
          chatApi.editMessage(currentConversationId, messageId, newContent).catch(() => {
            // Best-effort: backend edit may fail for temp messages or if the message
            // was created during a temp conversation that hasn't been mapped yet.
            // The resend below will still produce a correct response.
          });
        }

        // Find agent context from the conversation or the original message
        const agentId = messages[messageIndex].metadata?.agent_id
          || messages.find((m) => m.role === 'assistant' && m.metadata?.agent_id)?.metadata?.agent_id;
        const context = messages[messageIndex].metadata?.context;

        // Resend via SSE stream to get a new assistant response
        // _skipUserMessage prevents duplicate user message since we already updated it above
        await get().sendMessage({
          content: newContent,
          agent_id: agentId,
          context,
          _skipUserMessage: true,
        });
      },

      deleteMessage: async (messageId: string) => {
        const { currentConversationId, messagesByConversation } = get();
        if (!currentConversationId) return;

        const messages = messagesByConversation.get(currentConversationId) || [];
        const messageIndex = messages.findIndex((m) => m.message_id === messageId);
        if (messageIndex === -1) return;

        // Optimistic delete - API doesn't support individual message deletion
        const newMessages = messages.filter((m) => m.message_id !== messageId);
        const newMessagesByConversation = new Map(messagesByConversation);
        newMessagesByConversation.set(currentConversationId, newMessages);
        set({ messagesByConversation: newMessagesByConversation });
      },

      // =====================================================================
      // STREAMING ACTIONS
      // =====================================================================

      appendStreamChunk: (chunk: string) => {
        streamingBatcher.content(chunk);
      },

      startStream: (streamId: string) => {
        set((state) => ({
          streaming: {
            ...state.streaming,
            streamId,
          },
        }));
      },

      // 2026-05-10 (Tier 2C) — slices live in their own files.
      //   chatStore.artifacts.ts:
      //     startArtifactStream / appendArtifactChunk / completeArtifact
      //     updateArtifactMetadata / addArtifact / handleArtifactError
      //   chatStore.toolCalls.ts:
      //     addToolCall / updateToolCall / startToolCall / markToolExecuting
      //     endToolCall / appendToolResult / setToolProgress

      // Safety warnings
      addSafetyWarning: (warning) => {
        set((state) => ({
          streaming: {
            ...state.streaming,
            safetyWarnings: [...state.streaming.safetyWarnings, warning],
          },
        }));
      },

      // Token breakdown (from message_delta.usage)
      setTokenBreakdown: (breakdown) => {
        set((state) => ({
          streaming: { ...state.streaming, tokenBreakdown: breakdown },
        }));
      },

      // Orchestration
      setOrchestrationPlan: (phases, complexityScore, summary) => {
        set((state) => ({
          streaming: {
            ...state.streaming,
            orchestration: {
              phases: phases.map(p => ({
                phase_id: p.phase_id,
                phase_type: p.phase_type,
                description: p.description,
                depends_on: p.depends_on,
                status: 'pending' as const,
              })),
              complexity_score: complexityScore,
              plan_summary: summary,
              completed_count: 0,
              total_count: phases.length,
            },
          },
        }));
      },

      updatePhaseStatus: (phaseId, status, durationMs, summary) => {
        set((state) => {
          const orch = state.streaming.orchestration;
          if (!orch) return {};
          const phases = orch.phases.map(p =>
            p.phase_id === phaseId
              ? { ...p, status, ...(durationMs != null && { duration_ms: durationMs }), ...(summary && { summary }) }
              : p
          );
          const completedCount = phases.filter(p => p.status === 'complete' || p.status === 'failed').length;
          return {
            streaming: {
              ...state.streaming,
              orchestration: { ...orch, phases, completed_count: completedCount },
            },
          };
        });
      },

      // Informational events
      setTokenBudgetWarning: (warning) => {
        set((state) => ({
          streaming: { ...state.streaming, tokenBudgetWarning: warning },
        }));
      },

      setProviderSwitch: (notice) => {
        set((state) => ({
          streaming: { ...state.streaming, providerSwitch: notice },
        }));
      },

      // 2026-05-11 — setRoutingAmbiguous kept for type compatibility
      // but the FE never renders the value (founder's "users never
      // pick agents" rule). The setter is a no-op so legacy callers
      // continue to compile; the streaming.routingAmbiguous field
      // stays null forever and the type can be removed in a later
      // cleanup PR alongside the BE telemetry event itself.
      setRoutingAmbiguous: (_ambiguous) => {
        // Intentional no-op. See note above.
      },

      // 2026-05-10 (Tier 2C) — `setToolProgress` lives in
      // `chatStore.toolCalls.ts` alongside the rest of the tool-call
      // lifecycle actions.

      // v4 April 2026 — approval gate (human-in-the-loop)
      setPendingApproval: (approval) => {
        set((state) => ({
          streaming: { ...state.streaming, pendingApproval: approval },
        }));
      },

      // 2026-05-11 — structured-decision choice. Same shape as
      // setPendingApproval but the resume path passes choice_id +
      // selected option_id as message metadata rather than as
      // top-level approval fields.
      setPendingChoice: (choice) => {
        set((state) => ({
          streaming: { ...state.streaming, pendingChoice: choice },
        }));
      },

      /**
       * Submit the user's pick on a pending choice. Sends a new turn
       * with the selected option text as the message body and the
       * choice metadata attached so the backend can branch on it.
       *
       * Mirrors `resumeFromApproval` but for N-way structured choices.
       */
      submitChoice: async (optionId: string, freeformText?: string) => {
        const pending = get().streaming.pendingChoice;
        if (!pending) return;
        // Find the human-readable label for the picked option so the
        // user-facing message reads like the user TYPED the choice.
        const opt = pending.options.find((o) => o.id === optionId);
        const messageBody =
          optionId === '__freeform__' && freeformText
            ? freeformText
            : opt?.label || optionId;

        // 2026-05-11 — a choice ALWAYS continues the existing
        // conversation. Resolve the target conversation explicitly
        // (pending captured it when the event arrived) and fall back
        // to the current one only if pending didn't carry it. Never
        // pass undefined here — sendMessage would mint a new
        // conversation, which is the wrong behaviour: the choice is
        // an answer to a question this conversation already posed.
        const targetConversation =
          pending.conversation_id || get().currentConversationId;
        if (!targetConversation) {
          // Defensive — refuse to send rather than create a stray
          // conversation. Surface the failure so the bug is visible
          // instead of silently losing the user's pick into a new
          // chat thread.
          console.error(
            '[chatStore] submitChoice: no conversation_id available; '
              + 'refusing to send (this would create a new conversation).',
          );
          get().setPendingChoice(null);
          return;
        }

        get().setPendingChoice(null);
        await get().sendMessage({
          content: messageBody,
          conversation_id: targetConversation,
          // Pass structured choice metadata so the backend can
          // branch on choice_id + option_id. The model receives the
          // human-readable user message AND knows which choice
          // this answers.
          choice_response: {
            choice_id: pending.choice_id,
            option_id: optionId,
            freeform_text: optionId === '__freeform__' ? freeformText : undefined,
          },
        });
      },

      /**
       * Resume a paused workflow after the user picks an approval decision.
       *
       * Re-enters the normal SSE loop via sendMessage() with the approval fields
       * set and an empty content string. The backend opens a fresh stream that
       * starts with `approval_resumed`, then the remaining phase events, then
       * the final text and `message_stop`.
       *
       * The decision is persisted into `metadata.approval_history` on the
       * original (paused) message *before* the resume stream starts, because
       * sendMessage resets streaming state — which would otherwise wipe the
       * pendingApproval context needed to locate the right message.
       */
      resumeFromApproval: async (decision, feedback) => {
        const { streaming, currentConversationId, messagesByConversation } = get();
        const pending = streaming.pendingApproval;
        if (!pending) {
          console.warn('[ChatStore] resumeFromApproval called without a pending gate');
          return;
        }

        // Reject the feedback decision without text — keep the card open.
        if (decision === 'feedback' && !feedback?.trim()) {
          notify.error('Please provide feedback text.');
          return;
        }

        // Eagerly persist the decision onto the paused message so the audit
        // trail survives even if the resume stream fails partway through.
        const targetConversation = pending.conversation_id || currentConversationId || undefined;
        if (targetConversation && pending.message_id) {
          const msgs = messagesByConversation.get(targetConversation) || [];
          const updatedMsgs = new Map(messagesByConversation);
          updatedMsgs.set(targetConversation, msgs.map(m =>
            m.message_id === pending.message_id
              ? {
                  ...m,
                  metadata: {
                    ...m.metadata,
                    approval_history: [
                      ...(m.metadata?.approval_history ?? []),
                      {
                        execution_id: pending.execution_id,
                        phase_id: pending.phase_id,
                        summary: pending.summary,
                        decision,
                        feedback: decision === 'feedback' ? feedback : undefined,
                        decided_at: new Date().toISOString(),
                      },
                    ],
                  },
                }
              : m
          ));
          set({ messagesByConversation: updatedMsgs });
        }

        await get().sendMessage({
          content: '',
          conversation_id: targetConversation,
          execution_id: pending.execution_id,
          approval_decision: decision,
          approval_feedback: decision === 'feedback' ? feedback : undefined,
          // Don't create a second user bubble — the decision is not a message.
          _skipUserMessage: true,
        });
      },

      // Agent info from message_start
      setAgentInfo: (info) => {
        set((state) => ({
          streaming: { ...state.streaming, agentInfo: info },
        }));
      },

      // 2026-05-10 (Tier 2C, slice #3) — `finalizeStream` lives in
      // chatStore.persistence.ts.

      cancelStream: async () => {
        const { streaming, currentConversationId, messagesByConversation } = get();
        const streamId = streaming.streamId;
        const messageId = streaming.currentMessageId;
        const partialContent = streaming.streamedContent;

        // Abort client-side connection (idempotent — safe if no active connection)
        abortActiveConnection();
        streamingBatcher.reset();

        // Mark the in-flight assistant message as partial so it shows up in
        // history with an "interrupted" indicator rather than getting silently
        // dropped or stuck on `status: 'streaming'`.
        let nextMessages = messagesByConversation;
        if (currentConversationId && messageId && streaming.isStreaming) {
          const msgs = messagesByConversation.get(currentConversationId) || [];
          nextMessages = new Map(messagesByConversation);
          nextMessages.set(currentConversationId, msgs.map((m) =>
            m.message_id === messageId
              ? {
                  ...m,
                  content: partialContent || m.content,
                  status: 'sent' as const,
                  metadata: {
                    ...m.metadata,
                    partial: true,
                    error: 'You stopped this response.',
                  },
                }
              : m,
          ));
        }

        // Call cancel API if we have a stream ID
        if (streamId) {
          try {
            await chatApi.cancelStream(streamId);
          } catch (error) {
            // Log but don't throw - client already aborted
            console.warn('[ChatStore] Failed to cancel stream on server:', (error as Error).message);
          }
        }

        set({
          messagesByConversation: nextMessages,
          streaming: initialStreamingState,
          isSending: false,
        });
      },

      // ---------------------------------------------------------------------
      // RECOVERY — boot-time reconciliation against backend snapshots.
      //
      // On every assistant turn we save a {stream_id, conversation_id,
      // message_id} breadcrumb to localStorage. If the page reloads (or the
      // tab crashes) mid-turn, the breadcrumb survives. On boot we read it
      // and call GET /v1/chat/completions/{stream_id}/state — backed by an
      // incrementally-persisted Postgres snapshot, so it works even after
      // Redis TTL expiry. We integrate the partial content as an
      // "interrupted" message so the user sees what was saved instead of
      // silently losing the turn.
      // ---------------------------------------------------------------------
      recoverActiveStream: async () => {
        const breadcrumb = readActiveStreamBreadcrumb();
        if (!breadcrumb) return;

        // Clear early: a transient /state failure shouldn't leave the
        // breadcrumb to retry on every boot. If the user wants the missing
        // turn back, they can re-send.
        clearActiveStreamBreadcrumb();

        let snapshot: StreamStateSnapshot;
        try {
          snapshot = await chatApi.getStreamState(breadcrumb.stream_id);
        } catch (err) {
          // 404 → stream id unknown to this tenant (snapshot expired or never
          // existed). Other errors just get logged; user can re-send.
          if (!isSilentError(err)) {
            console.warn('[ChatStore] recoverActiveStream: /state failed:', err);
          }
          return;
        }

        // Completed turns — canonical message is in the messages table; the
        // user will see it when they navigate to the conversation. Nothing
        // to inject locally.
        if (snapshot.status === 'completed') {
          return;
        }

        // Interrupted / streaming — backend has the partial. Inject it as a
        // local message in the conversation's cache so the user sees what was
        // saved when they next open the conversation. Keying on the
        // snapshot's message_id means a later canonical fetch dedupes
        // naturally rather than producing a duplicate row.
        const recoveredMessage: Message = {
          message_id: snapshot.message_id,
          conversation_id: snapshot.conversation_id,
          role: 'assistant',
          content: snapshot.content || '',
          created_at: snapshot.started_at,
          status: 'sent',
          metadata: {
            ...(snapshot.agent_id && { agent_id: snapshot.agent_id }),
            ...(snapshot.model && { model: snapshot.model }),
            partial: true,
            error: 'Connection was lost while this was running.',
            ...(snapshot.tool_calls && snapshot.tool_calls.length > 0 && {
              tool_calls: snapshot.tool_calls.map((tc) => ({
                tool_id: tc.tool_id,
                tool_name: tc.tool_name,
                status: 'completed' as const,
                input: tc.input,
                output: tc.output,
              })),
            }),
          },
        };

        const { messagesByConversation } = get();
        const existing = messagesByConversation.get(snapshot.conversation_id) || [];
        const idx = existing.findIndex((m) => m.message_id === snapshot.message_id);
        const nextMap = new Map(messagesByConversation);
        if (idx >= 0) {
          const merged = [...existing];
          merged[idx] = recoveredMessage;
          nextMap.set(snapshot.conversation_id, merged);
        } else {
          nextMap.set(snapshot.conversation_id, [...existing, recoveredMessage]);
        }
        set({ messagesByConversation: nextMap });

        notify.warning(
          'Your last response was interrupted. The partial output has been saved.',
          {
            action: {
              label: 'Open',
              onClick: () => {
                get().selectConversation(snapshot.conversation_id);
              },
            },
          },
        );
      },

      // Reasoning actions (thinking blocks start implicitly from first thinking_delta)

      appendReasoningChunk: (content) => {
        streamingBatcher.reasoning(content);
      },

      completeReasoning: (fullText) => {
        set((state) => ({
          streaming: {
            ...state.streaming,
            reasoning: {
              ...state.streaming.reasoning,
              isStreaming: false,
              content: fullText || state.streaming.reasoning.content,
              isExpanded: false,
            },
          },
        }));
      },

      toggleReasoningExpanded: () => {
        set((state) => ({
          streaming: {
            ...state.streaming,
            reasoning: {
              ...state.streaming.reasoning,
              isExpanded: !state.streaming.reasoning.isExpanded,
            },
          },
        }));
      },

      // System actions
      setStalled: (isStalled) => {
        set((state) => ({
          streaming: {
            ...state.streaming,
            system: {
              ...state.streaming.system,
              isStalled,
            },
          },
        }));
      },

      setPing: (sequence) => {
        set((state) => ({
          streaming: {
            ...state.streaming,
            system: {
              ...state.streaming.system,
              isStalled: false,
              lastPingSeq: sequence,
            },
          },
        }));
      },

      // =====================================================================
      // STATE ACTIONS
      // =====================================================================

      setError: (error) => set({ error }),

      reset: () => {
        clearRateLimitTimer();
        abortActiveConnection();
        streamingBatcher.reset();
        set(initialState);
      },
    }; },
    { name: 'ChatStore' }
  )
);

// =============================================================================
// SELECTORS
// =============================================================================

export const selectConversation = (conversationId: string) => (state: ChatStore) =>
  state.conversations.get(conversationId);

export const selectCurrentConversation = (state: ChatStore) => {
  if (!state.currentConversationId) return null;
  return state.conversations.get(state.currentConversationId) || null;
};

export const selectConversationMessages = (conversationId: string) => (state: ChatStore) =>
  state.messagesByConversation.get(conversationId) || [];

export const selectCurrentMessages = (state: ChatStore) => {
  if (!state.currentConversationId) return [];
  return state.messagesByConversation.get(state.currentConversationId) || [];
};

// Memoized: only re-sorts when conversations map reference changes
let _lastConversationsRef: Map<string, ChatState['conversations'] extends Map<string, infer V> ? V : never> | null = null;
let _lastConversationsList: ReturnType<typeof Array.from<ChatState['conversations'] extends Map<string, infer V> ? V : never>> = [];
export const selectConversationsList = (state: ChatStore) => {
  if (state.conversations === _lastConversationsRef) return _lastConversationsList;
  _lastConversationsRef = state.conversations;
  _lastConversationsList = Array.from(state.conversations.values()).sort((a, b) => {
    if (a.is_pinned && !b.is_pinned) return -1;
    if (!a.is_pinned && b.is_pinned) return 1;
    return new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime();
  });
  return _lastConversationsList;
};

export const selectIsStreaming = (state: ChatStore) => state.streaming.isStreaming;
export const selectStreamedContent = (state: ChatStore) => state.streaming.streamedContent;
export const selectStreamingConversationId = (state: ChatStore) =>
  state.streaming.isStreaming ? state.currentConversationId : null;

// =============================================================================
// EVENT LISTENERS
// =============================================================================

// Listen for workspace changes
eventBus.on('workspace:changed', () => {
  useChatStore.getState().reset();
});

// Listen for logout
eventBus.on('auth:logout', () => {
  useChatStore.getState().reset();
});
