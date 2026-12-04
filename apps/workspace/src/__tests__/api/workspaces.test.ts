import { beforeEach, expect, it, vi } from 'vitest';
const { get } = vi.hoisted(() => ({ get: vi.fn() }));
vi.mock('@/lib/api/client', () => ({ get }));
import { workspacesApi } from '@/lib/api/workspaces';
beforeEach(() => vi.clearAllMocks());
it('resolves private account context without collaboration controls', async () => {
  const own = { workspace_id: 'private-1', is_personal: true };
  get.mockResolvedValue([own]);
  expect(await workspacesApi.list()).toEqual({ workspaces: [own], total: 1 });
  expect(get).toHaveBeenCalledWith('/workspaces');
  expect(Object.keys(workspacesApi).sort()).toEqual(['get', 'list']);
});
it('propagates failed private-context resolution', async () => {
  get.mockRejectedValue(new Error('Unavailable'));
  await expect(workspacesApi.list()).rejects.toThrow('Unavailable');
});
it('loads only the addressed private context', async () => {
  get.mockResolvedValue({ workspace_id: 'private-1' });
  await workspacesApi.get('private-1');
  expect(get).toHaveBeenCalledWith('/workspaces/private-1');
});
