import { act, fireEvent, render, screen, waitFor, cleanup } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { TabularWorkspace } from '@/components/workspace/TabularWorkspace';
import { experienceKeys } from '@/lib/experience/query-keys';
import type { StreamErrorEvent } from '@/lib/streaming/types';

const mocks = vi.hoisted(() => ({ get: vi.fn(), grid: vi.fn(), queryGrid: vi.fn(), subscribe: vi.fn(), abort: vi.fn(), create: vi.fn(), remove: vi.fn(), navigate: vi.fn(), openDocPanel: vi.fn(), setShowCitationPanel: vi.fn(), setSelectedDocument: vi.fn(), setShowDocPanel: vi.fn() }));
let subscription: { onChange: () => void; onError: (error: StreamErrorEvent) => void };
vi.mock('@/lib/api/tabular', () => ({ tabularApi: mocks }));
vi.mock('@/lib/workspace-navigation', () => ({ navigateWorkspace: mocks.navigate }));
vi.mock('@/stores', () => ({
  useAuthStore: (select: (state: unknown) => unknown) => select({ currentWorkspaceId: 'ws' }),
  useWorkspacesStore: (select: (state: unknown) => unknown) => select({ workspaces: new Map(), switchWorkspace: vi.fn() }),
  useChatStore: Object.assign((select: (state: unknown) => unknown) => select({ currentConversationId: 'conversation', conversations: new Map([['conversation', { id: 'conversation', deal_id: null, tabular_id: 'table' }]]), createConversation: mocks.create, streaming: { isStreaming: false } }), {
    getState: () => ({ currentConversationId: 'conversation', conversations: new Map([['conversation', { id: 'conversation', tabular_id: 'table' }]]), removeUnavailableConversation: mocks.remove }),
  }),
  useUIStore: (select: (state: unknown) => unknown) => select({ workspaceUI: { selectedDocument: null }, openDocPanel: mocks.openDocPanel, setShowCitationPanel: mocks.setShowCitationPanel, setSelectedDocument: mocks.setSelectedDocument, setShowDocPanel: mocks.setShowDocPanel }),
}));
const table = { id: 'table', title: 'Lender comparison', subject_label: 'Loan proposal', row_subject_type: 'loan_proposal', deal_id: null, status: 'ready', updated_at: 'one' };
function grid(offset: number, value = '8.2%') {
  return { tabular: table, columns: [{ id: 'rate', label: 'Debt yield', data_type: 'percent', format_config: {} }], rows: [{ id: 'row-' + offset, label: 'Lender ' + (offset + 1) }], cells: [{ id: 'cell-' + offset, row_id: 'row-' + offset, column_id: 'rate', display_value: value, value: 0.082, is_stale: false, execution_status: 'completed', revision_number: 1, result_kind: 'value', sources: [] }], total_rows: 101, offset, limit: 100 };
}
beforeEach(() => { vi.clearAllMocks(); mocks.get.mockResolvedValue(table); mocks.grid.mockImplementation((_id, options) => Promise.resolve(grid(options.offset))); mocks.queryGrid.mockImplementation((_id, body) => Promise.resolve(grid(body.offset ?? 0))); mocks.subscribe.mockImplementation((_id, callbacks) => { subscription = callbacks; return { abort: mocks.abort }; }); });
afterEach(() => { cleanup(); vi.useRealTimers(); window.history.replaceState({}, '', '/'); });

it('returns from the enlarged table to the exact originating Deal conversation', async () => {
  window.history.replaceState({}, '', '/tabular/table?conversation=origin&return_to=%2Fdeals%2Fdeal-1%3Fconversation%3Dorigin');
  const client = new QueryClient({ defaultOptions: { queries: { retry: false, gcTime: 0 } } });
  render(<QueryClientProvider client={client}><TabularWorkspace tabularId="table" /></QueryClientProvider>);
  fireEvent.click(await screen.findByRole('button', { name: 'Back to conversation' }));
  expect(mocks.navigate).toHaveBeenCalledWith('/deals/deal-1?conversation=origin');
  client.clear();
});

