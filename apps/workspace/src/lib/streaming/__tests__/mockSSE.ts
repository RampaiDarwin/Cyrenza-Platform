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
    options: { thinking?: string; sources?: unknown[]; conversationId?: string } = {}
  ): this {
    const conversationId = options.conversationId || 'test-conv-1';

    // Start event
    this.queueEvent('message', { conversation_id: conversationId }, 0);

    // Thinking event
    if (options.thinking) {
      this.queueEvent('thinking', { text: options.thinking, status: 'thinking' }, 100);
    }

    // Token events (chunk)
    let delay = 200;
    for (const token of tokens) {
      this.queueEvent('chunk', { content: token, is_final: false }, delay);
      delay += 50;
    }

    // Provenance event (citation)
    if (options.sources) {
      for (const source of options.sources) {
        this.queueEvent('citation', source, delay);
        delay += 20;
      }
    }

    // Done event
    this.queueEvent('done', { 
      conversation_id: conversationId,
      message_id: `msg-${Date.now()}`,
      tokens_used: tokens.join('').length * 4 
    }, delay);

    return this;
  }

  /**
   * Queue agent execution events
   */
  queueAgentStream(
    tokens: string[],
    options: { thinking?: string; artifacts?: unknown[] } = {}
  ): this {
    const executionId = `exec-${Date.now()}`;

    // Start event
    this.queueEvent('message', { execution_id: executionId }, 0);

    // Thinking event
    if (options.thinking) {
      this.queueEvent('thinking', { text: options.thinking, status: 'thinking' }, 100);
    }

    // Token events (chunk)
    let delay = 200;
    for (const token of tokens) {
      this.queueEvent('chunk', { content: token, is_final: false }, delay);
      delay += 50;
    }

    // Artifact events
    if (options.artifacts) {
      for (const artifact of options.artifacts) {
        this.queueEvent('artifact', artifact, delay);
        delay += 50;
      }
    }

    // Done event
    this.queueEvent('done', { 
      conversation_id: executionId,
      message_id: `msg-${Date.now()}`,
      tokens_used: tokens.join('').length * 4 
    }, delay);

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
