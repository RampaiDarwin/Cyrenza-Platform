/**
 * Cyrenza Chat API (v4)
 *
 * Chat and conversation endpoints.
 *
 * v4 changes:
 *   - Conversations: /conversations (not /chat/conversations)
 *   - Get/Delete: /conversations/{id} (not /chat/{id})
 *   - Pagination: offset/limit (not page/page_size)
 *   - Removed operations are not exposed as callable client methods.
 */

import { get, post, put, del } from './client';
import { getStreamApiUrl } from '@/lib/env';
import { getActiveWorkspaceId } from '@/lib/workspace-context';
import type { ApiSchema } from './contract';
import type {
  ChatRequest,
  ChatResponse,
  Conversation,
  ConversationResponse,
  ConversationListResponse,
  Message,
  MessageAttachments,
  PendingUserAction,
} from './types';

/** Match the BE public metadata boundary; old private execution is not UI data. */
export function publicMessageMetadata(value: unknown): ApiSchema<'AssistantMessageMetadataOut'> {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return {};
  const allowed = new Set(['stop_reason', 'partial', 'recoverable', 'error', 'stale', 'stale_reason', 'safety_warnings', 'duration_ms', 'work_notes']);
  const metadata = Object.fromEntries(Object.entries(value).filter(([key]) => allowed.has(key)));
  if (metadata.error != null && typeof metadata.error !== 'string') {
    metadata.error = 'This response could not be completed.';
  }
  return metadata;
}

// =============================================================================
// STREAM STATE SNAPSHOT
// =============================================================================

/**
 * Snapshot returned by `GET /v1/chat/completions/{stream_id}/state`.
 *
 * `status: "streaming"` — backend is still producing output for this turn.
 * `status: "completed"` — turn finished cleanly; canonical message is in the
 *   `messages` table. `final_committed_at` is set.
 * `status: "interrupted"` — backend detected a client disconnect mid-turn
 *   (or otherwise terminated abnormally). `content` carries whatever was
 *   already streamed before the disconnect; `final_committed_at` may be null.
 *
 * Used for recovery on page reload / mobile background / SSE drop without
 * quick reconnect. Persisted incrementally during the run via the
 * `streaming_message_snapshots` table (backend migration 073), so it
 * survives Redis TTL expiry.
 */
export type StreamStateSnapshot =
  import('./contract').ApiSchema<'AssistantStreamStateOut'>;