it('pages beyond 100 rows and clears the old page selection', async () => {
  const context = vi.fn();
  const client = new QueryClient({ defaultOptions: { queries: { retry: false, gcTime: 0 } } });
  render(<QueryClientProvider client={client}><TabularWorkspace tabularId="table" onAssistantContextChange={context} /></QueryClientProvider>);
  await screen.findByText('Lender 1');
  fireEvent.click(screen.getByRole('button', { name: '8.2%' }));
  await waitFor(() => expect(context).toHaveBeenLastCalledWith({ conversation_id: 'conversation', collection_id: null, tabular_context: { tabular_id: 'table', selection: { kind: 'tabular_cell', ids: ['cell-0'] } } }));
  fireEvent.click(screen.getByRole('button', { name: 'Next' }));
  await screen.findByText('Lender 101');
  expect(mocks.grid).toHaveBeenCalledWith('table', { limit: 100, offset: 100 }, expect.any(AbortSignal));
  await waitFor(() => expect(context).toHaveBeenLastCalledWith({ conversation_id: 'conversation', collection_id: null, tabular_context: { tabular_id: 'table', selection: null } }));
  expect(screen.getByRole('button', { name: 'Next' })).toBeDisabled();
  expect(mocks.create).not.toHaveBeenCalled();
  client.clear();
});

it('uses the supplied subject label and sorts on the server before pagination', async () => {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false, gcTime: 0 } } });
  render(<QueryClientProvider client={client}><TabularWorkspace tabularId="table" /></QueryClientProvider>);
  expect(await screen.findByRole('columnheader', { name: 'Loan proposal' })).toBeVisible();
  fireEvent.click(screen.getByRole('button', { name: 'Sort by Debt yield' }));
  await waitFor(() => expect(mocks.queryGrid).toHaveBeenCalledWith('table', {
    limit: 100,
    offset: 0,
    sorts: [{ column_id: 'rate', direction: 'ascending' }],
  }, expect.any(AbortSignal)));
  client.clear();
});

it('formats raw typed values and exposes recorded calculations and exact sources', async () => {
  const calculated = grid(0, null as unknown as string);
  calculated.columns[0] = { ...calculated.columns[0], dependency_column_ids: ['input'], calculation: { expression: 'noi / loan_amount' } } as never;
  calculated.columns.unshift({ id: 'input', label: 'NOI', data_type: 'currency', format_config: { currency: 'USD' } } as never);
  calculated.cells = [{
    ...calculated.cells[0], display_value: null, value: 0.082, result_kind: 'calculation', basis: 'Debt yield equals NOI divided by loan amount.',
    sources: [{ source_id: 'source', label: 'Term sheet', filename: 'Term Sheet.pdf', vault_file_id: 'file-version-2', vault_file_version: 2, page_number: 3, sheet_name: null, cell_range: null, table_name: null, quoted_text: 'Debt yield: 8.2%', id: 'source-1' }],
  }] as never;
  mocks.grid.mockResolvedValue(calculated);
  const client = new QueryClient({ defaultOptions: { queries: { retry: false, gcTime: 0 } } });
  render(<QueryClientProvider client={client}><TabularWorkspace tabularId="table" /></QueryClientProvider>);
  fireEvent.click(await screen.findByRole('button', { name: /8\.2%/ }));
  expect(screen.getByText('How this value was calculated')).toBeVisible();
  expect(screen.getByText('Debt yield equals NOI divided by loan amount.')).toBeVisible();
  fireEvent.click(screen.getByText('Calculation details'));
  expect(screen.getByText('Method: noi / loan_amount')).toBeVisible();
  fireEvent.click(screen.getByRole('button', { name: 'Term Sheet.pdf' }));
  expect(mocks.setShowCitationPanel).toHaveBeenCalledWith(false);
  expect(mocks.openDocPanel).toHaveBeenCalledWith(expect.objectContaining({
    fileId: 'file-version-2', view: 'preview',
    sourceLocation: { page: 3, quote: 'Debt yield: 8.2%', version: 2 },
  }));
  client.clear();
});

it('refreshes while work continues without waiting for an Assistant turn to end', async () => {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false, gcTime: 0 } } });
  render(<QueryClientProvider client={client}><TabularWorkspace tabularId="table" /></QueryClientProvider>);
  await screen.findByText('8.2%');
  mocks.grid.mockResolvedValue(grid(0, '8.8%'));
  act(() => subscription.onChange());
  await screen.findByText('8.8%');
  client.clear();
});

