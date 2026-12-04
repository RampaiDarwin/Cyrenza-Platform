import { fireEvent, render, screen } from '@testing-library/react';
import { expect, it, vi } from 'vitest';

const mocks = vi.hoisted(() => ({ navigate: vi.fn() }));
vi.mock('@/lib/workspace-navigation', () => ({ navigateWorkspace: mocks.navigate }));
vi.mock('@/stores', () => ({ useChatStore: (select: (state: unknown) => unknown) =>
  select({ currentConversationId: 'origin-conversation' }) }));
vi.mock('@/stores/ui/uiStore', () => ({ useUIStore: (select: (state: unknown) => unknown) =>
  select({ openDocPanel: vi.fn() }) }));

import { AssistantPresentation } from '@/components/ui/chat/assistant-presentation';

it('opens a table with the conversation that produced it', () => {
  window.history.replaceState({}, '', '/home?conversation=origin-conversation');
  render(<AssistantPresentation presentation={{
    kind: 'resource', title: 'Lender comparison',
    columns: [{ key: 'lender', label: 'Lender' }],
    rows: [{ id: 'row-one', values: { lender: 'Alpha Bank' } }],
    reference: { kind: 'tabular', id: 'table-one', title: 'Lender comparison', href: '/tabular/table-one' },
  } as never} />);
  fireEvent.click(screen.getByRole('button', { name: 'Open table' }));
  const destination = new URL(mocks.navigate.mock.calls[0][0], window.location.origin);
  expect(destination.pathname).toBe('/tabular/table-one');
  expect(destination.searchParams.get('conversation')).toBe('origin-conversation');
  expect(destination.searchParams.get('return_to')).toBe('/home?conversation=origin-conversation');
  window.history.replaceState({}, '', '/');
});
