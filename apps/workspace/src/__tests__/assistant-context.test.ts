import { describe, expect, it } from 'vitest';

import {
  assistantRequestContext,
  dealAssistantContext,
  professionalWorkAssistantContext,
} from '@/lib/experience/assistant-context';

describe('Assistant professional context contract', () => {
  it('explicitly widens an existing conversation back to Deal position', () => {
    expect(dealAssistantContext('deal-1')).toEqual({
      deal_id: 'deal-1',
      professional_context: null,
    });
  });

  it('binds temporary conversations to backend-validated Deal and Work context', () => {
    const workContext = professionalWorkAssistantContext(
      {
        professional_work_id: 'work-1',
        deal_id: 'deal-1',
        natural_surface: 'analysis',
      },
      { componentId: 'run-1' },
    );

    expect(assistantRequestContext({
      conversationId: 'temp-123',
      selectedDealId: 'deal-1',
      pendingContext: workContext,
    })).toEqual({
      deal_id: 'deal-1',
      professional_context: {
        professional_work_id: 'work-1',
        surface: 'analysis',
        component_id: 'run-1',
        selection: null,
      },
    });
  });

  it('does not silently move a persisted conversation to another Deal', () => {
    expect(assistantRequestContext({
      conversationId: 'conversation-1',
      selectedDealId: 'deal-2',
      pendingContext: dealAssistantContext('deal-2'),
    })).toEqual({});
  });

  it('carries the open native work component and selection', () => {
    expect(professionalWorkAssistantContext(
      {
        professional_work_id: 'work-1',
        deal_id: 'deal-1',
        natural_surface: 'tabular',
      },
      {
        componentId: 'review-1',
        selection: { kind: 'tabular_cell', ids: ['cell-1'] },
      },
    )).toEqual({
      deal_id: 'deal-1',
      professional_context: {
        professional_work_id: 'work-1',
        surface: 'tabular',
        component_id: 'review-1',
        selection: { kind: 'tabular_cell', ids: ['cell-1'] },
      },
    });
  });
});