export const chatApi = {
  /**
   * Send a chat message (non-streaming).
   * Prefer the SSE streaming path (getStreamUrl) for production.
   */
  async sendMessage(request: ChatRequest): Promise<ChatResponse> {
    return post<ChatResponse>('/chat/completions', { ...request, stream: false }, {
      timeout: 120_000,
    });
  },

  /**
   * Get conversation by ID with paginated messages.
   * v4: GET /conversations/{id}?offset=0&limit=100
   */
  async getConversation(
    conversationId: string,
    limit = 100,
    offset = 0
  ): Promise<ConversationResponse> {
    const raw = await get<Record<string, unknown>>(`/conversations/${conversationId}`, { limit, offset });
    // The public contract returns conversation identity, durable results,
    // user actions and messages. Model and tool execution remain private.
    const convId = (raw.conversation_id ?? raw.id ?? conversationId) as string;
    const totalMessages = (raw.total_messages as number) ?? 0;

    // Normalize messages: v4 uses message_id, frontend expects id
    const rawMessages = (raw.messages as Array<Record<string, unknown>>) || [];
    const messages: Message[] = rawMessages.map((m) => ({
      id: (m.message_id ?? m.id) as string,
      message_id: (m.message_id ?? m.id) as string,
      conversation_id: (m.conversation_id ?? convId) as string,
      role: (m.role as Message['role']) || 'assistant',
      content: (m.content as string) || '',
      results: m.results as Message['results'],
      citations: m.citations as Message['citations'],
      attachments: m.attachments as MessageAttachments | null | undefined,
      created_at: (m.created_at as string) || new Date().toISOString(),
      metadata: publicMessageMetadata(m.metadata),
    }));

    const rawPendingAction = raw.pending_user_action as Record<string, unknown> | null | undefined;
    const pendingUserAction: PendingUserAction | null = rawPendingAction
      ? {
          choice_id: String(rawPendingAction.choice_id || ''),
          prompt_text: String(rawPendingAction.prompt_text || ''),
          options: Array.isArray(rawPendingAction.options)
            ? rawPendingAction.options as PendingUserAction['options']
            : [],
          default_option_id: rawPendingAction.default_option_id
            ? String(rawPendingAction.default_option_id)
            : null,
          allow_freeform: Boolean(rawPendingAction.allow_freeform),
          timeout_seconds: typeof rawPendingAction.timeout_seconds === 'number'
            ? rawPendingAction.timeout_seconds
            : null,
          action_kind: rawPendingAction.action_kind as PendingUserAction['action_kind'],
          reason: rawPendingAction.reason as PendingUserAction['reason'],
          required_document_kinds: Array.isArray(rawPendingAction.required_document_kinds)
            ? rawPendingAction.required_document_kinds.map(String)
            : [],
          accepted_extensions: Array.isArray(rawPendingAction.accepted_extensions)
            ? rawPendingAction.accepted_extensions.map(String)
            : [],
          multiple: rawPendingAction.multiple !== false,
          target: rawPendingAction.target && typeof rawPendingAction.target === 'object'
            ? rawPendingAction.target as Record<string, unknown>
            : {},
          message_id: rawPendingAction.message_id
            ? String(rawPendingAction.message_id)
            : null,
          requested_at: String(rawPendingAction.requested_at || new Date().toISOString()),
        }
      : null;

    return {
      conversation: {
        id: convId,
        is_pinned: raw.is_pinned === true,
        is_archived: raw.is_archived === true,
        title: (raw.title as string) || '',
        message_count: totalMessages || messages.length,
        created_at: (raw.created_at as string) || new Date().toISOString(),
        updated_at: (raw.updated_at as string) || new Date().toISOString(),
        deal_id: (raw.deal_id as string | null | undefined) ?? null,
        collection_id: (raw.collection_id as string | null | undefined) ?? null,
        tabular_id: (raw.tabular_id as string | null | undefined) ?? null,
      },
      messages,
      pending_user_action: pendingUserAction,
      total_messages: totalMessages || messages.length,
    };
  },

  /**
   * List all conversations.
   * v4: GET /conversations?workspace_id=...&limit=50&offset=0
   * Returns flat ConversationSummary[] (not paginated wrapper).
   */
  async listConversations(
    page = 1,
    pageSize = 20,
    context?: { workspace_id?: string; deal_id?: string; collection_id?: string; tabular_id?: string; include_archived?: boolean },
  ): Promise<ConversationListResponse> {
    const offset = (page - 1) * pageSize;
    const wsId = getActiveWorkspaceId();
    const raw = await get<unknown>('/conversations', {
      workspace_id: context?.workspace_id || wsId || undefined,
      deal_id: context?.deal_id,
      collection_id: context?.collection_id,
      tabular_id: context?.tabular_id,
      include_archived: context?.include_archived || undefined,
      limit: pageSize,
      offset,
    });

    // v4 may return a flat array or a wrapped response
    let rawItems: Array<Record<string, unknown>>;
    if (Array.isArray(raw)) {
      rawItems = raw;
    } else {
      const obj = raw as Record<string, unknown>;
      rawItems = (obj.conversations ?? obj.items ?? []) as Array<Record<string, unknown>>;
    }

    const items: Conversation[] = rawItems.map((conv) => ({
      id: (conv.conversation_id ?? conv.id) as string,
      is_pinned: conv.is_pinned === true,
      is_archived: conv.is_archived === true,
      title: (conv.title as string) || '',
      deal_id: (conv.deal_id as string | null | undefined) ?? null,
      collection_id: (conv.collection_id as string | null | undefined) ?? null,
      tabular_id: (conv.tabular_id as string | null | undefined) ?? null,
      message_count: (conv.message_count as number) || 0,
      last_message: conv.last_message as string | undefined,
      created_at: (conv.created_at as string) || new Date().toISOString(),
      updated_at: (conv.updated_at as string) || new Date().toISOString(),
    }));

    const total = Array.isArray(raw) ? items.length : ((raw as Record<string, unknown>).total as number) ?? items.length;
    return { items, total, page, page_size: pageSize, has_more: Array.isArray(raw) ? items.length === pageSize : offset + pageSize < total };
  },

  /**
   * Create a new conversation (local only — backend creates implicitly on first message).
   */
  createConversation(title?: string): Conversation {
    const tempId = `temp-${Date.now()}-${Math.random().toString(36).slice(2)}`;
    return {
      id: tempId,
      title: title || '',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      message_count: 0,
    };
  },

  /**
   * Update conversation title.
   * v4: Not available — local-only operation.
   */
  async updateConversation(conversationId: string, title: string): Promise<{ conversation_id: string; title: string; previous_title: string }> {
    return put(`/conversations/${conversationId}/title`, { title });
  },

  /**
   * Delete a conversation.
   * v4: DELETE /conversations/{id}
   */
  async deleteConversation(conversationId: string): Promise<void> {
    return del(`/conversations/${conversationId}`);
  },

  async pinConversation(conversationId: string, isPinned: boolean): Promise<ApiSchema<'ConversationPinState'>> {
    return put(`/conversations/${conversationId}/pin`, { is_pinned: isPinned });
  },

  async restoreConversation(conversationId: string): Promise<void> {
    return post(`/conversations/${conversationId}/restore`, {});
  },

  /**
   * Get messages for a conversation with pagination.
   * v4: GET /conversations/{id}?offset=...&limit=...
   */
  async getMessages(
    conversationId: string,
    _page = 1,
    _pageSize = 100
  ): Promise<{
    messages: Message[];
    conversation?: Conversation;
    has_more: boolean;
    total_messages: number;
    deal_id?: string | null;
    collection_id?: string | null;
    tabular_id?: string | null;
    is_pinned?: boolean;
    is_archived?: boolean;
    pending_user_action: PendingUserAction | null;
  }> {
    const offset = (_page - 1) * _pageSize;
    const result = await this.getConversation(conversationId, _pageSize, offset);
    return {
      messages: result.messages,
      conversation: result.conversation,
      has_more: offset + _pageSize < result.total_messages,
      total_messages: result.total_messages,
      deal_id: result.conversation.deal_id ?? null,
      collection_id: result.conversation.collection_id ?? null,
      tabular_id: result.conversation.tabular_id ?? null,
      is_pinned: result.conversation.is_pinned ?? false,
      is_archived: result.conversation.is_archived ?? false,
      pending_user_action: result.pending_user_action,
    };
  },

  /**
   * Get streaming URL for SSE chat completions.
   * Endpoint: POST /v1/chat/completions (SSE)
   */
  getStreamUrl(): string {
    return `${getStreamApiUrl()}/v1/chat/completions`;
  },

  /**
   * Get resume URL for an in-flight SSE stream. The caller passes
   * `Last-Event-ID` so the server replays buffered events from that point.
   * Endpoint: GET /v1/chat/completions/{stream_id}/resume (SSE)
   */
  getResumeStreamUrl(streamId: string): string {
    return `${getStreamApiUrl()}/v1/chat/completions/${encodeURIComponent(streamId)}/resume`;
  },

  /** Stop execution explicitly; closing the SSE connection only detaches. */
  async cancelStream(streamId: string): Promise<void> {
    await post<void>(`/chat/completions/${encodeURIComponent(streamId)}/cancel`);
  },

  /**
   * Fetch a JSON snapshot of an in-flight or recently-completed stream.
   * Used for recovery paths where SSE reconnect is impractical (page reload,
   * mobile background, lost SSE without quick reconnect intent).
   *
   * Endpoint: GET /v1/chat/completions/{stream_id}/state
   *
   * Returns 404 if stream_id is unknown OR belongs to a different tenant
   * (existence-probing defense — backend doesn't leak cross-tenant ids).
   */
  async getStreamState(streamId: string): Promise<StreamStateSnapshot> {
    return get<StreamStateSnapshot>(
      `/chat/completions/${encodeURIComponent(streamId)}/state`,
    );
  },

};
