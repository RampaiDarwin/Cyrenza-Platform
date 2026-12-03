import { beforeEach, expect, it, vi } from 'vitest';

const calls = vi.hoisted(() => ({ get: vi.fn(), put: vi.fn(), patch: vi.fn(), post: vi.fn(), del: vi.fn() }));
vi.mock('@/lib/api/client', () => calls);

import { collectionsApi } from '@/lib/api/collections';

beforeEach(() => vi.clearAllMocks());

it('uses the backend selection decision, including explicit null', async () => {
  calls.get.mockResolvedValue({ collection_id: 'recent', source: 'recent_activity' });
  expect(await collectionsApi.selection('account')).toEqual({ collection_id: 'recent', source: 'recent_activity' });
  expect(calls.get).toHaveBeenCalledWith('/collections/selection', { workspace_id: 'account' }, { signal: undefined, dedupe: false });

  await collectionsApi.select('account', null);
  expect(calls.put).toHaveBeenCalledWith('/collections/selection', { workspace_id: 'account', collection_id: null });
});

it('keeps Collection management separate from conversations and files', async () => {
  await collectionsApi.rename('folder', 'Revised folder');
  await collectionsApi.archive('folder');
  await collectionsApi.restore('folder');
  await collectionsApi.removeEmpty('folder');
  expect(calls.patch).toHaveBeenCalledWith('/collections/folder', { name: 'Revised folder' });
  expect(calls.post).toHaveBeenCalledWith('/collections/folder/archive');
  expect(calls.post).toHaveBeenCalledWith('/collections/folder/restore');
  expect(calls.del).toHaveBeenCalledWith('/collections/folder');
  expect(calls.post).not.toHaveBeenCalledWith(expect.stringContaining('/conversations'));
  expect(calls.del).not.toHaveBeenCalledWith(expect.stringContaining('/vault'));
});

it('asks for archived Collections only when the management view needs them', async () => {
  await collectionsApi.list('account', undefined, true);
  expect(calls.get).toHaveBeenCalledWith('/collections', { workspace_id: 'account', include_archived: true }, { signal: undefined, dedupe: false });
});

it('uses the canonical saved-work page and sends a cursor only for later pages', async () => {
  calls.get.mockResolvedValue({ items: [], next_cursor: 'following-page' });
  expect(await collectionsApi.results('folder')).toEqual({ items: [], next_cursor: 'following-page' });
  expect(calls.get).toHaveBeenCalledWith('/collections/folder/results', { limit: 50 }, { signal: undefined, dedupe: false });
  await collectionsApi.results('folder', 20, undefined, 'following-page');
  expect(calls.get).toHaveBeenLastCalledWith('/collections/folder/results', { limit: 20, cursor: 'following-page' }, { signal: undefined, dedupe: false });
});