it('coalesces changes during a read and preserves selection and conversation', async () => {
  const context = vi.fn();
  const client = new QueryClient({ defaultOptions: { queries: { retry: false, gcTime: 0 } } });
  render(<QueryClientProvider client={client}><TabularWorkspace tabularId="table" onAssistantContextChange={context} /></QueryClientProvider>);
  fireEvent.click(await screen.findByRole('button', { name: '8.2%' }));
  let resolve!: (value: ReturnType<typeof grid>) => void;
  mocks.grid.mockImplementationOnce(() => new Promise((done) => { resolve = done; }));
  act(() => subscription.onChange());
  await waitFor(() => expect(resolve).toBeDefined());
  const calls = mocks.grid.mock.calls.length;
  for (let n = 0; n < 50; n++) act(() => subscription.onChange());
  expect(mocks.grid).toHaveBeenCalledTimes(calls);
  mocks.grid.mockResolvedValue(grid(0, '8.8%'));
  await act(async () => resolve(grid(0, '8.4%')));
  await screen.findByRole('button', { name: '8.8%' });
  expect(mocks.grid).toHaveBeenCalledTimes(calls + 1);
  expect(context).toHaveBeenLastCalledWith({ conversation_id: 'conversation', collection_id: null, tabular_context: { tabular_id: 'table', selection: { kind: 'tabular_cell', ids: ['cell-0'] } } });
  expect(mocks.create).not.toHaveBeenCalled();
  client.clear();
});

it('withholds revoked values, clears cached pages and cancels outstanding reads', async () => {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false, gcTime: 0 } } });
  render(<QueryClientProvider client={client}><TabularWorkspace tabularId="table" /></QueryClientProvider>);
  await screen.findByText('8.2%');
  client.setQueryData([...experienceKeys.tabular.grid('ws', 'table'), 100], grid(100));
  mocks.get.mockRejectedValue(new Error('no access'));
  mocks.grid.mockRejectedValue(new Error('no access'));
  act(() => subscription.onError({ error_code: 'ACCESS_REVOKED', error_message: 'Unavailable', recoverable: false, partial_content: false }));
  await screen.findByText('Tabular unavailable');
  expect(screen.queryByText('8.2%')).not.toBeInTheDocument();
  await waitFor(() => expect(client.getQueryData([...experienceKeys.tabular.grid('ws', 'table'), 100])).toBeUndefined());
  expect(mocks.abort).toHaveBeenCalled();
  expect(mocks.remove).toHaveBeenCalledWith('conversation');
  client.clear();
});

it('cannot resurrect a revoked value when a previously started read resolves', async () => {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false, gcTime: 0 } } });
  render(<QueryClientProvider client={client}><TabularWorkspace tabularId="table" /></QueryClientProvider>);
  await screen.findByText('8.2%');
  let resolve!: (value: ReturnType<typeof grid>) => void;
  mocks.grid.mockImplementationOnce(() => new Promise((done) => { resolve = done; }));
  act(() => subscription.onChange());
  await waitFor(() => expect(resolve).toBeDefined());
  act(() => subscription.onError({ error_code: 'ACCESS_REVOKED', error_message: 'Unavailable', recoverable: false, partial_content: false }));
  await screen.findByText('Tabular unavailable');
  await act(async () => resolve(grid(0, 'REVOKED VALUE')));
  expect(screen.queryByText('REVOKED VALUE')).not.toBeInTheDocument();
  expect(screen.queryByText('8.2%')).not.toBeInTheDocument();
  client.clear();
});

it('subscribes only to the visible table and closes when the view leaves', async () => {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false, gcTime: 0 } } });
  const view = render(<QueryClientProvider client={client}><TabularWorkspace tabularId="table" isActive={false} /></QueryClientProvider>);
  expect(mocks.subscribe).not.toHaveBeenCalled();
  expect(mocks.grid).not.toHaveBeenCalled();
  view.rerender(<QueryClientProvider client={client}><TabularWorkspace tabularId="table" /></QueryClientProvider>);
  await screen.findByText('8.2%');
  expect(mocks.subscribe).toHaveBeenCalledTimes(1);
  view.rerender(<QueryClientProvider client={client}><TabularWorkspace tabularId="table" isActive={false} /></QueryClientProvider>);
  expect(mocks.abort).toHaveBeenCalledTimes(1);
  view.unmount();
  client.clear();
});

it('reconnects after failure, resyncs the same view and does not poll while connected', async () => {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false, gcTime: 0 } } });
  const view = render(<QueryClientProvider client={client}><TabularWorkspace tabularId="table" /></QueryClientProvider>);
  await screen.findByText('8.2%');
  vi.useFakeTimers();
  const reads = mocks.grid.mock.calls.length;
  await act(() => vi.advanceTimersByTimeAsync(10_000));
  expect(mocks.grid).toHaveBeenCalledTimes(reads);
  act(() => subscription.onError({ error_code: 'STREAM_INTERRUPTED', error_message: 'Interrupted', recoverable: true, partial_content: false }));
  expect(screen.getByRole('status')).toHaveTextContent('Updates are interrupted');
  expect(screen.getByRole('button', { name: '8.2%' })).toBeVisible();
  await act(() => vi.advanceTimersByTimeAsync(1000));
  expect(mocks.subscribe).toHaveBeenCalledTimes(2);
  mocks.grid.mockResolvedValue(grid(0, '8.8%'));
  await act(async () => { subscription.onChange(); await vi.advanceTimersByTimeAsync(1); });
  expect(screen.getByRole('button', { name: '8.8%' })).toBeVisible();
  expect(mocks.create).not.toHaveBeenCalled();
  view.unmount();
  client.clear();
});

