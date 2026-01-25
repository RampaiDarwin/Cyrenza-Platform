/**
 * Cyrenza Mock WebSocket Server
 *
 * Testing utilities for WebSocket connections.
 */

import type { WebSocketEventType } from '../types';

// =============================================================================
// MOCK WEBSOCKET SERVER
// =============================================================================

interface MockMessage {
  type: WebSocketEventType;
  channel?: string;
  payload: unknown;
  id: string;
  timestamp: number;
}

export class MockWebSocketServer {
  private subscribers: Map<string, Set<(payload: unknown) => void>> = new Map();
  private messageHandler: ((message: MockMessage) => void) | null = null;
  private timeouts: ReturnType<typeof setTimeout>[] = [];

  /**
   * Simulate receiving a message
   */
  receive(type: WebSocketEventType, payload: unknown, channel?: string): void {
    const message: MockMessage = {
      type,
      channel,
      payload,
      id: crypto.randomUUID(),
      timestamp: Date.now(),
    };

    if (this.messageHandler) {
      this.messageHandler(message);
    }

    if (channel && this.subscribers.has(channel)) {
      this.subscribers.get(channel)!.forEach((handler) => handler(payload));
    }
  }

  /**
   * Simulate workflow run events
   */
  simulateWorkflowRun(
    instanceId: string,
    workflowId: string,
    steps: Array<{ id: string; name: string; duration: number }>
  ): void {
    // Started event
    const startTimeout = setTimeout(() => {
      this.receive('notification', {
        type: 'started',
        instance_id: instanceId,
        workflow_id: workflowId,
      });
    }, 100);
    this.timeouts.push(startTimeout);

    let delay = 200;
    for (const step of steps) {
      // Step started
      const stepStartTimeout = setTimeout(() => {
        this.receive('notification', {
          type: 'step_started',
          instance_id: instanceId,
          workflow_id: workflowId,
          step_id: step.id,
          step_name: step.name,
        });
      }, delay);
      this.timeouts.push(stepStartTimeout);

      delay += step.duration;

      // Step completed
      const stepEndTimeout = setTimeout(() => {
        this.receive('notification', {
          type: 'step_completed',
          instance_id: instanceId,
          workflow_id: workflowId,
          step_id: step.id,
          step_name: step.name,
          outputs: {},
        });
      }, delay);
      this.timeouts.push(stepEndTimeout);

      delay += 100;
    }

    // Completed event
    const completeTimeout = setTimeout(() => {
      this.receive('notification', {
        type: 'completed',
        instance_id: instanceId,
        workflow_id: workflowId,
        outputs: {},
      });
    }, delay);
    this.timeouts.push(completeTimeout);
  }

  /**
   * Simulate notification
   */
  simulateNotification(notification: {
    id: string;
    type: string;
    title: string;
    message?: string;
  }): void {
    this.receive('notification', {
      ...notification,
      timestamp: new Date().toISOString(),
      read: false,
    });
  }

  /**
   * Set message handler
   */
  onMessage(handler: (message: MockMessage) => void): () => void {
    this.messageHandler = handler;
    return () => {
      this.messageHandler = null;
    };
  }

  /**
   * Subscribe to channel
   */
  subscribe(channel: string, handler: (payload: unknown) => void): () => void {
    if (!this.subscribers.has(channel)) {
      this.subscribers.set(channel, new Set());
    }
    this.subscribers.get(channel)!.add(handler);

    return () => {
      this.subscribers.get(channel)?.delete(handler);
    };
  }

  /**
   * Clear all
   */
  clear(): void {
    this.subscribers.clear();
    this.messageHandler = null;
    this.timeouts.forEach((t) => clearTimeout(t));
    this.timeouts = [];
  }
}

// =============================================================================
// MOCK WEBSOCKET CLIENT FACTORY
// =============================================================================

export function createMockWebSocketClient() {
  const mockServer = new MockWebSocketServer();

  return {
    server: mockServer,
    client: {
      connect: () => {},
      disconnect: () => mockServer.clear(),
      send: (_type: WebSocketEventType, _payload: unknown) => {},
      subscribe: (channel: string, handler: (payload: unknown) => void) => {
        return mockServer.subscribe(channel, handler);
      },
      onMessage: (handler: (message: MockMessage) => void) => {
        return mockServer.onMessage(handler);
      },
      on: (event: string, handler: (payload: unknown) => void) => {
        return mockServer.subscribe(event, handler);
      },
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
      getState: () => 'connected' as const,
    },
  };
}
