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
import { assistantPresentationsFromResults } from '@/lib/streaming/types';
import { eventBus } from '@/lib/eventBus';
import { getActiveWorkspaceId } from '@/lib/workspace-context';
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
import { ApiError, isSilentError, RateLimitError } from '@/lib/api/errors';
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
  eventBus.emit('chat:open_doc_panel', { ...args, sourceConversationId: useChatStore.getState().currentConversationId || undefined });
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

function setActiveConnection(
  connection: StreamConnection | null,
  options?: { clearBreadcrumb?: boolean },
) {
  // A missing connection is not proof that the server-side turn ended. Page
  // reloads, mobile backgrounding, and network loss all tear down the local
  // reader. Only an authoritative terminal SSE event may clear recovery.
  if (connection === null && options?.clearBreadcrumb) {
    clearActiveStreamBreadcrumb();
  }
  _activeConnection = connection;
}

function abortActiveConnection(options?: { preserveBreadcrumb?: boolean }): boolean {
  if (!_activeConnection) {
    if (!options?.preserveBreadcrumb) clearActiveStreamBreadcrumb();
    return false;
  }
  try {
    _activeConnection.abort();
  } catch (err) {
    console.warn('[ChatStore] abortActiveConnection: connection.abort() threw', err);
  }
  _activeConnection = null;
  if (!options?.preserveBreadcrumb) clearActiveStreamBreadcrumb();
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

const ACTIVE_STREAM_KEY = 'cyrenza_active_streams';
let _activeBreadcrumbWorkspaceId: string | null = null;

export interface ActiveStreamBreadcrumb {
  stream_id: string;
  conversation_id: string;
  message_id: string;
  workspace_id: string;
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

function readActiveStreamRegistry(): Record<string, ActiveStreamBreadcrumb> {
  const storage = safeStorage();
  if (!storage) return {};
  try {
    const raw = storage.getItem(ACTIVE_STREAM_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as Record<string, ActiveStreamBreadcrumb>;
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

function setActiveStreamBreadcrumb(crumb: ActiveStreamBreadcrumb): void {
  const storage = safeStorage();
  if (!storage) return;
  try {
    const registry = readActiveStreamRegistry();
    registry[crumb.workspace_id] = crumb;
    storage.setItem(ACTIVE_STREAM_KEY, JSON.stringify(registry));
    _activeBreadcrumbWorkspaceId = crumb.workspace_id;
  } catch (err) {
    console.warn('[ChatStore] Failed to write active stream breadcrumb:', err);
  }
}

function clearActiveStreamBreadcrumb(workspaceId?: string | null): void {
  const storage = safeStorage();
  if (!storage) return;
  try {
    const target = workspaceId || _activeBreadcrumbWorkspaceId || getActiveWorkspaceId();
    if (!target) return;
    const registry = readActiveStreamRegistry();
    delete registry[target];
    if (Object.keys(registry).length > 0) {
      storage.setItem(ACTIVE_STREAM_KEY, JSON.stringify(registry));
    } else {
      storage.removeItem(ACTIVE_STREAM_KEY);
    }
    if (_activeBreadcrumbWorkspaceId === target) _activeBreadcrumbWorkspaceId = null;
  } catch {
    /* silent — clearing is best-effort */
  }
}

function readActiveStreamBreadcrumb(workspaceId: string): ActiveStreamBreadcrumb | null {
  const parsed = readActiveStreamRegistry()[workspaceId];
  if (
    !parsed?.stream_id
    || !parsed?.conversation_id
    || !parsed?.message_id
    || parsed.workspace_id !== workspaceId
  ) return null;
  return parsed;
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
            eventBus.emit('chat:artifact_content', { artifact_id: artifact.artifact_id, content: artifact.content });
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
  composerDrafts: new Map(),
  conversations: new Map(),
  currentConversationId: null,
  messagesByConversation: new Map(),
  streaming: initialStreamingState,
  isLoading: false,
  isSending: false,
  error: null,
  hasMoreConversations: true,
  conversationsPage: 0,
  conversationsPageSize: 20,
  rateLimitRetryAfter: null,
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
      const persistenceSlice = createPersistenceSlice(set, get, () => {
        abortActiveConnection();
        streamingBatcher.reset();
        clearActiveStreamBreadcrumb();
      });

      return {
      ...initialState,
      setComposerDraft: (conversationId, value) => set((state) => {
        const drafts = new Map(state.composerDrafts);
        const key = conversationId || '__new__';
        if (value) drafts.set(key, value); else drafts.delete(key);
        return { composerDrafts: drafts };
      }),
      ...artifactsSlice,
      ...toolCallsSlice,
      ...persistenceSlice,

      // =====================================================================
      // CONVERSATION ACTIONS
      // =====================================================================

      fetchConversations: async (limit = 20) => {
        set({ isLoading: true, error: null });
        const requestedWorkspace = getActiveWorkspaceId();

        try {
          const response = await chatApi.listConversations(1, limit);
          if (getActiveWorkspaceId() !== requestedWorkspace) return;

          const conversations = new Map(get().conversations);
          const messagesByConversation = new Map(get().messagesByConversation);

          response.items.forEach((conv) => {
            const conversation: Conversation = {
              id: conv.id,
              title: stripMarkdownForTitle(conv.title || ''),
              deal_id: conv.deal_id ?? null,
              collection_id: conv.collection_id ?? null,
              tabular_id: conv.tabular_id ?? null,
              messages: [],
              created_at: conv.created_at,
              updated_at: conv.updated_at,
              is_pinned: conv.is_pinned ?? false,
              is_archived: conv.is_archived ?? false,
              metadata: { total_messages: conv.message_count },
            };
            conversations.set(conv.id, conversation);
            if (!messagesByConversation.has(conv.id)) messagesByConversation.set(conv.id, []);
          });

          set({
            conversations,
            messagesByConversation,
            isLoading: false,
            hasMoreConversations: response.has_more,
            conversationsPage: 1,
            conversationsPageSize: limit,
          });
        } catch (error) {
          if (getActiveWorkspaceId() !== requestedWorkspace) return;
          if (!isSilentError(error)) console.warn('Failed to fetch conversations - server may be unavailable:', (error as Error).message);
          set({ isLoading: false, error: (error as Error).message });
          // Don't throw - gracefully handle missing server
        }
      },

      fetchMoreConversations: async () => {
        const { hasMoreConversations, isLoading, conversationsPage, conversationsPageSize } = get();
        if (!hasMoreConversations || isLoading) return;

        set({ isLoading: true });
        const requestedWorkspace = getActiveWorkspaceId();

        try {
          // Targeted table/history opens add cached conversations, not pages.
          const currentPage = conversationsPage + 1;
          const response = await chatApi.listConversations(currentPage, conversationsPageSize);
          if (getActiveWorkspaceId() !== requestedWorkspace) return;

          const { conversations, messagesByConversation } = get();
          const newConversations = new Map(conversations);
          const newMessagesByConversation = new Map(messagesByConversation);

          response.items.forEach((conv) => {
            const conversation: Conversation = {
              id: conv.id,
              title: stripMarkdownForTitle(conv.title || ''),
              deal_id: conv.deal_id ?? null,
              collection_id: conv.collection_id ?? null,
              tabular_id: conv.tabular_id ?? null,
              messages: [],
              created_at: conv.created_at,
              updated_at: conv.updated_at,
              is_pinned: conv.is_pinned ?? false,
              is_archived: conv.is_archived ?? false,
              metadata: { total_messages: conv.message_count },
            };
            newConversations.set(conv.id, conversation);
            if (!newMessagesByConversation.has(conv.id)) newMessagesByConversation.set(conv.id, []);
          });

          set({
            conversations: newConversations,
            messagesByConversation: newMessagesByConversation,
            isLoading: false,
            hasMoreConversations: response.has_more,
            conversationsPage: currentPage,
          });
        } catch (error) {
          if (getActiveWorkspaceId() !== requestedWorkspace) return;
          set({ isLoading: false, error: (error as Error).message });
        }
      },

      createConversation: (title?: string, context?: { collection_id?: string | null; deal_id?: string | null }) => {
        // Create a local temporary conversation ID
        // Real conversation is created by backend when first message is sent
        // Don't add to sidebar until first message - backend will provide real ID and title
        const tempConversation = chatApi.createConversation(title);

        const { messagesByConversation } = get();
        const newMessagesByConversation = new Map(messagesByConversation);

        // Only track messages for temp conversation, don't add to conversations map (sidebar)
        newMessagesByConversation.set(tempConversation.id, []);

        set((state) => ({
          ...(context ? { conversations: new Map(state.conversations).set(tempConversation.id, {
            ...tempConversation, ...context, messages: [], is_pinned: false,
          }) } : {}),
          messagesByConversation: newMessagesByConversation,
        }));

        // A fresh draft is a conversation switch too. Reuse the same delivery
        // teardown/recovery path; never cancel the entrusted backend work.
        get().selectConversation(tempConversation.id);

        return tempConversation.id;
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
          const aborted = abortActiveConnection({ preserveBreadcrumb: true });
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
                      error: 'The response may still be working. Reopen it to retrieve the latest result.',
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
          });

          if (aborted) {
            console.info('[ChatStore] Aborted in-flight stream — conversation switched');
          }
        } else {
          set((state) => ({
            currentConversationId: conversationId,
            streaming: { ...state.streaming, pendingChoice: null },
          }));
        }

        if (conversationId) {
          // Always refetch from backend for real conversations to get persisted
          // assistant messages. Temp conversations only exist locally.
          const isTempConversation = conversationId.startsWith('temp-');
          if (!isTempConversation) {
            const pending = readActiveStreamBreadcrumb(getActiveWorkspaceId() || '');
            if (pending?.conversation_id === conversationId) {
              void get().recoverActiveStream();
            } else {
              get().fetchMessages(conversationId);
            }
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

        set((state) => ({
          conversations: newConversations,
          messagesByConversation: newMessagesByConversation,
          currentConversationId:
            currentConversationId === conversationId ? null : currentConversationId,
          ...(currentConversationId === conversationId
            ? { streaming: { ...state.streaming, pendingChoice: null } }
            : {}),
        }));

        // Remove from React Query cache immediately (no refetch yet)
        eventBus.emit('chat:conversation_deleted', { conversationId });

        try {
          await chatApi.deleteConversation(conversationId);
          // Refetch only after server confirms deletion
          eventBus.emit('chat:conversation_deleted_confirmed', {});
        } catch (error) {
          // Rollback
          set({ conversations, messagesByConversation, currentConversationId });
          throw error;
        }
      },

      updateConversationTitle: async (conversationId: string, title: string) => {
        const { conversations } = get();
        const conversation = conversations.get(conversationId);

        // History can contain a persisted conversation that has never been
        // opened locally. Still save its title even without a local cache row.
        if (conversation) {
          const newConversations = new Map(conversations);
          newConversations.set(conversationId, { ...conversation, title });
          set({ conversations: newConversations });
        }

        try {
          await chatApi.updateConversation(conversationId, title);
        } catch (error) {
          // Rollback
          set({ conversations });
          throw error;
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
        const workspaceId = getActiveWorkspaceId();
        // Saved history can include conversations not opened in this browser.
        // Always persist the preference; update any local cache after success.
        const result = await chatApi.pinConversation(conversationId, isPinned);
        if (workspaceId !== getActiveWorkspaceId()) return;
        const conversation = get().conversations.get(conversationId);
        if (conversation) {
          const conversations = new Map(get().conversations);
          conversations.set(conversationId, { ...conversation, is_pinned: result.is_pinned });
          set({ conversations });
        }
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
          if (conversationId === currentConversationId) {
            await get().cancelStream();
            if (get().streaming.isStreaming) return;
          }
          const prevMessageId = streaming.currentMessageId;
          const prevPartial = streaming.streamedContent;
          const prevConvId = currentConversationId;

          abortActiveConnection({ preserveBreadcrumb: conversationId !== currentConversationId });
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
                      error: conversationId === currentConversationId
                        ? 'You stopped this response before sending a new instruction.'
                        : 'The response may still be working. Reopen it to retrieve the latest result.',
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
            },
          });

          // Add placeholder assistant message
          const assistantMessage: Message = {
            message_id: assistantMessageId,
            render_key: assistantMessageId,
            conversation_id: conversationId,
            role: 'assistant',
            content: '',
            created_at: new Date().toISOString(),
            status: 'streaming',
            metadata: {},
          };

          const currentMessages = get().messagesByConversation.get(conversationId) || [];
          const updatedMessages = new Map(get().messagesByConversation);
          updatedMessages.set(conversationId, [...currentMessages, assistantMessage]);
          set({ messagesByConversation: updatedMessages });

          // Use streamChat from streaming module with ALL handlers
          const abortController = new AbortController();
          
          // Build request body matching v4 ChatCompletionsRequest schema
          const streamBody: Record<string, unknown> = {
            message: request.content,
            workspace_id: getActiveWorkspaceId() || '',
            stream: true,
          };
          
          if (request.deal_id) {
            streamBody.deal_id = request.deal_id;
          }
          const effectiveCollectionId = request.collection_id || get().conversations.get(conversationId)?.collection_id;
          if (effectiveCollectionId) {
            streamBody.collection_id = effectiveCollectionId;
          }
          if (request.tabular_context !== undefined) {
            streamBody.tabular_context = request.tabular_context;
          }
          if (request.choice_response) {
            streamBody.choice_response = request.choice_response;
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
          for (const msg of effectiveCollectionId ? [] : conversationMessages) {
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

          // Product handlers consume only the bounded public Assistant
          // protocol. Error/reconnect handling remains inline because it
          // self-references streamOptions for Last-Event-ID recovery.
          const extractedHandlers = createStreamHandlers(set, get, {
            conversationId,
            assistantMessageId,
            isTempConversation,
            request,
            setActiveConnection,
            setActiveStreamBreadcrumb,
            flushBatcher: () => streamingBatcher.flushSync(),
          });

          let streamConversationId = conversationId;
          const streamOptions: SSEClientOptions = {
            url: chatApi.getStreamUrl(),
            body: streamBody,
            ...extractedHandlers,
            onStreamId: (streamId) => get().startStream(streamId),
            onMessageStart: (event) => {
              streamConversationId = event.message.conversation_id || streamConversationId;
              extractedHandlers.onMessageStart?.(event);
            },


            // === error / stream_error ===
            onError: (error) => {
              if (error.error_code === 'ACCESS_REVOKED') {
                get().removeUnavailableConversation(streamConversationId);
                return;
              }
              // Auto-resume: try one Last-Event-ID replay before treating
              // this as terminal. The backend buffers events in Redis and
              // snapshots to Postgres, so a brief network drop can recover
              // without losing content. Rate limits are handled separately;
              // partial-content failures finish on the existing stream.
              const isRateLimitErr =
                error.error_code === 'RATE_LIMITED' ||
                error.error_code === 'RATE_LIMIT_EXCEEDED';
              const isServerEvent = Boolean(error.stream_id) && error.stream_id === get().streaming.streamId;
              if (
                error.recoverable === true &&
                !isServerEvent &&
                !error.partial_content &&
                !get().streaming.resumeAttempted &&
                !isRateLimitErr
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

              const errorCode = error.error_code || 'STREAM_ERROR';
              const rawMessage = error.error_message || 'Stream error';
              console.error(`[ChatStore] Stream error: code=${errorCode} msg="${rawMessage}" recoverable=${error.recoverable} partial=${error.partial_content}`, error.details || '');

              const errorMsg = humanizeStreamError(rawMessage, errorCode);

              // A public message_stop follows partial errors and finalizes the
              // response. Keep the current content until then.
              if (error.partial_content || isServerEvent) {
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

        const context = messages[messageIndex].metadata?.context;

        // Resend via SSE stream to get a new assistant response
        // _skipUserMessage prevents duplicate user message since we already updated it above
        await get().sendMessage({
          content: newContent,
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
          pending.action_kind === 'upload'
            ? 'Attached the requested evidence.'
            : optionId === '__freeform__' && freeformText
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
        try {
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
              freeform_text: freeformText,
            },
          });
        } catch (error) {
          get().setPendingChoice(pending);
          throw error;
        }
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
        const requestedStreamId = get().streaming.streamId;
        if (get().streaming.isStreaming) {
          if (!requestedStreamId) {
            notify.error('The response is still connecting. Try Stop again in a moment.');
            return;
          }
          try {
            await chatApi.cancelStream(requestedStreamId);
          } catch {
            // Do not claim cancellation or discard recovery when the server
            // has not acknowledged it. The professional can retry Stop.
            notify.error('The stop request could not be confirmed. The response may still be working.');
            return;
          }
          if (get().streaming.streamId !== requestedStreamId) return;
        }
        const { streaming, currentConversationId, messagesByConversation } = get();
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
        if (get().streaming.isStreaming) return;
        const workspaceId = getActiveWorkspaceId();
        if (!workspaceId) return;
        const initialConversationId = get().currentConversationId;
        const recoveryStillCurrent = () => getActiveWorkspaceId() === workspaceId
          && get().currentConversationId === initialConversationId
          && !get().streaming.isStreaming;
        const breadcrumb = readActiveStreamBreadcrumb(workspaceId);
        if (!breadcrumb) return;

        let snapshot: StreamStateSnapshot | null = null;
        const retryDelays = [0, 250, 1000];
        for (const delay of retryDelays) {
          if (delay) await new Promise((resolve) => window.setTimeout(resolve, delay));
          try {
            snapshot = await chatApi.getStreamState(breadcrumb.stream_id);
            if (!recoveryStillCurrent()) return;
            if (snapshot.status !== 'streaming') break;
          } catch (err) {
            if (!recoveryStillCurrent()) return;
            const status = err instanceof ApiError
              ? err.status
              : (err && typeof err === 'object' && 'status' in err
                ? Number((err as { status?: unknown }).status)
                : undefined);
            if (status === 403 || status === 404) {
              clearActiveStreamBreadcrumb(workspaceId);
              get().removeUnavailableConversation(breadcrumb.conversation_id);
              return;
            }
            if (!isSilentError(err)) {
              console.warn('[ChatStore] recoverActiveStream: /state failed:', err);
            }
          }
        }

        if (!recoveryStillCurrent()) return;
        if (!snapshot) {
          notify.warning('Cyrenza could not reconnect yet. Your response remains recoverable.');
          return;
        }

        // Rehydrate the canonical conversation before reconciling the turn.
        // This restores its title, optimistic user message, and any completed
        // assistant row rather than leaving a recovered message orphaned from
        // conversation history.
        await get().fetchConversations();
        await get().fetchMessages(snapshot.conversation_id);
        if (!recoveryStillCurrent()) return;
        if (!get().messagesByConversation.has(snapshot.conversation_id)) return;

        const showInterruptedResult = (state: StreamStateSnapshot) => {
          if (!state.content) return;
          const presentations = assistantPresentationsFromResults(state.results);
          const recoveredMessage: Message = {
            message_id: state.message_id,
            conversation_id: state.conversation_id,
            role: 'assistant', content: state.content,
            created_at: state.started_at, status: 'failed',
            metadata: {
              partial: true,
              error: 'Connection was lost while this was running.',
              ...(state.metadata?.duration_ms != null && { duration_ms: state.metadata.duration_ms }),
              ...(state.metadata?.work_notes && { work_notes: state.metadata.work_notes }),
              ...(presentations.length > 0 && { presentations }),
            },
          };
          const messages = new Map(get().messagesByConversation);
          const existing = messages.get(state.conversation_id) || [];
          const index = existing.findIndex((message) => message.message_id === state.message_id);
          if (index >= 0) {
            const updated = [...existing];
            updated[index] = recoveredMessage;
            messages.set(state.conversation_id, updated);
          } else messages.set(state.conversation_id, [...existing, recoveredMessage]);
          set({ messagesByConversation: messages });
        };

        if (snapshot.status === 'completed') {
          clearActiveStreamBreadcrumb(workspaceId);
          get().selectConversation(snapshot.conversation_id);
          return;
        }

        if (snapshot.status === 'streaming') {
          // Reuse the live handlers and replay from the beginning. Do not
          // append replay text to the snapshot, invent a stopped state, or
          // resubmit the instruction (which could duplicate its effects).
          set({
            currentConversationId: snapshot.conversation_id,
            isSending: true,
            streaming: {
              ...initialStreamingState, isStreaming: true,
              streamId: snapshot.stream_id,
              currentMessageId: snapshot.message_id,
              serverMessageId: snapshot.message_id,
              streamStartedAt: Date.parse(snapshot.started_at),
            },
          });
          const messages = new Map(get().messagesByConversation);
          const existing = messages.get(snapshot.conversation_id) || [];
          const placeholder: Message = {
            message_id: snapshot.message_id, conversation_id: snapshot.conversation_id,
            role: 'assistant', content: '', created_at: snapshot.started_at,
            status: 'streaming', metadata: {},
          };
          messages.set(snapshot.conversation_id, [
            ...existing.filter((message) => message.message_id !== snapshot.message_id), placeholder,
          ]);
          set({ messagesByConversation: messages });
          streamingBatcher.reset();
          const handlers = createStreamHandlers(set, get, {
            conversationId: snapshot.conversation_id, assistantMessageId: snapshot.message_id,
            isTempConversation: false,
            request: { content: breadcrumb.user_message || '', conversation_id: snapshot.conversation_id },
            setActiveConnection, setActiveStreamBreadcrumb,
            flushBatcher: () => streamingBatcher.flushSync(),
          });
          const recoveredConversationId = snapshot.conversation_id;
          const recoveredStreamId = snapshot.stream_id;
          let reconcileTimer: number | null = null;
          let stopped = false;
          const stopReconciliation = () => {
            stopped = true;
            if (reconcileTimer !== null) window.clearTimeout(reconcileTimer);
          };
          const stillAttached = () => !stopped
            && getActiveWorkspaceId() === workspaceId
            && get().currentConversationId === recoveredConversationId
            && get().streaming.streamId === recoveredStreamId
            && get().streaming.isStreaming;
          // A restarted producer can commit the canonical result before an
          // attached SSE reader receives its final frame. Reconcile from the
          // existing durable snapshot while this recovered turn is open.
          const reconcile = async () => {
            if (!stillAttached()) return;
            try {
              const latest = await chatApi.getStreamState(recoveredStreamId);
              if (!stillAttached()) return;
              if (latest.status === 'completed') {
                stopReconciliation();
                connection.abort();
                setActiveConnection(null, { clearBreadcrumb: true });
                set({ streaming: initialStreamingState, isSending: false });
                await get().fetchMessages(recoveredConversationId);
                return;
              }
              if (latest.status === 'interrupted') {
                stopReconciliation();
                connection.abort();
                setActiveConnection(null);
                set({ streaming: initialStreamingState, isSending: false });
                await get().fetchMessages(recoveredConversationId);
                if (getActiveWorkspaceId() === workspaceId && get().currentConversationId === recoveredConversationId) {
                  showInterruptedResult(latest);
                  clearActiveStreamBreadcrumb(workspaceId);
                }
                notify.warning('This response was interrupted. Saved work remains available.');
                return;
              }
            } catch (error) {
              if (!stillAttached()) return;
              if (error instanceof ApiError && [401, 403, 404].includes(error.status || 0)) {
                stopReconciliation();
                connection.abort();
                get().removeUnavailableConversation(recoveredConversationId);
                return;
              }
            }
            if (stillAttached()) reconcileTimer = window.setTimeout(() => void reconcile(), 5_000);
          };
          const connection = streamChat({
            ...handlers, method: 'GET', url: chatApi.getResumeStreamUrl(snapshot.stream_id),
            onMessageStop: (event) => {
              if (stopped) return;
              stopReconciliation();
              handlers.onMessageStop?.(event);
            },
            onError: (error) => {
              if (stopped) return;
              if (error.error_code === 'ACCESS_REVOKED') {
                stopReconciliation();
                get().removeUnavailableConversation(recoveredConversationId);
                return;
              }
              if (get().currentConversationId !== recoveredConversationId) return;
              if (error.recoverable) {
                // The SSE reader can fail while the restarted assignment is
                // still owned by the backend. Keep the bounded state check
                // until it yields a durable terminal result.
                setActiveConnection(null);
                set((state) => ({ streaming: { ...state.streaming,
                  system: { ...state.streaming.system, isStalled: true } } }));
                notify.warning('The connection was interrupted. Saved work will appear when the response finishes.');
                return;
              }
              stopReconciliation();
              set({ streaming: initialStreamingState, isSending: false });
              setActiveConnection(null);
              void get().fetchMessages(recoveredConversationId);
              notify.warning('The live connection could not be restored. Saved work remains available.');
            },
          });
          setActiveConnection(connection);
          reconcileTimer = window.setTimeout(() => void reconcile(), 5_000);
          return;
        }

        // Interrupted — preserve the partial and its public results without
        // inventing a completed Assistant turn.
        showInterruptedResult(snapshot);
        clearActiveStreamBreadcrumb(workspaceId);
        get().selectConversation(snapshot.conversation_id);

        notify.warning(snapshot.content
          ? 'Your last response was interrupted. The partial output has been saved.'
          : 'Your last response was interrupted before Cyrenza produced an answer. Your instruction has been saved.');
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

      reset: (options) => {
        clearRateLimitTimer();
        abortActiveConnection({
          preserveBreadcrumb: options?.preserveStreamRecovery === true,
        });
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
  useChatStore.getState().reset({ preserveStreamRecovery: true });
});

// Listen for logout
eventBus.on('auth:logout', () => {
  useChatStore.getState().reset();
});
