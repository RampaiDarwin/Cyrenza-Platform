import { describe, expect, it } from 'vitest';
import {
  assistantRequestContext,
  dealAssistantContext,
  shouldStartDealConversation,
  shouldStartTabularConversation,
  tabularAssistantContext,
} from '@/lib/experience/assistant-context';

describe('Assistant context contract', () => {
  it('binds a Deal without inventing a second work context', () => {
    expect(dealAssistantContext('deal-1')).toEqual({
      deal_id: 'deal-1',
      tabular_context: null,
    });
  });

  it('binds canonical Tabular with optional Deal and selection context', () => {
    const context = tabularAssistantContext('table-1', 'deal-1', {
      kind: 'tabular_cell',
      ids: ['cell-1'],
    });
    expect(assistantRequestContext({
      conversationId: 'temp-1',
      selectedDealId: null,
      pendingContext: context,
    })).toEqual({
      deal_id: 'deal-1',
      tabular_context: {
        tabular_id: 'table-1',
        selection: { kind: 'tabular_cell', ids: ['cell-1'] },
      },
    });
  });

  it('does not silently rebind an existing conversation', () => {
    expect(assistantRequestContext({
      conversationId: 'conversation-1',
      selectedDealId: 'deal-2',
      pendingContext: dealAssistantContext('deal-2'),
    })).toEqual({});
  });

  it('carries an explicitly visible Tabular selection on an existing conversation', () => {
    expect(assistantRequestContext({
      conversationId: 'conversation-1',
      selectedDealId: null,
      pendingContext: tabularAssistantContext('table-1', null, {
        kind: 'tabular_row',
        ids: ['row-1'],
      }),
    })).toEqual({
      tabular_context: {
        tabular_id: 'table-1',
        selection: { kind: 'tabular_row', ids: ['row-1'] },
      },
    });
  });

  it('starts fresh only when an opened Deal conflicts with a persisted conversation', () => {
    expect(shouldStartDealConversation({
      conversationId: 'conversation-1',
      conversationDealId: null,
      targetDealId: 'deal-1',
    })).toBe(true);
    expect(shouldStartDealConversation({
      conversationId: 'conversation-1',
      conversationDealId: 'deal-1',
      targetDealId: 'deal-1',
    })).toBe(false);
    expect(shouldStartDealConversation({
      conversationId: 'temp-1',
      conversationDealId: null,
      targetDealId: 'deal-1',
    })).toBe(false);
  });

  it('preserves a table-producing conversation only when its Deal boundary matches', () => {
    expect(shouldStartTabularConversation({
      conversationId: 'conversation-1',
      conversationDealId: 'deal-1',
      tabularDealId: 'deal-1',
    })).toBe(false);
    expect(shouldStartTabularConversation({
      conversationId: 'conversation-1',
      conversationDealId: 'deal-1',
      tabularDealId: null,
    })).toBe(true);
  });
});
