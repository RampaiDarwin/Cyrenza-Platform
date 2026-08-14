import { creApi, type TabularRunEvent, type TabularRunEventName } from './cre';

export type TabularRunStreamState =
  | 'connecting'
  | 'streaming'
  | 'reconnecting'
  | 'completed'
  | 'cancelled'
  | 'error';

export interface TabularRunStreamOptions {
  dealId: string;
  reviewId: string;
  runId: string;
  after?: number;
  maxReconnects?: number;
  signal?: AbortSignal;
  onEvent: (name: TabularRunEventName, event: TabularRunEvent) => void;
  onStateChange?: (state: TabularRunStreamState) => void;
  onError?: (error: Error) => void;
}

export interface TabularRunStreamController {
  abort: () => void;
  readonly lastSequence: number;
}

interface ParsedSseEvent {
  event: string;
  id: string;
  data: string;
}

function parseSseBlock(block: string): ParsedSseEvent | null {
  let event = 'message';
  let id = '';
  const data: string[] = [];

  block.split(/\r?\n/).forEach((line) => {
    if (!line || line.startsWith(':')) return;
    const separator = line.indexOf(':');
    const field = separator >= 0 ? line.slice(0, separator) : line;
    const value = separator >= 0 ? line.slice(separator + 1).replace(/^ /, '') : '';
    if (field === 'event') event = value;
    if (field === 'id') id = value;
    if (field === 'data') data.push(value);
  });

  if (data.length === 0) return null;
  return { event, id, data: data.join('\n') };
}

function isTabularEventName(value: string): value is TabularRunEventName {
  return [
    'run_started',
    'cell_completed',
    'cell_failed',
    'run_failed',
    'run_cancelled',
    'run_completed',
  ].includes(value);
}

/**
 * Stream one durable Tabular run through the authenticated same-origin BFF.
 * Reconnection uses the backend's `after` cursor, so completed cells are never
 * re-executed or lost merely because the browser connection changed.
 */
export function streamTabularRun(
  options: TabularRunStreamOptions,
): TabularRunStreamController {
  const controller = new AbortController();
  let lastSequence = options.after ?? 0;
  let reconnects = 0;
  let terminal = false;

  const abort = () => {
    terminal = true;
    controller.abort();
  };
  options.signal?.addEventListener('abort', abort, { once: true });

  const connect = async (): Promise<void> => {
    options.onStateChange?.(reconnects === 0 ? 'connecting' : 'reconnecting');
    const response = await fetch(
      creApi.getTabularRunEventsUrl(
        options.dealId,
        options.reviewId,
        options.runId,
        lastSequence,
      ),
      {
        method: 'GET',
        credentials: 'same-origin',
        headers: { Accept: 'text/event-stream' },
        signal: controller.signal,
      },
    );
    if (!response.ok || !response.body) {
      throw new Error(`Tabular event stream failed (${response.status})`);
    }
    options.onStateChange?.('streaming');
    const reader = response.body.getReader();
    const decoder = new TextDecoder();
    let buffer = '';
    while (!terminal) {
      const { done, value } = await reader.read();
      buffer += decoder.decode(value, { stream: !done });
      const blocks = buffer.split(/\r?\n\r?\n/);
      buffer = blocks.pop() ?? '';
      for (const block of blocks) {
        const parsed = parseSseBlock(block);
        if (!parsed || !isTabularEventName(parsed.event)) continue;
        const event = JSON.parse(parsed.data) as TabularRunEvent;
        const sequence = Number(parsed.id || event.sequence || 0);
        if (Number.isFinite(sequence)) lastSequence = Math.max(lastSequence, sequence);
        options.onEvent(parsed.event, event);
        if (parsed.event === 'run_completed') {
          terminal = true;
          options.onStateChange?.('completed');
        } else if (parsed.event === 'run_cancelled') {
          terminal = true;
          options.onStateChange?.('cancelled');
        } else if (parsed.event === 'run_failed') {
          terminal = true;
          options.onStateChange?.('error');
          options.onError?.(new Error(event.error || 'Tabular run failed'));
        }
      }
      if (done) break;
    }
  };

  const run = async (): Promise<void> => {
    while (!terminal) {
      try {
        await connect();
        if (!terminal) {
          reconnects += 1;
          if (reconnects > (options.maxReconnects ?? 5)) {
            throw new Error('Tabular event stream reconnect limit exceeded');
          }
        }
      } catch (error) {
        if (controller.signal.aborted || terminal) return;
        reconnects += 1;
        if (reconnects > (options.maxReconnects ?? 5)) {
          const streamError = error instanceof Error ? error : new Error(String(error));
          terminal = true;
          options.onStateChange?.('error');
          options.onError?.(streamError);
          return;
        }
        await new Promise((resolve) => setTimeout(resolve, Math.min(250 * 2 ** reconnects, 4000)));
      }
    }
  };
  void run();

  return {
    abort,
    get lastSequence() {
      return lastSequence;
    },
  };
}
