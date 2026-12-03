import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';

const { cancelIntake, confirmIntake, getIntake, navigateWorkspace } = vi.hoisted(() => ({
  cancelIntake: vi.fn(),
  confirmIntake: vi.fn(),
  getIntake: vi.fn(),
  navigateWorkspace: vi.fn(),
}));

vi.mock('@/lib/api/dealIntake', () => ({
  dealIntakeApi: {
    cancel: cancelIntake,
    confirm: confirmIntake,
    get: getIntake,
  },
}));
vi.mock('@/lib/workspace-navigation', () => ({ navigateWorkspace }));

import { ChoicePicker, type PendingChoice } from '@/components/ui/chat/choice-picker';

const detail = {
  intake: {
    conversation_id: 'conversation-1',
    proposal_version: 3,
    proposal: {
      name: 'Northbank Acquisition',
      deal_type: 'acquisition',
      stage: 'screening',
      property: { name: 'Northbank', asset_class: 'industrial' },
    },
    evidence_summary: { file_count: 2 },
    document_summary: { file_count: 2 },
  },
  files: [],
};

const choice: PendingChoice = {
  choice_id: 'action-1',
  action_kind: 'confirmation',
  reason: 'reserved_authority',
  prompt_text: 'Bring Northbank Acquisition to Cyrenza?',
  options: [
    { id: 'confirm', label: 'Bring Deal to Cyrenza' },
    { id: 'cancel', label: 'Cancel' },
  ],
  target: {
    object_type: 'deal_intake',
    object_id: 'intake-1',
    capability: 'confirm_deal_context',
    proposal_version: 3,
  },
};

describe('assistant Deal confirmation boundary', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    getIntake.mockResolvedValue(detail);
    confirmIntake.mockResolvedValue({ deal_id: 'deal-1' });
    cancelIntake.mockResolvedValue({ ...detail, intake: { ...detail.intake, status: 'cancelled' } });
  });

  it('establishes Deal context through the authenticated boundary, not chat', async () => {
    const onSelect = vi.fn();
    const onDealCreated = vi.fn();
    render(
      <ChoicePicker
        choice={choice}
        onSelect={onSelect}
        onDealCreated={onDealCreated}
      />,
    );

    await screen.findByText('Northbank Acquisition');
    await userEvent.click(screen.getByRole('button', { name: 'Bring Deal to Cyrenza' }));

    await waitFor(() => expect(confirmIntake).toHaveBeenCalledWith('intake-1', {
      proposal_version: 3,
      conversation_id: 'conversation-1',
      user_action_request_id: 'action-1',
    }));
    expect(onDealCreated).toHaveBeenCalledWith('deal-1');
    expect(onSelect).not.toHaveBeenCalled();
  });

  it('cancels the assistant intake without sending a model response', async () => {
    const onSelect = vi.fn();
    const onDealCreationCancelled = vi.fn();
    render(
      <ChoicePicker
        choice={choice}
        onSelect={onSelect}
        onDealCreationCancelled={onDealCreationCancelled}
      />,
    );

    await screen.findByText('Northbank Acquisition');
    await userEvent.click(screen.getByRole('button', { name: 'Cancel' }));

    await waitFor(() => expect(cancelIntake).toHaveBeenCalledWith('intake-1', {
      proposal_version: 3,
      conversation_id: 'conversation-1',
      user_action_request_id: 'action-1',
    }));
    expect(onDealCreationCancelled).toHaveBeenCalledOnce();
    expect(onSelect).not.toHaveBeenCalled();
  });
});
