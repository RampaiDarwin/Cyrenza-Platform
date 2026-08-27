import type { ApiSchema } from '@/lib/api/contract';

export type ProfessionalWorkContext = ApiSchema<'ProfessionalWorkContext'>;
export type ProfessionalWorkSelection = ApiSchema<'ProfessionalWorkSelection'>;

export interface AssistantDealContext {
  deal_id: string;
  professional_context?: ProfessionalWorkContext | null;
}

export interface AssistantRequestContext {
  deal_id?: string;
  professional_context?: ProfessionalWorkContext | null;
}

type WorkIdentity = Pick<
  ApiSchema<'ProfessionalWorkSummaryResponse'>,
  'professional_work_id' | 'deal_id' | 'natural_surface'
>;

/**
 * Widen the Assistant to the Deal position. Explicit null clears any work
 * focus persisted on an existing conversation.
 */
export function dealAssistantContext(dealId: string): AssistantDealContext {
  return { deal_id: dealId, professional_context: null };
}

/**
 * Narrow the Assistant to durable Professional Work. The caller supplies the
 * native component already open in the application; the backend re-validates
 * the complete Deal/work/component/selection chain before using it.
 */
export function professionalWorkAssistantContext(
  work: WorkIdentity,
  options: {
    componentId?: string;
    selection?: ProfessionalWorkSelection;
  } = {},
): AssistantDealContext {
  return {
    deal_id: work.deal_id,
    professional_context: {
      professional_work_id: work.professional_work_id,
      surface: work.natural_surface,
      component_id: options.componentId ?? null,
      selection: options.selection ?? null,
    },
  };
}

/**
 * A temporary conversation has not been persisted by the backend yet. It must
 * receive the selected Deal and bounded-work focus on its first instruction.
 * Persisted conversations keep their backend-owned focus and cannot be moved
 * silently to another Deal.
 */
export function assistantRequestContext({
  conversationId,
  selectedDealId,
  pendingContext,
}: {
  conversationId?: string | null;
  selectedDealId: string | null;
  pendingContext?: AssistantDealContext | null;
}): AssistantRequestContext {
  const isNewConversation = !conversationId
    || conversationId.startsWith('temp-');
  if (!isNewConversation || !selectedDealId) return {};
  const activeContext = pendingContext?.deal_id === selectedDealId
    ? pendingContext
    : dealAssistantContext(selectedDealId);
  return {
    deal_id: selectedDealId,
    professional_context: activeContext.professional_context ?? null,
  };
}