it('resyncs a browser-preserved table on return without creating work or bypassing revocation', async () => {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false, gcTime: 0 } } });
  const view = render(<QueryClientProvider client={client}><TabularWorkspace tabularId="table" /></QueryClientProvider>);
  await screen.findByText('8.2%');
  act(() => window.dispatchEvent(new Event('pageshow')));
  expect(mocks.subscribe).toHaveBeenCalledTimes(1);
  const restored = new Event('pageshow');
  Object.defineProperty(restored, 'persisted', { value: true });
  act(() => window.dispatchEvent(restored));
  expect(mocks.abort).toHaveBeenCalledTimes(1);
  expect(mocks.subscribe).toHaveBeenCalledTimes(2);
  mocks.grid.mockResolvedValue(grid(0, '8.8%'));
  act(() => subscription.onChange());
  await screen.findByText('8.8%');
  expect(mocks.create).not.toHaveBeenCalled();
  act(() => subscription.onError({ error_code: 'ACCESS_REVOKED', error_message: 'Unavailable', recoverable: false, partial_content: false }));
  await screen.findByText('Tabular unavailable');
  act(() => window.dispatchEvent(restored));
  expect(mocks.subscribe).toHaveBeenCalledTimes(2);
  view.unmount();
  act(() => window.dispatchEvent(restored));
  expect(mocks.subscribe).toHaveBeenCalledTimes(2);
  client.clear();
});

it('caps reconnect retries and cancels retry timers when the view leaves', async () => {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false, gcTime: 0 } } });
  const view = render(<QueryClientProvider client={client}><TabularWorkspace tabularId="table" /></QueryClientProvider>);
  await screen.findByText('8.2%');
  vi.useFakeTimers();
  const failed = () => subscription.onError({ error_code: 'GATEWAY_ERROR', error_message: 'Unavailable', recoverable: true, partial_content: false });
  for (const delay of [1000, 2000, 4000, 8000, 15000]) {
    act(failed);
    await act(() => vi.advanceTimersByTimeAsync(delay));
  }
  expect(mocks.subscribe).toHaveBeenCalledTimes(6);
  act(failed);
  await act(() => vi.advanceTimersByTimeAsync(120_000));
  expect(mocks.subscribe).toHaveBeenCalledTimes(6);
  act(() => window.dispatchEvent(new Event('online')));
  expect(mocks.subscribe).toHaveBeenCalledTimes(7);
  act(failed);
  view.unmount();
  await act(() => vi.advanceTimersByTimeAsync(120_000));
  expect(mocks.subscribe).toHaveBeenCalledTimes(7);
  client.clear();
});

it('keeps the current sort and page when a committed change arrives', async () => {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false, gcTime: 0 } } });
  render(<QueryClientProvider client={client}><TabularWorkspace tabularId="table" /></QueryClientProvider>);
  await screen.findByText('8.2%');
  fireEvent.click(screen.getByRole('button', { name: 'Sort by Debt yield' }));
  await waitFor(() => expect(mocks.queryGrid).toHaveBeenCalled());
  fireEvent.click(await screen.findByRole('button', { name: 'Next' }));
  await screen.findByText('Lender 101');
  mocks.queryGrid.mockImplementation((_id, body) => Promise.resolve(grid(body.offset, '8.8%')));
  act(() => subscription.onChange());
  await screen.findByText('8.8%');
  expect(mocks.queryGrid).toHaveBeenLastCalledWith('table', { limit: 100, offset: 100, sorts: [{ column_id: 'rate', direction: 'ascending' }] }, expect.any(AbortSignal));
  expect(screen.getByText('Lender 101')).toBeVisible();
  client.clear();
});

it('does not conceal a table access error behind a workspace-switch skeleton', async () => {
  mocks.get.mockResolvedValue({ ...table, workspace_id: 'unavailable-workspace' });
  const client = new QueryClient({ defaultOptions: { queries: { retry: false, gcTime: 0 } } });
  render(<QueryClientProvider client={client}><TabularWorkspace tabularId="table" /></QueryClientProvider>);
  await screen.findByText('Tabular unavailable');
  expect(screen.getByRole('button', { name: 'Try again' })).toBeVisible();
  client.clear();
});
