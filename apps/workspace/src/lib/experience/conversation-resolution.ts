import { chatApi } from '@/lib/api/chat';
import type { Conversation, Message } from '@/lib/api/types';
import type { AssistantDealContext } from './assistant-context';

function containsTable(messages: Message[], tableId: string): boolean {
  return messages.some((message) => message.results?.some((result) =>
    result.presentation?.reference?.kind === 'tabular' && result.presentation.reference.id === tableId));
}

/** Restore an authorized identity; an invalid origin is never substituted. */
export async function resolveAssistantConversation(
  workspaceId: string, context: AssistantDealContext, preferredConversationId?: string | null,
): Promise<Conversation | undefined> {
  const preferred = context.conversation_id || preferredConversationId;
  const tableId = context.tabular_context?.tabular_id;
  if (preferred) {
    const { conversation, messages } = await chatApi.getConversation(preferred, 500);
    if ((context.collection_id && conversation.collection_id !== context.collection_id)
      || (context.deal_id && conversation.deal_id !== context.deal_id)
      || (tableId && conversation.tabular_id !== tableId && !containsTable(messages ?? [], tableId))) {
      throw new Error('This conversation is not connected to the selected context.');
    }
    return conversation;
  }
  const { items } = await chatApi.listConversations(1, 1, {
    workspace_id: workspaceId,
    ...(context.collection_id ? { collection_id: context.collection_id } : {}),
    ...(context.deal_id ? { deal_id: context.deal_id } : {}),
    ...(tableId ? { tabular_id: tableId } : {}),
  });
  return items[0];
}
