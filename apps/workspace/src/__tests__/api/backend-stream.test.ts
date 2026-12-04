import { afterEach, expect, it, vi } from 'vitest';
import { NextRequest } from 'next/server';

vi.mock('@/lib/auth0', () => ({ auth0: {} }));
vi.mock('@/lib/auth/localDevSession', () => ({
  localDevSessionEnabled: () => true,
  localDevAuthorizationHeader: async () => 'Bearer controlled-test-token',
}));
vi.mock('@/lib/auth/bffAccessToken', () => ({
  applySessionCookies: (response: Response) => response,
  coalesceBffAccessToken: vi.fn(),
  isSessionTokenError: () => false,
}));
vi.mock('@/lib/auth/sessionRefresh', () => ({ withCyrenzaRefreshUser: vi.fn() }));

import { GET, POST } from '../../../app/api/backend/[...path]/route';

afterEach(() => vi.unstubAllGlobals());

it('forwards the stream identity and body without exposing the server credential', async () => {
  let close: (() => void) | undefined;
  const upstream = new Response(new ReadableStream({
    start(controller) {
      controller.enqueue(new TextEncoder().encode('event: ping\ndata: {}\n\n'));
      close = () => controller.close();
    },
  }), { headers: { 'content-type': 'text/event-stream', 'x-stream-id': 'accepted-stream', authorization: 'must-not-forward' } });
  const fetchMock = vi.fn().mockResolvedValue(upstream);
  vi.stubGlobal('fetch', fetchMock);
  const response = await POST(
    new NextRequest('http://localhost/api/backend/v1/chat/completions', { method: 'POST', body: '{}' }),
    { params: Promise.resolve({ path: ['v1', 'chat', 'completions'] }) },
  );
  expect(response.headers.get('x-stream-id')).toBe('accepted-stream');
  expect(response.headers.get('authorization')).toBeNull();
  const reader = response.body!.getReader();
  expect(new TextDecoder().decode((await reader.read()).value)).toContain('event: ping');
  expect(fetchMock.mock.calls[0][1].headers.get('authorization')).toBe('Bearer controlled-test-token');
  close?.();
  expect((await reader.read()).done).toBe(true);
});

it('streams table updates through the authenticated proxy and forwards view cancellation', async () => {
  const abort = new AbortController();
  const fetchMock = vi.fn().mockResolvedValue(new Response('event: tabular_changed\ndata: {"tabular_id":"table"}\n\n', {
    headers: { 'content-type': 'text/event-stream', 'cache-control': 'no-store' },
  }));
  vi.stubGlobal('fetch', fetchMock);
  const request = new NextRequest('http://localhost/api/backend/v1/tabular/table/updates', { signal: abort.signal });
  const response = await GET(request, { params: Promise.resolve({ path: ['v1', 'tabular', 'table', 'updates'] }) });
  expect(response.headers.get('content-type')).toBe('text/event-stream');
  expect(await response.text()).toContain('tabular_changed');
  const forwarded = fetchMock.mock.calls[0][1];
  expect(forwarded.signal).toBe(request.signal);
  expect(forwarded.headers.get('authorization')).toBe('Bearer controlled-test-token');
  abort.abort();
  expect(forwarded.signal.aborted).toBe(true);
});
