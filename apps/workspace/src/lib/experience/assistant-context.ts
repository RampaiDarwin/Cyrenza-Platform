import type { ApiSchema } from '@/lib/api/contract';

export type AssistantTabularContext = ApiSchema<'AssistantTabularContext'>;
export interface AssistantDealContext {
  deal_id?: string | null;
  tabular_context?: AssistantTabularContext | null;
}
export interface AssistantRequestContext {
  deal_id?: string;
  tabular_context?: AssistantTabularContext | null;
}

export const dealAssistantContext = (dealId: string): AssistantDealContext => ({
  deal_id: dealId,
  tabular_context: null,
});

export const tabularAssistantContext = (
  tabularId: string,
  dealId?: string | null,
  selection?: ApiSchema<'AssistantTabularSelection'>,
): AssistantDealContext => ({
  ...(dealId ? { deal_id: dealId } : {}),
  tabular_context: { tabular_id: tabularId, selection: selection ?? null },
});

export function assistantRequestContext({
  conversationId,
  selectedDealId,
  pendingContext,
}: {
  conversationId?: string | null;
  selectedDealId: string | null;
  pendingContext?: AssistantDealContext | null;
}): AssistantRequestContext {
  const isNew = !conversationId || conversationId.startsWith('temp-');
  if (!isNew) {
    return pendingContext?.tabular_context
      ? { tabular_context: pendingContext.tabular_context }
      : {};
  }
  const dealId = pendingContext?.deal_id || selectedDealId || undefined;
  return {
    ...(dealId ? { deal_id: dealId } : {}),
    ...(pendingContext?.tabular_context
      ? { tabular_context: pendingContext.tabular_context }
      : {}),
  };
}

export function shouldStartDealConversation({
  conversationId,
  conversationDealId,
  targetDealId,
}: {
  conversationId?: string | null;
  conversationDealId?: string | null;
  targetDealId: string;
}): boolean {
  if (!conversationId || conversationId.startsWith('temp-')) return false;
  return conversationDealId !== targetDealId;
}

export function shouldStartTabularConversation({
  conversationId,
  conversationDealId,
  tabularDealId,
}: {
  conversationId?: string | null;
  conversationDealId?: string | null;
  tabularDealId?: string | null;
}): boolean {
  if (!conversationId || conversationId.startsWith('temp-')) return false;
  return (conversationDealId ?? null) !== (tabularDealId ?? null);
}
