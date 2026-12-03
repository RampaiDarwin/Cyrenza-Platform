import { beforeEach, it, expect, vi } from 'vitest';
const http = vi.hoisted(() => ({ post: vi.fn() }));
vi.mock('@/lib/api/client', () => http);
import { nativeApi } from '@/lib/api/native';

beforeEach(() => vi.clearAllMocks());
it('uses the authenticated native contracts with no transport retries, token fields or fabricated endpoints', async () => {
  const actor = { connector_id: 'personal', object_id: 'saved-file', target_id: 'section' };
  await nativeApi.bind({ ...actor, host: 'word' });
  await nativeApi.resolve('a/b', actor);
  await nativeApi.capture('context', { ...actor, content: { kind: 'text', text: 'Current unsaved section' }, external_version: 'observed', expected_revision: 1 });
  await nativeApi.plan('context', { ...actor, expected_revision: 1, idempotency_key: 'one-change', result: { kind: 'artifact', id: 'document' } });
  await nativeApi.begin('context', 'edit/id', { ...actor, content: { kind: 'text', text: 'Current unsaved section' }, external_version: 'observed', expected_revision: 1 });
  await nativeApi.readback('context', 'edit/id', { ...actor, content: { kind: 'text', text: 'Read back from Word' }, external_version: 'new-observation', expected_revision: 1 });
  for (const call of http.post.mock.calls) expect(call[2]).toEqual({ skipRetry: true });
  expect(http.post.mock.calls[1][0]).toBe('/assistant/native/contexts/a%2Fb/resolve');
  expect(http.post.mock.calls[4][0]).toBe('/assistant/native/contexts/context/edits/edit%2Fid/begin');
  expect(http.post.mock.calls[5][1].expected_revision).toBe(1);
});
