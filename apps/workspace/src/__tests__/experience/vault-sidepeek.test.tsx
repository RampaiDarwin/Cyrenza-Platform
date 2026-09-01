import { readFileSync } from 'node:fs';
import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { Vault } from '@/components/workspace/Vault';
import DocPanel from '@/components/workspace/DocPanel';
import CitationPanel from '@/components/workspace/CitationPanel';
import { CreateFolderModal } from '@/components/workspace/CreateFolderModal';
import { useUIStore } from '@/stores/ui/uiStore';
import type { SelectedDocument } from '@/stores/ui/types';
import type { Folder, VaultFile } from '@/lib/api/types';

const mocks = vi.hoisted(() => ({
  downloadFile: vi.fn(), getFile: vi.fn(), listVersions: vi.fn(), reindexFile: vi.fn(),
  listDeals: vi.fn(), listProperties: vi.fn(), listFolders: vi.fn(), listFiles: vi.fn(), search: vi.fn(),
  navigate: vi.fn(), mutate: vi.fn(),
  roles: ['admin'], workspaceRole: 'admin',
  hasNextPage: false, fetchNextPage: vi.fn(),
  files: [] as VaultFile[],
  folders: [] as Folder[],
}));

vi.mock('@/lib/workspace-navigation', () => ({ navigateWorkspace: mocks.navigate }));
vi.mock('@/lib/api', () => ({
  getApiBaseUrl: () => 'https://api.example.test',
  vaultApi: { downloadFile: mocks.downloadFile, getFile: mocks.getFile, listVersions: mocks.listVersions, reindexFile: mocks.reindexFile, listFolders: mocks.listFolders, listFiles: mocks.listFiles, search: mocks.search },
  creApi: { listDeals: mocks.listDeals, listProperties: mocks.listProperties },
}));
vi.mock('@/lib/notify', () => ({ notify: { success: vi.fn(), error: vi.fn() } }));
vi.mock('@/stores', async () => ({
  useUIStore: (await import('@/stores/ui/uiStore')).useUIStore,
  useAuthStore: (selector: (state: unknown) => unknown) => selector({ currentWorkspaceId: 'workspace-1', user: { roles: mocks.roles } }),
  useWorkspacesStore: (selector: (state: unknown) => unknown) => selector({ workspaces: new Map([['workspace-1', { name: 'Example firm', user_role: mocks.workspaceRole }]]) }),
  useChatStore: (selector: (state: unknown) => unknown) => selector({ streaming: { artifacts: [] } }),
}));
vi.mock('@/hooks/useVault', async (importOriginal) => {
  const { vaultKeys } = await importOriginal<typeof import('@/hooks/useVault')>();
  const mutation = () => ({ mutateAsync: mocks.mutate, isPending: false });
  return {
    vaultKeys,
    useVaultFiles: () => ({ files: mocks.files, isLoading: false, error: null, hasNextPage: mocks.hasNextPage, fetchNextPage: mocks.fetchNextPage, isFetchingNextPage: false }),
    useVaultFolders: () => ({ data: { folders: mocks.folders }, isLoading: false, error: null }),
    useVaultFolder: () => ({ data: undefined, error: null }),
    useVaultTrash: () => ({ data: [], isLoading: false }),
    useVaultTrashFolders: () => ({ data: [], isLoading: false }),
    useUploadFile: mutation, useCreateFolder: mutation, useDeleteFile: mutation, useDeleteFolder: mutation,
    useRestoreFile: mutation, useRestoreFolder: mutation, useMoveFile: mutation, useRenameFolder: mutation, useUpdateFolder: mutation,
    useVaultFileVersions: () => ({ data: [], isLoading: false, error: null }),
    useSetFileAccess: mutation,
  };
});
vi.mock('@/hooks/useWorkspaces', () => ({ useWorkspaceMembers: () => ({ data: { members: [] }, isLoading: false }) }));
vi.mock('@/components/workspace/DocumentRenderer', () => ({ DocumentRenderer: () => <div>Rendered document</div> }));
vi.mock('@/components/ui/feedback/markdown-renderer', () => ({ MarkdownRenderer: ({ content }: { content: string }) => <div>{content}</div> }));

function previewDocument(fileId = 'file-1', mimeType = 'text/plain'): SelectedDocument {
  return { artifact_id: fileId, fileId, title: `${fileId}.txt`, content: '', type: 'FILE', format: mimeType, mimeType, source: 'vault' };
}

