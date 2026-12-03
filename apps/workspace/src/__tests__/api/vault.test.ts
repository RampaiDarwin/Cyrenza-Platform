import { beforeEach, describe, expect, it, vi } from 'vitest';

const { del, download, get, patch, post, put, upload } = vi.hoisted(() => ({
  del: vi.fn(),
  download: vi.fn(),
  get: vi.fn(),
  patch: vi.fn(),
  post: vi.fn(),
  put: vi.fn(),
  upload: vi.fn(),
}));

vi.mock('@/lib/api/client', () => ({ del, download, get, patch, post, put, upload }));
vi.mock('@/lib/workspace-context', () => ({ getActiveWorkspaceId: () => 'workspace-1' }));

import { vaultApi } from '@/lib/api/vault';

describe('Vault frontend API contract', () => {
  it('does not borrow the browser account for an explicitly scoped native upload', async () => {
    upload.mockResolvedValue({ file_id: 'native-evidence' });
    await vaultApi.uploadChatAttachment(new File(['Fixture'], 'fixture.pdf'), undefined, undefined, 'native-private-storage');
    expect(upload.mock.lastCall?.[0]).toBe('/vault/upload?workspace_id=native-private-storage');
  });
  it('targets a Collection at single, bulk and folder upload rather than waiting for chat', async () => {
    upload.mockResolvedValue({ file_id: 'source' });
    const file = new File(['Budget'], 'Budget.txt', { type: 'text/plain' });
    await vaultApi.uploadChatAttachment(file, undefined, 'collection-one');
    expect(upload.mock.lastCall?.[0]).toBe('/vault/upload?workspace_id=workspace-1&collection_id=collection-one');
    await vaultApi.uploadBulk([file], undefined, undefined, 'collection-one');
    expect(upload.mock.lastCall?.[0]).toBe('/vault/upload/bulk?workspace_id=workspace-1&collection_id=collection-one');
    await vaultApi.uploadFolder([file], { files: [{ relative_path: 'Financials/Budget.txt' }] }, 'original-import-key', { collectionId: 'collection-one' });
    expect(upload.mock.lastCall?.[0]).toBe('/vault/upload/folder?workspace_id=workspace-1&collection_id=collection-one');
    expect(upload.mock.lastCall?.[3]).toEqual({ headers: { 'Idempotency-Key': 'original-import-key' } });
    const form = upload.mock.lastCall?.[1] as FormData;
    expect(JSON.parse(String(form.get('manifest'))).files[0].relative_path).toBe('Financials/Budget.txt');
  });
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('loads durable folder breadcrumbs and canonical file detail', async () => {
    get.mockResolvedValueOnce({
      id: 'folder-1',
      name: 'Atlantic Quarter',
      path: 'Properties/Atlantic Quarter',
      parent_id: 'properties-folder',
      file_count: 2,
      subfolder_count: 1,
      created_at: '2026-08-10T10:00:00Z',
      breadcrumbs: [
        { folder_id: 'properties-folder', name: 'Properties' },
        { folder_id: 'folder-1', name: 'Atlantic Quarter' },
      ],
    });
    get.mockResolvedValueOnce({
      file_id: 'file-1',
      filename: 'Rent Roll.xlsx',
      document_type: 'xlsx',
      size_bytes: 1250,
      created_at: '2026-08-10T10:00:00Z',
      updated_at: '2026-08-10T10:00:00Z',
      deal_links: [{ deal_id: 'deal-1', document_kind: 'rent_roll' }],
    });

    const folder = await vaultApi.getFolder('folder-1');
    const file = await vaultApi.getFile('file-1');

    expect(get.mock.calls).toEqual([
      ['/vault/folders/folder-1', undefined, { dedupe: false }],
      ['/vault/files/file-1', undefined, { dedupe: false }],
    ]);
    expect(folder.folder_id).toBe('folder-1');
    expect(folder.breadcrumbs?.[0].name).toBe('Properties');
    expect(file.deal_links?.[0].document_kind).toBe('rent_roll');
  });

  it('preserves the professional processing issue and recovery contract', async () => {
    get.mockResolvedValueOnce({
      file_id: 'file-rejected', filename: 'Credentials.pdf', document_type: 'pdf', size_bytes: 500,
      created_at: '2026-09-20T10:00:00Z', updated_at: '2026-09-20T10:00:00Z', indexing_status: 'failed',
      processing_issue: { code: 'embedded_content', message: 'This PDF contains an unsupported embedded attachment.', recovery: 'replace' },
    });
    const file = await vaultApi.getFile('file-rejected');
    expect(file.processing_issue).toEqual({
      code: 'embedded_content',
      message: 'This PDF contains an unsupported embedded attachment.',
      recovery: 'replace',
    });
  });

  it('sends server-side CRE search and smart-view filters', async () => {
    get.mockResolvedValue({ files: [], has_more: false, next_cursor: null });

    await vaultApi.listFiles(undefined, {
      search: 'Atlantic Quarter',
      view: 'needs_attention',
      dealId: 'deal-1',
      propertyId: 'property-1',
      documentKind: 'rent_roll',
      limit: 100,
    });

    expect(get).toHaveBeenCalledWith('/vault/files', {
      workspace_id: 'workspace-1',
      limit: 100,
      search: 'Atlantic Quarter',
      view: 'needs_attention',
      deal_id: 'deal-1',
      property_id: 'property-1',
      document_kind: 'rent_roll',
    }, { dedupe: false });
  });

  it('uses authenticated hybrid search without exposing evidence machinery', async () => {
    get.mockResolvedValue({ query: 'anchor lease', results: [], count: 0 });

    await vaultApi.search('anchor lease', {
      dealId: 'deal-1',
      documentType: 'pdf',
      semanticOnly: true,
      limit: 20,
    });

    expect(get).toHaveBeenCalledWith('/vault/search', {
      workspace_id: 'workspace-1',
      q: 'anchor lease',
      folder_id: undefined,
      document_type: 'pdf',
      deal_id: 'deal-1',
      semantic_only: true,
      limit: 20,
    }, { dedupe: false });
  });

  it('creates nested folders and restores recoverable files', async () => {
    post.mockResolvedValueOnce({
      id: 'folder-2',
      name: 'Leases',
      path: 'Atlantic Quarter/Leases',
      parent_id: 'folder-1',
    });
    get.mockResolvedValueOnce({
      id: 'folder-2',
      name: 'Leases',
      path: 'Atlantic Quarter/Leases',
      parent_id: 'folder-1',
      file_count: 0,
      subfolder_count: 0,
      created_at: '2026-08-10T10:00:00Z',
    });
    post.mockResolvedValueOnce({
      status: 'restored',
      file_id: 'file-1',
      folder_id: null,
      restored_to_root: true,
    });

    const folder = await vaultApi.createFolder({ name: 'Leases', parent_id: 'folder-1' });
    const restored = await vaultApi.restoreFile('file-1');

    expect(post.mock.calls).toEqual([
      ['/vault/folders', {
        workspace_id: 'workspace-1',
        name: 'Leases',
        parent_id: 'folder-1',
      }],
      ['/vault/files/file-1/restore'],
    ]);
    expect(get).toHaveBeenCalledWith('/vault/folders/folder-2', undefined, { dedupe: false });
    expect(folder.folder_id).toBe('folder-2');
    expect(restored.restored_to_root).toBe(true);
  });

  it('renames and moves canonical folders and files without copying evidence', async () => {
    patch.mockResolvedValue({
      id: 'folder-1',
      name: 'Executed Leases',
      path: 'Properties/Atlantic Quarter/Executed Leases',
      parent_id: 'folder-2',
    });
    get.mockResolvedValue({
      id: 'folder-1',
      name: 'Executed Leases',
      path: 'Properties/Atlantic Quarter/Executed Leases',
      parent_id: 'folder-2',
      file_count: 1,
      subfolder_count: 0,
      created_at: '2026-08-10T10:00:00Z',
    });
    await vaultApi.renameFolder('folder-1', 'Executed Leases');
    await vaultApi.moveFolder('folder-1', 'folder-2');
    await vaultApi.moveFile('file-1', 'folder-1');

    expect(patch).toHaveBeenNthCalledWith(1, '/vault/folders/folder-1', { name: 'Executed Leases' });
    expect(patch).toHaveBeenNthCalledWith(2, '/vault/folders/folder-1', { parent_id: 'folder-2' });
    expect(patch).toHaveBeenNthCalledWith(3, '/vault/files/file-1', { folder_id: 'folder-1' });
  });

  it('preserves folder identity and the bulk upload envelope', async () => {
    get.mockResolvedValueOnce({
      files: [{
        file_id: 'file-1',
        filename: 'Lease.pdf',
        document_type: 'pdf',
        size_bytes: 200,
        folder_id: 'folder-id',
        folder: 'Properties/Atlantic Quarter/Leases',
        created_at: '2026-08-10T10:00:00Z',
      }],
      has_more: false,
      next_cursor: null,
    });
    upload.mockResolvedValueOnce({
      uploaded: 1,
      failed: 0,
      results: [{
        file_id: 'file-2',
        filename: 'Rent Roll.xlsx',
        document_type: 'xlsx',
        size_bytes: 400,
        status: 'uploaded',
      }],
      errors: [],
    });

    const files = await vaultApi.listFiles('folder-id');
    const bulk = await vaultApi.uploadBulk([new File(['x'], 'Rent Roll.xlsx')]);

    expect(files.items[0].folder_id).toBe('folder-id');
    expect(files.items[0].folder).toBe('Properties/Atlantic Quarter/Leases');
    expect(files.items[0].created_at).toBe('2026-08-10T10:00:00Z');
    expect(bulk.uploaded).toBe(1);
    expect(bulk.results[0].file_id).toBe('file-2');
  });
});
