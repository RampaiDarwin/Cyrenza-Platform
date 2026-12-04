import { afterEach, expect, it, vi } from 'vitest';
import { streamTabular } from '@/lib/streaming/sse';

function response() {
  let source!: ReadableStreamDefaultController<Uint8Array>;
  const cancel = vi.fn();
  const body = new ReadableStream<Uint8Array>({ start: (controller) => { source = controller; }, cancel });
  return { response: new Response(body, { headers: { 'content-type': 'text/event-stream' } }), source, cancel };
}
const encode = (text: string) => new TextEncoder().encode(text);
const change = (id = 'connection:1', table = 'table') => `event: tabular_changed\r\nid: ${id}\r\ndata: {"tabular_id":"${table}"}\r\n\r\n`;
afterEach(() => { vi.unstubAllGlobals(); vi.useRealTimers(); });

it('stops live-table delivery before unload cancellation can trigger a reconnect', async () => {
  const wire = response();
  const fetchMock = vi.fn().mockResolvedValue(wire.response);
  vi.stubGlobal('fetch', fetchMock);
  const onError = vi.fn();
  const connection = streamTabular({ url: '/updates', tabularId: 'table', onChange: vi.fn(), onError });
  await vi.waitFor(() => expect(connection.state).toBe('connected'));
  window.dispatchEvent(new Event('beforeunload'));
  await vi.waitFor(() => expect(wire.cancel).toHaveBeenCalled());
  expect(connection.state).toBe('disconnected');
  expect(onError).not.toHaveBeenCalled();
  expect(fetchMock).toHaveBeenCalledTimes(1);
});

it('releases a live-table reader on page exit without reporting revocation or retrying', async () => {
  const wire = response();
  const fetchMock = vi.fn().mockResolvedValue(wire.response);
  vi.stubGlobal('fetch', fetchMock);
  const onError = vi.fn();
  const connection = streamTabular({ url: '/updates', tabularId: 'table', onChange: vi.fn(), onError });
  await vi.waitFor(() => expect(connection.state).toBe('connected'));
  window.dispatchEvent(new Event('pagehide'));
  await vi.waitFor(() => expect(wire.cancel).toHaveBeenCalled());
  expect(connection.state).toBe('disconnected');
  expect(onError).not.toHaveBeenCalled();
  expect(fetchMock).toHaveBeenCalledTimes(1);
});

it('does not cancel a browser-preserved page as if it had been unloaded', async () => {
  const wire = response();
  vi.stubGlobal('fetch', vi.fn().mockResolvedValue(wire.response));
  const connection = streamTabular({ url: '/updates', tabularId: 'table', onChange: vi.fn(), onError: vi.fn() });
  await vi.waitFor(() => expect(connection.state).toBe('connected'));
  const preserved = new Event('pagehide');
  Object.defineProperty(preserved, 'persisted', { value: true });
  window.dispatchEvent(preserved);
  expect(wire.cancel).not.toHaveBeenCalled();
  connection.abort();
  await vi.waitFor(() => expect(wire.cancel).toHaveBeenCalled());
});

it('handles split frames, ignores narration/other tables and does not refresh on heartbeat', async () => {
  const wire = response();
  vi.stubGlobal('fetch', vi.fn().mockResolvedValue(wire.response));
  const onChange = vi.fn(), onError = vi.fn();
  const connection = streamTabular({ url: '/api/backend/v1/tabular/table/updates', tabularId: 'table', onChange, onError });
  await vi.waitFor(() => expect(connection.state).toBe('connected'));
  const frame = change();
  for (const piece of [frame.slice(0, 13), frame.slice(13, 32), frame.slice(32)]) wire.source.enqueue(encode(piece));
  await vi.waitFor(() => expect(onChange).toHaveBeenCalledTimes(1));
  wire.source.enqueue(encode(change() + change('connection:2', 'unrelated') + 'event: ping\ndata: {}\n\n' + 'event: activity\ndata: {"label":"Producing the document"}\n\n'));
  wire.source.enqueue(encode(change('connection:3')));
  await vi.waitFor(() => expect(onChange).toHaveBeenCalledTimes(2));
  expect(onError).not.toHaveBeenCalled();
  connection.abort();
  await vi.waitFor(() => expect(wire.cancel).toHaveBeenCalled());
  expect(onError).not.toHaveBeenCalled();
});

it('accepts the initial resync on every reconnect and reports unexpected EOF', async () => {
  const fetchMock = vi.fn().mockImplementation(() => new Response(change(), { headers: { 'content-type': 'text/event-stream' } }));
  vi.stubGlobal('fetch', fetchMock);
  const onChange = vi.fn(), onError = vi.fn();
  const options = { url: '/api/backend/v1/tabular/table/updates', tabularId: 'table', onChange, onError };
  streamTabular(options);
  await vi.waitFor(() => expect(onError).toHaveBeenCalledTimes(1));
  streamTabular(options);
  await vi.waitFor(() => expect(onError).toHaveBeenCalledTimes(2));
  expect(onChange).toHaveBeenCalledTimes(2);
  expect(onError).toHaveBeenLastCalledWith(expect.objectContaining({ recoverable: true }));
  expect(fetchMock.mock.calls[1][1].headers).not.toHaveProperty('Last-Event-ID');
  expect(fetchMock.mock.calls[1][1]).toMatchObject({ method: 'GET', credentials: 'same-origin', cache: 'no-store' });
});

it.each([401, 403, 404, 410])('does not retry HTTP %s as a network failure', async (status) => {
  vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response('{}', { status })));
  const onError = vi.fn();
  streamTabular({ url: '/updates', tabularId: 'table', onChange: vi.fn(), onError });
  await vi.waitFor(() => expect(onError).toHaveBeenCalledWith(expect.objectContaining({ error_code: 'ACCESS_REVOKED', recoverable: false })));
});

it('stops and releases the reader after a terminal revocation frame', async () => {
  const wire = response();
  vi.stubGlobal('fetch', vi.fn().mockResolvedValue(wire.response));
  const onError = vi.fn(), onChange = vi.fn();
  streamTabular({ url: '/updates', tabularId: 'table', onChange, onError });
  wire.source.enqueue(encode('event: stream_error\nid: error\ndata: {"error_code":"ACCESS_REVOKED","recoverable":false}\n\n' + change()));
  await vi.waitFor(() => expect(onError).toHaveBeenCalledTimes(1));
  await vi.waitFor(() => expect(wire.cancel).toHaveBeenCalled());
  expect(onChange).not.toHaveBeenCalled();
});

it('detects a stalled subscription and releases it instead of showing an indefinitely current table', async () => {
  vi.useFakeTimers();
  const wire = response();
  vi.stubGlobal('fetch', vi.fn().mockResolvedValue(wire.response));
  const onError = vi.fn();
  streamTabular({ url: '/updates', tabularId: 'table', onChange: vi.fn(), onError });
  await vi.advanceTimersByTimeAsync(0);
  await vi.advanceTimersByTimeAsync(30_000);
  expect(onError).toHaveBeenCalledWith(expect.objectContaining({ error_code: 'STREAM_STALLED', recoverable: true }));
  expect(wire.cancel).toHaveBeenCalled();
});
