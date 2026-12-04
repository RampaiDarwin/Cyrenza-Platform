import { useMemo } from 'react';
import { useChatStore } from '@/stores';
import { useFlatConversations } from './useChatConversations';

/** Share persisted history and live title updates between the sidebar and page. */
export function useConversationHistory(includeArchived = false, collectionId?: string, enabled = true) {
  const query = useFlatConversations(includeArchived, collectionId, enabled);
  const localConversations = useChatStore((state) => state.conversations);
  const conversations = useMemo(() => {
    const saved = query.conversations.map((conversation) => {
      const local = localConversations.get(conversation.id);
      return {
        id: conversation.id,
        deal_id: local?.deal_id ?? conversation.deal_id ?? null,
        collection_id: local?.collection_id ?? conversation.collection_id ?? null,
        title: local?.title || conversation.title,
        created_at: conversation.created_at,
        updated_at: local?.updated_at || conversation.updated_at,
        is_pinned: conversation.is_pinned ?? local?.is_pinned ?? false,
        is_archived: conversation.is_archived ?? local?.is_archived ?? false,
        last_message: conversation.last_message,
      };
    });
    const savedIds = new Set(saved.map((conversation) => conversation.id));
    const localOnly = Array.from(localConversations.values())
      .filter((conversation) => conversation.id && !conversation.id.startsWith('temp-') && !savedIds.has(conversation.id))
      .map((conversation) => ({
        id: conversation.id,
        deal_id: conversation.deal_id ?? null,
        collection_id: conversation.collection_id ?? null,
        title: conversation.title,
        created_at: conversation.created_at,
        updated_at: conversation.updated_at,
        is_pinned: conversation.is_pinned,
        is_archived: conversation.is_archived ?? false,
        last_message: conversation.metadata?.last_message_preview,
      }));
    return [...localOnly, ...saved].filter((conversation) => (!collectionId || conversation.collection_id === collectionId) && (includeArchived || !conversation.is_archived)).sort((left, right) => Number(Boolean(right.is_pinned)) - Number(Boolean(left.is_pinned))
      || Date.parse(right.updated_at) - Date.parse(left.updated_at));
  }, [query.conversations, localConversations, includeArchived, collectionId]);

  return { ...query, conversations };
}
