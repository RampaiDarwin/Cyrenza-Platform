/**
 * Cyrenza Mock SSE Server
 *
 * Testing utilities for SSE streaming.
 */

// =============================================================================
// MOCK SSE SERVER
// =============================================================================

interface QueuedEvent {
  event: string;
  data: unknown;
  delay: number;
}

export class MockSSEServer {
  private handlers: Map<string, ((event: unknown) => void)[]> = new Map();
  private eventQueue: QueuedEvent[] = [];
  private isRunning = false;
  private timeouts: ReturnType<typeof setTimeout>[] = [];

  /**
   * Queue an event to be sent
   */
  queueEvent(event: string, data: unknown, delay = 0): this {
    this.eventQueue.push({ event, data, delay });
    return this;
  }

  /**
   * Queue chat stream events
   */
  queueChatStream(
    tokens: string[],
    options: { sources?: unknown[]; conversationId?: string } = {}
  ): this {
    const conversationId = options.conversationId || 'test-conv-1';

    this.queueEvent('message_start', {
      message: { id: 'test-message', role: 'assistant', conversation_id: conversationId },
    }, 0);

    let delay = 100;
    for (const token of tokens) {
      this.queueEvent('text_delta', { text: token }, delay);
      delay += 50;
    }

    // Provenance event (citation)
    if (options.sources) {
      for (const source of options.sources) {
        this.queueEvent('citation', source, delay);
        delay += 20;
      }
    }

    this.queueEvent('message_stop', { stop_reason: 'end_turn' }, delay);

    return this;
  }

  /**
   * Start processing events
   */
  async start(): Promise<void> {
    this.isRunning = true;

    for (const item of this.eventQueue) {
      if (!this.isRunning) break;

      await new Promise<void>((resolve) => {
        const timeout = setTimeout(() => {
          const handlers = this.handlers.get(item.event) || [];
          handlers.forEach((handler) => handler(item.data));
          resolve();
        }, item.delay);
        this.timeouts.push(timeout);
      });
    }

    this.eventQueue = [];
  }

  /**
   * Stop processing
   */
  stop(): void {
    this.isRunning = false;
    this.timeouts.forEach((t) => clearTimeout(t));
    this.timeouts = [];
  }

  /**
   * Register event handler
   */
  on(event: string, handler: (data: unknown) => void): () => void {
    if (!this.handlers.has(event)) {
      this.handlers.set(event, []);
    }
    this.handlers.get(event)!.push(handler);

    return () => {
      const handlers = this.handlers.get(event);
      if (handlers) {
        const index = handlers.indexOf(handler);
        if (index >= 0) handlers.splice(index, 1);
      }
    };
  }

  /**
   * Clear all
   */
  clear(): void {
    this.stop();
    this.handlers.clear();
    this.eventQueue = [];
  }
}

// =============================================================================
// MOCK SSE CLIENT FACTORY
// =============================================================================

export function createMockSSEClient() {
  const mockServer = new MockSSEServer();

  return {
    server: mockServer,
    client: {
      connect: () => mockServer.start(),
      disconnect: () => mockServer.stop(),
      on: (event: string, handler: (data: unknown) => void) => mockServer.on(event, handler),
      get status() {
        return {
          state: 'connected' as const,
          lastConnected: new Date(),
          reconnectAttempts: 0,
          error: null,
        };
      },
      get isConnected() {
        return true;
      },
    },
  };
}
