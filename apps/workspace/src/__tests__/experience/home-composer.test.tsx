import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, expect, it, vi } from 'vitest';
import { HomeComposer } from '@/components/workspace/HomeComposer';
const mocks = vi.hoisted(() => ({ choose: vi.fn(), create: vi.fn(), navigate: vi.fn(), collections: [] as Array<{ id: string; name: string }> }));
vi.mock('@/hooks/useCollections', () => ({
  useCollections: () => ({ data: mocks.collections }),
  useCollectionSelection: () => ({ data: { collection_id: null, source: 'none' }, select: { mutateAsync: mocks.choose } }),
}));
vi.mock('@/stores', () => ({ useChatStore: (selector: (state: { createConversation: typeof mocks.create }) => unknown) => selector({ createConversation: mocks.create }) }));
vi.mock('@/lib/workspace-navigation', () => ({ navigateWorkspace: mocks.navigate }));

vi.mock('@/components/ui/chat/chat-input', () => ({
  AnimatedAIChat: ({ toolbarLeading }: { toolbarLeading?: React.ReactNode }) => (
    <section aria-label="Instruction composer">{toolbarLeading}</section>
  ),
}));

const defaults = {
  onMessage: vi.fn(),
  onMessageWithContext: vi.fn(),
  isStreaming: false,
  onStop: vi.fn(),
  droppedFiles: [],
  onDroppedFilesConsumed: vi.fn(),
  disabled: false,
};

beforeEach(() => { vi.clearAllMocks(); mocks.collections = []; mocks.choose.mockImplementation(async (id) => ({ collection_id: id, source: 'last_selected' })); });

it('hides Deal context when no Deals are available', () => {
  render(<HomeComposer {...defaults} />);
  expect(screen.queryByRole('button', { name: 'Select a Deal' })).not.toBeInTheDocument();
  expect(screen.queryByText(/Describe the work/)).not.toBeInTheDocument();
});

it('does not ask for Deal configuration in a fresh instruction', () => {
  render(<HomeComposer {...defaults} />);
  expect(screen.getByRole('region', { name: 'Instruction composer' })).toBeVisible();
  expect(screen.queryByRole('button', { name: 'Select a Deal' })).not.toBeInTheDocument();
});

it('hides the context picker during Deal intake', () => {
  render(<HomeComposer {...defaults} creationIntent />);
  expect(screen.queryByRole('button', { name: 'Select a Deal' })).not.toBeInTheDocument();
});

it('writes an explicit null when the professional chooses no Collection', async () => {
  mocks.collections = [{ id: 'one', name: 'Northbank' }];
  render(<HomeComposer {...defaults} collectionId="one" />);
  await userEvent.click(screen.getByRole('button', { name: 'Collection for new instruction' }));
  await userEvent.click(await screen.findByRole('menuitem', { name: 'No Collection' }));
  await waitFor(() => expect(mocks.choose).toHaveBeenCalledWith(null));
  await waitFor(() => expect(mocks.create).toHaveBeenCalled());
  expect(mocks.navigate).toHaveBeenCalledWith('/home');
});

it('chooses the backend-confirmed Collection without reopening its last conversation', async () => {
  mocks.collections = [{ id: 'one', name: 'Northbank' }];
  render(<HomeComposer {...defaults} />);
  await userEvent.click(screen.getByRole('button', { name: 'Collection for new instruction' }));
  await userEvent.click(await screen.findByRole('menuitem', { name: 'Northbank' }));
  await waitFor(() => expect(mocks.choose).toHaveBeenCalledWith('one'));
  expect(mocks.navigate).toHaveBeenCalledWith('/collections/one');
  expect(mocks.create).not.toHaveBeenCalled();
});