function PanelHost({ docked = true }: { docked?: boolean }) {
  const isOpen = useUIStore(state => state.workspaceUI.showDocPanel);
  return <DocPanel isOpen={isOpen} onClose={() => useUIStore.getState().setShowDocPanel(false)} docked={docked} />;
}

function wrap(children: React.ReactNode, client = new QueryClient({ defaultOptions: { queries: { retry: false }, mutations: { retry: false } } })) {
  return <QueryClientProvider client={client}>{children}</QueryClientProvider>;
}

function openDocument(value = previewDocument()) {
  act(() => useUIStore.getState().openDocPanel(value));
}

describe('Vault register and SidePeek consistency', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.roles = ['admin'];
    mocks.workspaceRole = 'admin';
    mocks.hasNextPage = false;
    mocks.folders = [{ folder_id: 'folder-1', name: 'Acquisition', path: 'Acquisition', file_count: 1 }];
    const store = useUIStore.getState();
    useUIStore.setState({ workspaceUI: { ...store.workspaceUI, showDocPanel: false, showCitationPanel: false, selectedDocument: null, selectedCitation: null, docPanelContent: '', docPanelDragging: false } });
    mocks.files = [{ id: 'file-1', name: 'Lease.txt', mime_type: 'text/plain', size: 1024, created_at: '2026-08-28T10:00:00Z', updated_at: '2026-08-28T10:00:00Z', access_level: 'workspace', indexing_status: 'indexed' }];
    mocks.downloadFile.mockResolvedValue({ text: async () => 'Source text for the lease.' });
    mocks.getFile.mockResolvedValue(mocks.files[0]);
    mocks.listDeals.mockResolvedValue({ deals: [] });
    mocks.listProperties.mockResolvedValue({ properties: [] });
    mocks.listFolders.mockReset().mockImplementation(async (parentId?: string) => ({ folders: parentId ? [] : mocks.folders }));
    mocks.listFiles.mockReset().mockResolvedValue({ items: [], has_more: false, next_cursor: null });
    mocks.listVersions.mockResolvedValue([]);
    mocks.mutate.mockResolvedValue({ folder_id: 'folder-2' });
    Object.defineProperty(URL, 'createObjectURL', { configurable: true, value: vi.fn(() => 'blob:preview') });
    Object.defineProperty(URL, 'revokeObjectURL', { configurable: true, value: vi.fn() });
    // JSDOM does not implement the pointer/scroll APIs used by Radix Select.
    Object.defineProperty(HTMLElement.prototype, 'hasPointerCapture', { configurable: true, value: () => false });
    Object.defineProperty(HTMLElement.prototype, 'scrollIntoView', { configurable: true, value: () => {} });
  });

  it('uses one inline folder tree with visible table headers and expands folders in place', async () => {
    render(wrap(<Vault />));
    const table = screen.getByRole('table', { name: 'Vault contents' });
    expect(screen.getAllByRole('table')).toHaveLength(1);
    expect(table).toHaveAttribute('data-variant', 'register');
    expect(table).toHaveClass('table-fixed', 'border-separate', '[&_tbody>tr:nth-child(even)>td]:bg-muted/40');
    expect(table).not.toHaveClass('min-w-[1040px]');
    expect(within(table).getAllByRole('columnheader')).toHaveLength(4);
    expect(table.querySelector('thead')).not.toHaveClass('sr-only');
    for (const label of ['Name', 'Modified', 'Size']) {
      expect(within(table).getByRole('columnheader', { name: label })).toBeVisible();
    }
    expect(screen.getByRole('textbox', { name: 'Find in Vault' })).toHaveAttribute('data-workspace-search');
    const file = screen.getByRole('button', { name: 'Lease.txt' });
    expect(file).toHaveClass('min-w-0', 'gap-2', 'h-[30px]');
    expect(file.querySelector('[aria-hidden]')).toHaveClass('w-9');
    expect(within(table).getByRole('columnheader', { name: 'Name' })).toHaveClass('h-8', 'px-3');
    expect(screen.getByText('Lease.txt')).toHaveClass('truncate');
    expect(screen.queryByRole('article')).not.toBeInTheDocument();
    const expandFolder = within(table).getByRole('button', { name: 'Expand folder Acquisition' });
    expect(expandFolder).toHaveAttribute('aria-expanded', 'false');
    expect(expandFolder.querySelector('.lucide-chevron-right')).toHaveClass('h-3.5', 'w-3.5');
    expect(expandFolder.querySelector('.lucide-folder')).toHaveClass('h-4', 'w-4');
    expect(screen.queryByRole('menuitem')).not.toBeInTheDocument();
    fireEvent.click(expandFolder);
    expect(await screen.findByText('Empty folder')).toBeVisible();
    expect(within(table).getByRole('button', { name: 'Collapse folder Acquisition' })).toHaveAttribute('aria-expanded', 'true');
    expect(mocks.listFolders).toHaveBeenCalledWith('folder-1');
    expect(mocks.listFiles).toHaveBeenCalledWith('folder-1', { cursor: undefined, limit: 100 });
    expect(mocks.navigate).not.toHaveBeenCalled();
  });

  it('preserves file actions in the existing contextual menu and opens preview from the filename', async () => {
    const user = userEvent.setup();
    render(wrap(<Vault />));
    const trigger = screen.getByRole('button', { name: 'File actions for Lease.txt' });
    expect(trigger).toHaveClass('h-6', 'w-6', 'group-focus-within:opacity-100', '[@media(hover:none)]:opacity-100');
    await user.click(trigger);
    expect(useUIStore.getState().workspaceUI.showDocPanel).toBe(false);
    const menu = screen.getByRole('menu');
    for (const name of ['Open preview', 'File details', 'Version history', 'Manage access', 'Move', 'Download', 'Move to Trash']) {
      expect(within(menu).getByRole('menuitem', { name })).toBeInTheDocument();
    }
    await user.keyboard('{Escape}');
    expect(trigger).toHaveFocus();
    fireEvent.click(screen.getByRole('button', { name: /^Lease.txt/ }));
    expect(useUIStore.getState().workspaceUI.selectedDocument).toMatchObject({ fileId: 'file-1', view: 'preview' });
    // Vault itself must no longer render a second full-screen evidence overlay.
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('uses the same plain, neutral file icon for every format in a fixed, aligned space', () => {
    const formats = [
      'Lease.pdf', 'Budget.XLSX', 'Report.docx', 'Presentation.pptx',
      'Rent roll.csv', 'Building.png', 'Evidence.zip', 'Notes.txt', 'Other.bin',
    ];
    const original = mocks.files[0];
    mocks.files = formats.map((name, index) => ({ ...original, id: `format-${index}`, name }));
    render(wrap(<Vault />));
    for (const name of formats) {
      const button = screen.getByRole('button', { name });
      expect(button).toHaveClass('ui-control-copy', 'gap-2');
      const iconSpace = button.querySelector('[aria-hidden]')!;
      expect(iconSpace).toHaveAttribute('aria-hidden', 'true');
      expect(iconSpace).toHaveClass('w-9', 'shrink-0', 'text-muted-foreground');
      expect(iconSpace.querySelector('img')).not.toBeInTheDocument();
      expect(iconSpace.querySelectorAll('svg')).toHaveLength(1);
      const icon = iconSpace.querySelector('.lucide-file');
      expect(icon).toHaveClass('h-4', 'w-4');
      expect(icon).toHaveAttribute('stroke', 'currentColor');
      expect(icon).toHaveAttribute('stroke-width', '1.75');
      expect(icon).toHaveAttribute('fill', 'none');
    }
  });

  it('opens the file preview when clicking the plain file icon', () => {
    mocks.files[0] = { ...mocks.files[0], name: 'Lease.pdf' };
    render(wrap(<Vault />));
    const file = screen.getByRole('button', { name: 'Lease.pdf' });
    expect(file.querySelector('img')).not.toBeInTheDocument();
    const icon = file.querySelector('.lucide-file')!;
    expect(icon).toHaveClass('h-4', 'w-4');
    expect(file.querySelector('[aria-hidden]')).toHaveClass('w-9');
    fireEvent.click(icon);
    expect(useUIStore.getState().workspaceUI.selectedDocument).toMatchObject({ fileId: 'file-1', view: 'preview' });
  });

  it('keeps evidence details and preview in a single panel, with the chat header and close control', async () => {
    render(wrap(<><Vault /><PanelHost /></>));
    fireEvent.click(screen.getByRole('button', { name: /^Lease.txt/ }));
    const panel = await screen.findByRole('dialog', { name: 'Document preview: Lease.txt' });
    expect(panel).toHaveClass('workspace-sidepeek', 'workspace-sidepeek--docked');
    const close = within(panel).getByRole('button', { name: 'Close document preview' });
    expect(close).toHaveClass('workspace-sidepeek-control');
    expect(close.parentElement).toHaveClass('workspace-sidepeek-header');
    expect(close.querySelector('.lucide-panel-right')).not.toBeNull();
    await waitFor(() => expect(within(panel).getByText('Source text for the lease.')).toBeVisible());
    fireEvent.click(within(panel).getByRole('button', { name: 'File details' }));
    expect(await within(panel).findByText('File information')).toBeInTheDocument();
    expect(within(panel).getByRole('heading', { name: 'Access' })).toBeVisible();
    expect(within(panel).getByText('All workspace members')).toBeVisible();
    expect(within(panel).queryByText(/candidate_fact_id/i)).not.toBeInTheDocument();
    fireEvent.click(within(panel).getByRole('button', { name: 'Open preview' }));
    await waitFor(() => expect(within(panel).getByText('Source text for the lease.')).toBeVisible());
    expect(screen.getAllByRole('dialog')).toHaveLength(1);
    expect(screen.getByRole('dialog')).toBe(panel);
    fireEvent.click(within(panel).getByRole('button', { name: 'File details' }));
    expect(within(panel).getByText('File information')).toBeVisible();
    fireEvent.click(close);
    expect(useUIStore.getState().workspaceUI.showDocPanel).toBe(false);
  });

  it('opens details from the menu without requiring a second preview surface', async () => {
    const user = userEvent.setup();
    render(wrap(<><Vault /><PanelHost /></>));
    await user.click(screen.getByRole('button', { name: 'File actions for Lease.txt' }));
    await user.click(screen.getByRole('menuitem', { name: 'File details' }));
    expect(useUIStore.getState().workspaceUI.selectedDocument).toMatchObject({ fileId: 'file-1', view: 'details' });
    expect(await screen.findByText('File information')).toBeInTheDocument();
    expect(screen.getAllByRole('dialog')).toHaveLength(1);
    expect(screen.queryByRole('menu')).not.toBeInTheDocument();
  });

  it('preserves version history through the file menu', async () => {
    const user = userEvent.setup();
    render(wrap(<Vault />));
    await user.click(screen.getByRole('button', { name: 'File actions for Lease.txt' }));
    await user.click(screen.getByRole('menuitem', { name: 'Version history' }));
    const dialog = screen.getByRole('dialog', { name: 'Versions — Lease.txt' });
    expect(within(dialog).getByText('No version history.')).toBeInTheDocument();
    expect(useUIStore.getState().workspaceUI.showDocPanel).toBe(false);
  });

  it('opens access management without a render loop when a file has no allowed-user list', async () => {
    const user = userEvent.setup();
    render(wrap(<Vault />));
    await user.click(screen.getByRole('button', { name: 'File actions for Lease.txt' }));
    await user.click(screen.getByRole('menuitem', { name: 'Manage access' }));
    const dialog = screen.getByRole('dialog', { name: 'Share — Lease.txt' });
    await user.click(within(dialog).getByRole('button', { name: /^Restricted/ }));
    expect(within(dialog).getByText('Allowed users')).toBeInTheDocument();
    await user.click(within(dialog).getByRole('button', { name: 'Save' }));
    expect(mocks.mutate).toHaveBeenCalledWith({ fileId: 'file-1', request: { access_level: 'restricted', allowed_users: [] } });
  });

  it('does not expose access management to non-managers', async () => {
    mocks.roles = ['member'];
    mocks.workspaceRole = 'member';
    const user = userEvent.setup();
    render(wrap(<Vault />));
    await user.click(screen.getByRole('button', { name: 'File actions for Lease.txt' }));
    expect(screen.queryByRole('menuitem', { name: 'Manage access' })).not.toBeInTheDocument();
    expect(screen.getByRole('menuitem', { name: 'Version history' })).toBeInTheDocument();
  });

  it.each([
    ['file', 'File actions for Lease.txt', 'file-1'],
    ['folder', 'Folder actions for Acquisition', 'folder-1'],
  ])('keeps %s move actions connected to the selected item', async (kind, label, id) => {
    const user = userEvent.setup();
    render(wrap(<Vault />));
    await user.click(screen.getByRole('button', { name: label }));
    await user.click(screen.getByRole('menuitem', { name: 'Move' }));
    const dialog = screen.getByRole('dialog', { name: `Move ${kind}` });
    expect(within(dialog).getByRole('combobox', { name: 'Destination folder' })).toBeInTheDocument();
    await user.click(within(dialog).getByRole('button', { name: 'Save' }));
    expect(mocks.mutate).toHaveBeenCalledWith(kind === 'file'
      ? { fileId: id, folderId: null }
      : { folderId: id, updates: { parent_id: null } });
  });

  it.each([
    ['File actions for Lease.txt', 'Move file to Trash'],
    ['Folder actions for Acquisition', 'Remove folder'],
  ])('still requires confirmation before removing an item from %s', async (label, title) => {
    const user = userEvent.setup();
    render(wrap(<Vault />));
    await user.click(screen.getByRole('button', { name: label }));
    await user.click(screen.getByRole('menuitem', { name: 'Move to Trash' }));
    expect(screen.getByRole('dialog', { name: title })).toBeInTheDocument();
    expect(mocks.mutate).not.toHaveBeenCalled();
    await user.click(screen.getByRole('button', { name: 'Cancel' }));
    expect(mocks.mutate).not.toHaveBeenCalled();
  });

  it('preserves download without opening the preview or evidence details', async () => {
    const user = userEvent.setup();
    const click = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {});
    render(wrap(<Vault />));
    await user.click(screen.getByRole('button', { name: 'File actions for Lease.txt' }));
    await user.click(screen.getByRole('menuitem', { name: 'Download' }));
    expect(mocks.downloadFile).toHaveBeenCalledWith('file-1');
    expect(click).toHaveBeenCalledOnce();
    expect(useUIStore.getState().workspaceUI.showDocPanel).toBe(false);
    click.mockRestore();
  });

  it('keeps exception signals compact and lets them open the evidence detail', () => {
    mocks.files[0] = { ...mocks.files[0], indexing_status: 'failed' };
    render(wrap(<Vault />));
    const status = screen.getByRole('button', { name: 'Search indexing failed for Lease.txt' });
    expect(status).toHaveClass('h-6', 'w-6', 'no-min-height');
    expect(screen.queryByText('Indexing failed')).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Lease.txt' })).toHaveClass('gap-2');
    fireEvent.click(status);
    expect(useUIStore.getState().workspaceUI.selectedDocument).toMatchObject({ fileId: 'file-1', view: 'details' });
  });

  it('keeps pagination and file drops working in the compact register', async () => {
    mocks.hasNextPage = true;
    render(wrap(<Vault />));
    fireEvent.click(screen.getByRole('button', { name: 'Load more' }));
    expect(mocks.fetchNextPage).toHaveBeenCalledOnce();
    const upload = new File(['lease'], 'New lease.txt', { type: 'text/plain' });
    fireEvent.drop(screen.getByRole('table', { name: 'Vault contents' }), { dataTransfer: { files: [upload] } });
    await waitFor(() => expect(mocks.mutate).toHaveBeenCalledWith({ file: upload, folderId: undefined }));
  });

  it('keeps a preview open while expanding the tree and closes it when a folder route becomes active', async () => {
    const { rerender } = render(wrap(<Vault />));
    openDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Expand folder Acquisition' }));
    expect(await screen.findByText('Empty folder')).toBeVisible();
    expect(mocks.navigate).not.toHaveBeenCalled();
    expect(useUIStore.getState().workspaceUI.showDocPanel).toBe(true);
    rerender(wrap(<Vault folderId="folder-1" />));
    expect(useUIStore.getState().workspaceUI.showDocPanel).toBe(false);
  });

  it('uses the same inline tree inside a folder for its immediate subfolders and files', async () => {
    mocks.folders = [{ folder_id: 'nested-1', name: 'Leases', file_count: 2, subfolder_count: 1, updated_at: '2026-08-29T10:00:00Z' }];
    render(wrap(<Vault folderId="folder-1" />));
    expect(screen.queryByRole('region', { name: 'Folders' })).not.toBeInTheDocument();
    expect(screen.queryByRole('article')).not.toBeInTheDocument();
    const table = screen.getByRole('table', { name: 'Vault contents' });
    expect(within(table).getAllByRole('columnheader')).toHaveLength(4);
    const folder = within(table).getByRole('button', { name: 'Expand folder Leases' });
    expect(folder.querySelector('.lucide-folder')).toHaveClass('h-4', 'w-4');
    expect(folder.querySelector('.lucide-chevron-right')).toHaveClass('h-3.5', 'w-3.5');
    expect(within(table).getByRole('button', { name: 'Lease.txt' })).toBeVisible();
    fireEvent.click(folder);
    expect(await screen.findByText('Empty folder')).toBeVisible();
    expect(mocks.navigate).not.toHaveBeenCalled();
  });

  it('opens a folder from its contextual menu without exposing expand or collapse commands', async () => {
    const user = userEvent.setup();
    render(wrap(<Vault />));
    await user.click(screen.getByRole('button', { name: 'Folder actions for Acquisition' }));
    expect(screen.getByRole('menuitem', { name: 'Open folder' })).toBeVisible();
    expect(screen.queryByRole('menuitem', { name: /Expand|Collapse/ })).not.toBeInTheDocument();
    await user.click(screen.getByRole('menuitem', { name: 'Open folder' }));
    expect(mocks.navigate).toHaveBeenCalledWith('/vault/folders/folder-1');
  });

  it('applies the selected sort order to the current folder list without exposing a query-builder filter', async () => {
    const user = userEvent.setup();
    mocks.folders = [];
    mocks.files = [
      { ...mocks.files[0], id: 'z', name: 'Z.pdf' },
      { ...mocks.files[0], id: 'b', name: 'Budget.xlsx' },
      { ...mocks.files[0], id: 'a', name: 'A.pdf' },
    ];
    render(wrap(<Vault folderId="folder-1" />));
    await user.click(screen.getByRole('combobox', { name: 'Sort Vault' }));
    await user.click(screen.getByRole('option', { name: 'Name' }));
    expect(screen.queryByRole('button', { name: 'Filter' })).not.toBeInTheDocument();
    expect(within(screen.getByRole('table')).getAllByRole('row').slice(1).map((row) => within(row).getAllByRole('button')[0].textContent))
      .toEqual(['A.pdf', 'Budget.xlsx', 'Z.pdf']);
  });

  it('does not close a Home preview when the retained Vault mounts in the background', () => {
    openDocument();
    render(wrap(<Vault isActive={false} />));
    expect(useUIStore.getState().workspaceUI.showDocPanel).toBe(true);
  });

  it('uses the shared dialog and input for folder rename, including Escape dismissal', async () => {
    const user = userEvent.setup();
    render(wrap(<Vault />));
    await user.click(screen.getByRole('button', { name: 'Folder actions for Acquisition' }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    await user.click(screen.getByRole('menuitem', { name: 'Rename' }));
    const dialog = screen.getByRole('dialog', { name: 'Rename folder' });
    expect(dialog).toHaveClass('rounded-lg');
    expect(within(dialog).getByRole('textbox', { name: 'Folder name' })).toHaveClass('h-9');
    expect(within(dialog).getByRole('button', { name: 'Save' })).toHaveClass('h-8');
    fireEvent.keyDown(dialog, { key: 'Escape' });
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
  });

  it('retains the folder name after a failed create and uses the shared control sizes', async () => {
    const create = vi.fn().mockResolvedValue(false);
    const close = vi.fn();
    render(<CreateFolderModal isOpen onClose={close} onCreateFolder={create} />);
    const name = screen.getByRole('textbox', { name: 'Folder name' });
    expect(name).toHaveClass('h-9');
    fireEvent.change(name, { target: { value: 'Acquisition evidence' } });
    const submit = screen.getByRole('button', { name: 'Create folder' });
    expect(submit).toHaveClass('h-8');
    fireEvent.click(submit);
    await waitFor(() => expect(create).toHaveBeenCalledWith({ name: 'Acquisition evidence', files: [] }));
    expect(name).toHaveValue('Acquisition evidence');
    expect(close).not.toHaveBeenCalled();
  });

  it('ignores a previous file whose text decoding completes after the next preview', async () => {
    let finishOld!: (text: string) => void;
    const oldText = new Promise<string>(resolve => { finishOld = resolve; });
    const readOldText = vi.fn(() => oldText);
    mocks.downloadFile.mockResolvedValueOnce({ text: readOldText }).mockResolvedValueOnce({ text: async () => 'New source text.' });
    render(wrap(<PanelHost />));
    openDocument();
    await waitFor(() => expect(readOldText).toHaveBeenCalled());
    openDocument(previewDocument('file-2'));
    await waitFor(() => expect(screen.getByText('New source text.')).toBeVisible());
    await act(async () => { finishOld('Stale source text.'); await oldText; });
    expect(screen.queryByText('Stale source text.')).not.toBeInTheDocument();
    expect(screen.getByText('New source text.')).toBeVisible();
  });

  it('revokes the previous binary preview and does not retain it when the next load fails', async () => {
    mocks.downloadFile.mockResolvedValueOnce(new Blob(['PDF'])).mockRejectedValueOnce(new Error('Unavailable'));
    render(wrap(<PanelHost />));
    openDocument(previewDocument('file-1', 'application/pdf'));
    await waitFor(() => expect(screen.getByTitle('file-1.txt')).toHaveAttribute('src', 'blob:preview'));
    openDocument(previewDocument('file-2', 'application/pdf'));
    expect(URL.revokeObjectURL).toHaveBeenCalledWith('blob:preview');
    expect(screen.queryByTitle('file-1.txt')).not.toBeInTheDocument();
    await waitFor(() => expect(screen.getByText('Failed to load file preview: Unavailable')).toBeVisible());
    expect(screen.queryByTitle('file-2.txt')).not.toBeInTheDocument();
  });

  it('resizes from the actual starting edge without jumping and cleans up a closing drag', async () => {
    render(wrap(<PanelHost />));
    openDocument();
    const panel = await screen.findByRole('dialog');
    const handle = panel.querySelector('.cursor-ew-resize')!;
    fireEvent.mouseDown(handle, { clientX: 600 });
    fireEvent.mouseMove(document, { clientX: 580 });
    fireEvent.mouseUp(document);
    expect(useUIStore.getState().workspaceUI.docPanelWidth).toBeCloseTo(460 / window.innerWidth * 100);
    fireEvent.mouseDown(handle, { clientX: 580 });
    fireEvent.click(within(panel).getByRole('button', { name: 'Close document preview' }));
    expect(useUIStore.getState().workspaceUI.docPanelDragging).toBe(false);
  });

  it('uses the same floating chrome on mobile without the desktop resize handle', async () => {
    render(wrap(<PanelHost docked={false} />));
    openDocument();
    const panel = await screen.findByRole('dialog');
    expect(panel).toHaveClass('workspace-sidepeek--floating');
    expect(panel.querySelector('.cursor-ew-resize')).toBeNull();
    fireEvent.keyDown(document, { key: 'Escape' });
    expect(useUIStore.getState().workspaceUI.showDocPanel).toBe(false);
  });

  it('uses the same dock for sources and replaces the mobile source when opening its file', () => {
    useUIStore.getState().openCitationPanel({ marker: '[^1]', source_id: 'file-1', source_type: 'document', title: 'Lease', text: 'Rent', filename: 'Lease.txt' });
    const close = vi.fn();
    render(<CitationPanel isOpen onClose={close} docked={false} />);
    const panel = screen.getByRole('dialog', { name: 'Source' });
    expect(panel).toHaveClass('workspace-sidepeek', 'workspace-sidepeek--floating');
    expect(within(panel).getByRole('button', { name: 'Close source panel' })).toHaveClass('workspace-sidepeek-control');
    fireEvent.click(within(panel).getByRole('button', { name: 'Open file' }));
    expect(useUIStore.getState().workspaceUI.showDocPanel).toBe(true);
    expect(close).toHaveBeenCalledOnce();
  });

  it('keeps all panel chrome outside the canvas and removes the old fixed header offsets', () => {
    const layout = readFileSync('src/components/workspace/WorkspaceLayout.tsx', 'utf8');
    const css = readFileSync('src/index.css', 'utf8');
    const doc = readFileSync('src/components/workspace/DocPanel.tsx', 'utf8');
    const source = readFileSync('src/components/workspace/CitationPanel.tsx', 'utf8');
    const chat = readFileSync('src/components/workspace/AIChatSidePeek.tsx', 'utf8');
    expect(layout).toMatch(/<DocPanel[\s\S]*?<CitationPanel[^>]+\/>\s*<\/div>/);
    expect(layout).not.toContain('panelMarginRight');
    for (const code of [doc, source, chat]) {
      expect(code).toContain('workspace-sidepeek-header');
      expect(code).toContain('workspace-sidepeek-control');
      expect(code).not.toContain('top-[52px]');
    }
    expect(css).toContain('top-[72px]');
    expect(css).toContain('max-width: calc(100% - min(24rem, 45%) - 10px)');
  });
});
