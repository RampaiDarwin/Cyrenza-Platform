import { afterEach, describe, expect, it, vi } from 'vitest';

import { streamTabularRun } from '@/lib/api/tabular';

function sseResponse(chunks: string[]): Response {
  const encoder = new TextEncoder();
  return new Response(new ReadableStream({
    start(controller) {
      chunks.forEach((chunk) => controller.enqueue(encoder.encode(chunk)));
      controller.close();
    },
  }), { status: 200, headers: { 'Content-Type': 'text/event-stream' } });
}

describe('Tabular run stream contract', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('streams cell progress and preserves the replay sequence', async () => {
    const fetchMock = vi.fn().mockResolvedValue(sseResponse([
      'event: run_started\nid: 1\ndata: {"run_id":"run-1","review_id":"review-1","sequence":1}\n\n',
      'event: cell_completed\nid: 2\ndata: {"run_id":"run-1","review_id":"review-1","sequence":2,"cell_id":"cell-1"}\n\n'
        + 'event: run_completed\nid: 3\ndata: {"run_id":"run-1","review_id":"review-1","sequence":3,"status":"completed"}\n\n',
    ]));
    vi.stubGlobal('fetch', fetchMock);
    const events: string[] = [];
    const states: string[] = [];
    const controller = streamTabularRun({
      dealId: 'deal-1', reviewId: 'review-1', runId: 'run-1',
      onEvent: (name) => events.push(name),
      onStateChange: (state) => states.push(state),
    });
    await vi.waitFor(() => expect(events).toEqual([
      'run_started', 'cell_completed', 'run_completed',
    ]));
    expect(controller.lastSequence).toBe(3);
    expect(states).toEqual(['connecting', 'streaming', 'completed']);
    expect(fetchMock).toHaveBeenCalledWith(
      '/api/backend/v1/deals/deal-1/tabular-reviews/review-1/runs/run-1/events',
      expect.objectContaining({ method: 'GET', credentials: 'same-origin' }),
    );
  });

  it('reconnects from the last durable event sequence', async () => {
    const fetchMock = vi.fn()
      .mockResolvedValueOnce(sseResponse([
        'event: run_started\nid: 1\ndata: {"run_id":"run-2","review_id":"review-2","sequence":1}\n\n',
      ]))
      .mockResolvedValueOnce(sseResponse([
        'event: cell_completed\nid: 2\ndata: {"run_id":"run-2","review_id":"review-2","sequence":2,"cell_id":"cell-2"}\n\n'
          + 'event: run_completed\nid: 3\ndata: {"run_id":"run-2","review_id":"review-2","sequence":3,"status":"completed"}\n\n',
      ]));
    vi.stubGlobal('fetch', fetchMock);
    const events: string[] = [];
    const states: string[] = [];
    const controller = streamTabularRun({
      dealId: 'deal-2', reviewId: 'review-2', runId: 'run-2',
      onEvent: (name) => events.push(name),
      onStateChange: (state) => states.push(state),
    });

    await vi.waitFor(() => expect(events).toEqual([
      'run_started', 'cell_completed', 'run_completed',
    ]));
    expect(controller.lastSequence).toBe(3);
    expect(states).toContain('reconnecting');
    expect(fetchMock.mock.calls[1]?.[0]).toBe(
      '/api/backend/v1/deals/deal-2/tabular-reviews/review-2/runs/run-2/events?after=1',
    );
  });
});
