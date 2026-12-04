import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ChoicePicker } from '@/components/ui/chat/choice-picker';

const mocks = vi.hoisted(() => ({ upload: vi.fn() }));
vi.mock('@/lib/api/vault', () => ({ vaultApi: { uploadChatAttachment: mocks.upload } }));
vi.mock('@/lib/api/cre', () => ({ creApi: { linkDocument: vi.fn() } }));
vi.mock('@/lib/api/dealIntake', () => ({ dealIntakeApi: {} }));

describe('Requested evidence admission', () => {
  beforeEach(() => vi.clearAllMocks());

  it.each(['collection-one', undefined])('uploads replacement into the instruction context (%s)', async (collectionId) => {
    mocks.upload.mockResolvedValue({ file_id: 'replacement' });
    const select = vi.fn();
    render(<ChoicePicker collectionId={collectionId} choice={{ choice_id: 'request', prompt_text: 'Supply a clearer copy.',
      options: [], action_kind: 'upload', accepted_extensions: ['pdf'] }} onSelect={select} />);
    const file = new File(['controlled PDF bytes'], 'beta.pdf', { type: 'application/pdf' });
    fireEvent.change(screen.getByLabelText('Attach requested evidence'), { target: { files: [file] } });
    await waitFor(() => expect(select).toHaveBeenCalledWith('evidence_attached', JSON.stringify({ vault_file_ids: ['replacement'], file_names: ['beta.pdf'] })));
    expect(mocks.upload).toHaveBeenCalledWith(file, undefined, collectionId);
  });

  it('does not resume the assignment when admission is denied', async () => {
    mocks.upload.mockRejectedValue(new Error('This Collection is no longer available.'));
    const select = vi.fn();
    render(<ChoicePicker collectionId="revoked" choice={{ choice_id: 'request', prompt_text: 'Supply a clearer copy.', options: [], action_kind: 'upload' }} onSelect={select} />);
    fireEvent.change(screen.getByLabelText('Attach requested evidence'), { target: { files: [new File(['bytes'], 'beta.pdf')] } });
    await waitFor(() => expect(screen.getByText('This Collection is no longer available.')).toBeVisible());
    expect(select).not.toHaveBeenCalled();
  });

  it('uses explicit native private storage without the browser Collection or account', async () => {
    mocks.upload.mockResolvedValue({ file_id: 'native-evidence' });
    const select = vi.fn();
    render(<ChoicePicker workspaceId="native-private-storage" choice={{ choice_id: 'native-request', prompt_text: 'Supply the requested evidence.', options: [], action_kind: 'upload' }} onSelect={select} />);
    const file = new File(['Controlled fixture'], 'fixture.pdf');
    fireEvent.change(screen.getByLabelText('Attach requested evidence'), { target: { files: [file] } });
    await waitFor(() => expect(select).toHaveBeenCalled());
    expect(mocks.upload).toHaveBeenCalledWith(file, undefined, undefined, 'native-private-storage');
  });
});
