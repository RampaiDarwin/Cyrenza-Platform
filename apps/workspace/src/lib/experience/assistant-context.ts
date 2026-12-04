import type { ApiSchema } from '@/lib/api/contract';

export type AssistantTabularContext = ApiSchema<'AssistantTabularContext'>;
export interface AssistantDealContext {
  conversation_id?: string | null;
  deal_id?: string | null;
  collection_id?: string | null;
  tabular_context?: AssistantTabularContext | null;
}
export interface AssistantRequestContext {
  deal_id?: string;
  collection_id?: string;
  tabular_context?: AssistantTabularContext | null;
}

export const dealAssistantContext = (dealId: string): AssistantDealContext => ({
  deal_id: dealId,
  tabular_context: null,
});

export const collectionAssistantContext = (collectionId: string, conversationId?: string | null): AssistantDealContext => ({
  collection_id: collectionId,
  ...(conversationId ? { conversation_id: conversationId } : {}),
  tabular_context: null,
});

export const tabularAssistantContext = (
  tabularId: string,
  dealId?: string | null,
  selection?: ApiSchema<'AssistantTabularSelection'>,
  origin?: Pick<AssistantDealContext, 'collection_id' | 'conversation_id'>,
): AssistantDealContext => ({
  ...origin,
  ...(dealId ? { deal_id: dealId } : {}),
  tabular_context: { tabular_id: tabularId, selection: selection ?? null },
});

export function assistantRequestContext({
  conversationId,
  selectedDealId,
  selectedCollectionId,
  pendingContext,
}: {
  conversationId?: string | null;
  selectedDealId: string | null;
  selectedCollectionId?: string | null;
  pendingContext?: AssistantDealContext | null;
}): AssistantRequestContext {
  const isNew = !conversationId || conversationId.startsWith('temp-');
  if (!isNew) {
    return {
      ...(pendingContext?.collection_id ? { collection_id: pendingContext.collection_id } : {}),
      ...(pendingContext?.tabular_context !== undefined
        ? { tabular_context: pendingContext.tabular_context } : {}),
    };
  }
  const dealId = pendingContext?.deal_id || selectedDealId || undefined;
  const collectionId = pendingContext?.collection_id || selectedCollectionId || undefined;
  return {
    ...(dealId ? { deal_id: dealId } : {}),
    ...(collectionId ? { collection_id: collectionId } : {}),
    ...(pendingContext?.tabular_context
      ? { tabular_context: pendingContext.tabular_context }
      : {}),
  };
}

/** Selecting another cell changes focus, never conversation identity. */
export function assistantContextKey(context: AssistantDealContext | null | undefined): string {
  return JSON.stringify([context?.deal_id ?? null, context?.collection_id ?? null, context?.tabular_context?.tabular_id ?? null]);
}
