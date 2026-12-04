import { afterEach, describe, expect, it, vi } from 'vitest';

import { streamChat } from '@/lib/streaming/sse';

function sseResponse(frames: string[]): Response {
  const encoder = new TextEncoder();
  return new Response(new ReadableStream({
    start(controller) {
      frames.forEach((frame) => controller.enqueue(encoder.encode(frame)));
      controller.close();
    },
  }), { status: 200, headers: { 'Content-Type': 'text/event-stream' } });
}

describe('public Assistant stream contract', () => {
  afterEach(() => vi.unstubAllGlobals());

  it.each([401, 403, 404, 410])('identifies HTTP %s as access loss so embedded clients can hide cached work', async status => {
    const onError = vi.fn();
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response(JSON.stringify({ detail: 'Unavailable' }), { status })));
    streamChat({ url: '/api/backend/v1/chat/completions', onError });
    await vi.waitFor(() => expect(onError).toHaveBeenCalledWith(expect.objectContaining({ error_code: 'ACCESS_REVOKED', recoverable: false })));
  });

  it('reports an early EOF as recoverable instead of silently leaving the turn active', async () => {
    const onError = vi.fn();
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(sseResponse([
      'event: text_delta\nid: 1\ndata: {"stream_id":"s","text":"Partial"}\n\n',
    ])));
    streamChat({ url: '/api/backend/v1/chat/completions', onError });
    await vi.waitFor(() => expect(onError).toHaveBeenCalledWith(expect.objectContaining({
      error_code: 'STREAM_INTERRUPTED', recoverable: true,
    })));
    expect(onError).toHaveBeenCalledTimes(1);
  });

  it('exposes the stream identity before the first token so Stop can target execution', async () => {
    const onStreamId = vi.fn();
    const cancel = vi.fn();
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response(new ReadableStream({
      cancel,
    }), { headers: { 'x-stream-id': 'early-stream' } })));
    const connection = streamChat({ url: '/api/backend/v1/chat/completions', onStreamId });
    await vi.waitFor(() => expect(onStreamId).toHaveBeenCalledWith('early-stream'));
    connection.abort();
    await vi.waitFor(() => expect(cancel).toHaveBeenCalled());
  });

  it('renders product events without reconstructing private tool execution', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(sseResponse([
      'event: message_start\nid: 1\ndata: {"stream_id":"stream-1","message":{"id":"message-1","role":"assistant","conversation_id":"conversation-1"}}\n\n',
      'event: activity\nid: 2\ndata: {"stream_id":"stream-1","activity_id":"activity-1","status":"running","label":"Reading the evidence"}\n\n',
      'event: text_delta\nid: 3\ndata: {"stream_id":"stream-1","text":"The comparison is ready."}\n\n',
      'event: citation\nid: 4\ndata: {"stream_id":"stream-1","citation":{"kind":"prov","ordinal":1,"marker_id":"source-1"}}\n\n',
      'event: tool_result\nid: private-1\ndata: {"stream_id":"stream-1","tool_name":"internal_tool","output":"must never render"}\n\n',
      'event: result\nid: 5\ndata: {"stream_id":"stream-1","result_id":"result-1","kind":"presentation","presentation":{"kind":"comparison","title":"Lender comparison","columns":[{"key":"lender","label":"Lender"}],"rows":[{"values":{"lender":"First Bank"}}]}}\n\n',
      'event: user_action\nid: 6\ndata: {"stream_id":"stream-1","choice_id":"choice-1","prompt_text":"Use the downside case?","options":[{"id":"yes","label":"Yes"}],"action_kind":"choice","reason":"material_choice"}\n\n',
      'event: message_stop\nid: 7\ndata: {"stream_id":"stream-1","stop_reason":"end_turn"}\n\n',
    ])));

    const deltas: string[] = [];
    const results: string[] = [];
    const actions: string[] = [];
    const eventIds: string[] = [];
    let citationCount = 0;
    let stopReason = '';
    let resolveStop: (() => void) | undefined;
    const stopped = new Promise<void>((resolve) => { resolveStop = resolve; });

    const connection = streamChat({
      url: '/api/backend/v1/chat/completions',
      body: { workspace_id: 'workspace-1', message: 'Compare these proposals.' },
      onTextDelta: (event) => deltas.push(event.text),
      onCitation: () => { citationCount += 1; },
      onResult: (event) => results.push(event.presentation?.title || event.document?.title || ''),
      onUserAction: (event) => actions.push(event.prompt_text),
      onMessageStop: (event) => {
        stopReason = event.stop_reason;
        resolveStop?.();
      },
      onLastEventId: (eventId) => eventIds.push(eventId),
    });

    await stopped;

    expect(deltas).toEqual(['The comparison is ready.']);
    expect(citationCount).toBe(1);
    expect(results).toEqual(['Lender comparison']);
    expect(actions).toEqual(['Use the downside case?']);
    expect(stopReason).toBe('end_turn');
    expect(eventIds).toEqual(['1', '2', '3', '4', 'private-1', '5', '6', '7']);
    expect(connection.lastEventId).toBe('7');
  });
});
