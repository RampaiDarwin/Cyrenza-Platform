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
import { ApiError } from './errors';
import { getStreamApiUrl } from '@/lib/env';
import { getActiveWorkspaceId } from '@/lib/workspace-context';
import type {
  ChatRequest,
  ChatResponse,
  Conversation,
  ConversationResponse,
  ConversationArtifact,
  ConversationListResponse,
  Message,
  MessageToolCall,
  MessageAttachments,
  PendingUserAction,
} from './types';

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
export interface StreamStateSnapshot {
  stream_id: string;
  conversation_id: string;
  message_id: string;
  agent_id: string | null;
  model: string | null;
  status: 'streaming' | 'completed' | 'interrupted';
  content: string;
  tool_calls: MessageToolCall[] | null;
  thinking_content: string | null;
  started_at: string;
  updated_at: string;
  final_committed_at: string | null;
}

export const chatApi = {
  /**
   * Send a chat message (non-streaming).
   * Prefer the SSE streaming path (getStreamUrl) for production.
   */
  async sendMessage(request: ChatRequest): Promise<ChatResponse> {
    const raw = await post<Record<string, unknown>>('/chat/completions', { ...request, stream: false }, {
      timeout: 120_000,
    });
    // If the backend returns our native ChatResponse shape, pass through.
    if (raw.role || raw.content) {
      return raw as unknown as ChatResponse;
    }
    // Map OpenAI-format response → ChatResponse
    const choices = (raw.choices as Array<{ message: { role: string; content: string } }>) ?? [];
    const msg = choices[0]?.message;
    return {
      id: (raw.id as string) ?? '',
      conversation_id: (raw.conversation_id as string) ?? '',
      role: (msg?.role ?? 'assistant') as ChatResponse['role'],
      content: msg?.content ?? '',
      agent_id: (raw.agent_id as string) ?? undefined,
      created_at: raw.created
        ? new Date((raw.created as number) * 1000).toISOString()
        : new Date().toISOString(),
      metadata: { model: raw.model, usage: raw.usage },
    };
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
    // v4 returns { conversation_id, title, agent_id, messages[], total_messages, created_at, updated_at }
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
      agent_id: m.agent_id as string | undefined,
      agent_name: m.agent_name as string | undefined,
      model: m.model as string | undefined,
      tool_calls: m.tool_calls as MessageToolCall[] | undefined,
      attachments: m.attachments as MessageAttachments | null | undefined,
      thinking_content: (m.thinking_content as string | null) ?? null,
      thinking_tokens: (m.thinking_tokens as number) ?? 0,
      context_manifest: (
        m.context_manifest as Message['context_manifest']
      ) ?? null,
      created_at: (m.created_at as string) || new Date().toISOString(),
      metadata: m.metadata as Record<string, unknown> | undefined,
    }));

    // Parse artifacts from conversation detail
    const rawArtifacts = (raw.artifacts as Array<Record<string, unknown>>) || [];
    const artifacts: ConversationArtifact[] = rawArtifacts.map((a) => ({
      artifact_id: a.artifact_id as string,
      message_id: (a.message_id as string) || null,
      title: (a.title as string) || 'Artifact',
      format: (a.format as string) || 'unknown',
      size_bytes: (a.size_bytes as number) || 0,
      download_url: (a.download_url as string) || null,
      material_state: (a.material_state as ConversationArtifact['material_state']) ?? null,
      created_at: (a.created_at as string) || new Date().toISOString(),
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
        title: (raw.title as string) || '',
        agent_id: raw.agent_id as string | undefined,
        model: raw.model as string | undefined,
        message_count: totalMessages || messages.length,
        created_at: (raw.created_at as string) || new Date().toISOString(),
        updated_at: (raw.updated_at as string) || new Date().toISOString(),
        deal_id: (raw.deal_id as string | null | undefined) ?? null,
        active_professional_context: raw.active_professional_context
          ? raw.active_professional_context as NonNullable<Conversation['active_professional_context']>
          : null,
      },
      messages,
      artifacts,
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
    pageSize = 20
  ): Promise<ConversationListResponse> {
    const offset = (page - 1) * pageSize;
    const wsId = getActiveWorkspaceId();
    const raw = await get<unknown>('/conversations', {
      workspace_id: wsId || undefined,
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
      title: (conv.title as string) || '',
      agent_id: conv.agent_id as string | undefined,
      deal_id: (conv.deal_id as string | null | undefined) ?? null,
      active_professional_context: conv.active_professional_context
        ? conv.active_professional_context as NonNullable<Conversation['active_professional_context']>
        : null,
      message_count: (conv.message_count as number) || 0,
      last_message: conv.last_message as string | undefined,
      created_at: (conv.created_at as string) || new Date().toISOString(),
      updated_at: (conv.updated_at as string) || new Date().toISOString(),
    }));

    const total = Array.isArray(raw) ? items.length : ((raw as Record<string, unknown>).total as number) ?? items.length;
    return { items, total, page, page_size: pageSize, has_more: offset + pageSize < total };
  },

  /**
   * Create a new conversation (local only — backend creates implicitly on first message).
   */
  createConversation(title?: string, agentId?: string): Conversation {
    const tempId = `temp-${Date.now()}-${Math.random().toString(36).slice(2)}`;
    return {
      id: tempId,
      title: title || '',
      agent_id: agentId,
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
    has_more: boolean;
    total_messages: number;
    artifacts: ConversationArtifact[];
    deal_id?: string | null;
    active_professional_context?: Conversation['active_professional_context'];
    pending_user_action: PendingUserAction | null;
  }> {
    const offset = (_page - 1) * _pageSize;
    const result = await this.getConversation(conversationId, _pageSize, offset);
    return {
      messages: result.messages,
      has_more: offset + _pageSize < result.total_messages,
      total_messages: result.total_messages,
      artifacts: result.artifacts,
      deal_id: result.conversation.deal_id ?? null,
      active_professional_context: (
        result.conversation.active_professional_context ?? null
      ),
      pending_user_action: result.pending_user_action,
    };
  },

  /**
   * Fetch the full (un-truncated) output of a persisted tool call.
   * Used by the tool-call card's "Show full" disclosure when the SSE
   * `tool_result` event indicated `full_size_bytes > output.length`.
   *
   * Backend endpoint (shipped April 9, 2026):
   *   GET /v1/conversations/{conversation_id}/messages/{message_id}/tool-results/{tool_use_id}
   *
   * Persistence is capped at 256KB per tool call — anything larger comes
   * back with `truncated: true` and only the first 256KB. Messages
   * persisted BEFORE April 9 have no `result_content` column and return
   * 410 Gone — we surface that as `{ unavailable: true, reason: 'legacy_message' }`.
   */
  async getToolResult(
    conversationId: string,
    messageId: string,
    toolUseId: string
  ): Promise<
    | {
        unavailable: false;
        tool_use_id: string;
        tool_name: string;
        input?: Record<string, unknown>;
        output: string;
        is_error: boolean;
        full_size_bytes: number;
        truncated: boolean;
        execution_time_ms?: number;
      }
    | { unavailable: true; reason: 'legacy_message' }
  > {
    try {
      const raw = await get<Record<string, unknown>>(
        `/conversations/${conversationId}/messages/${messageId}/tool-results/${toolUseId}`
      );
      return {
        unavailable: false,
        tool_use_id: (raw.tool_use_id as string) ?? toolUseId,
        tool_name: (raw.tool_name as string) ?? '',
        input: raw.input as Record<string, unknown> | undefined,
        output: (raw.output as string) ?? '',
        is_error: Boolean(raw.is_error),
        full_size_bytes: (raw.full_size_bytes as number) ?? 0,
        truncated: Boolean(raw.truncated),
        execution_time_ms: raw.execution_time_ms as number | undefined,
      };
    } catch (err: unknown) {
      // 410 Gone = legacy message persisted before the tool-results column shipped
      if (err instanceof ApiError && err.status === 410) {
        return { unavailable: true, reason: 'legacy_message' };
      }
      throw err;
    }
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
