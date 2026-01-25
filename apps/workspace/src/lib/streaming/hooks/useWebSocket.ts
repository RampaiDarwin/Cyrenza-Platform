/**
 * Cyrenza useWebSocket Hook
 *
 * React hook for WebSocket connections and subscriptions.
 */

import { useEffect, useRef, useState, useCallback } from 'react';
import { getWebSocketClient, WebSocketClient } from '../websocket';
import type { ConnectionState, ConnectionStatus, WebSocketEventType } from '../types';

// =============================================================================
// TYPES
// =============================================================================

interface UseWebSocketOptions {
  autoConnect?: boolean;
  channels?: string[];
  onMessage?: (type: WebSocketEventType, payload: unknown) => void;
  onStateChange?: (state: ConnectionState) => void;
}

interface UseWebSocketReturn {
  status: ConnectionStatus;
  isConnected: boolean;
  connect: () => void;
  disconnect: () => void;
  send: <T>(type: WebSocketEventType, payload: T) => void;
  subscribe: <T>(event: WebSocketEventType, handler: (payload: T) => void) => () => void;
}

// =============================================================================
// HOOK
// =============================================================================

export function useWebSocket(options: UseWebSocketOptions = {}): UseWebSocketReturn {
  const { autoConnect = true, channels = [], onMessage, onStateChange } = options;

  const clientRef = useRef<WebSocketClient>(getWebSocketClient());
  const [status, setStatus] = useState<ConnectionStatus>({
    state: 'disconnected',
    lastConnected: undefined,
    reconnectAttempts: 0,
    error: undefined,
  });

  // Update status periodically
  useEffect(() => {
    const updateStatus = () => {
      const state = clientRef.current.getState?.() || 'disconnected';
      setStatus((prev) => ({
        ...prev,
        state,
        lastConnected: state === 'connected' ? new Date() : prev.lastConnected,
      }));
    };

    const interval = setInterval(updateStatus, 1000);
    updateStatus();

    return () => clearInterval(interval);
  }, []);

  // Auto connect
  useEffect(() => {
    if (autoConnect) {
      clientRef.current.connect();
    }
  }, [autoConnect]);

  // State change handler
  useEffect(() => {
    if (!onStateChange) return;

    const unsubscribe = clientRef.current.onStateChange?.(onStateChange);
    return unsubscribe;
  }, [onStateChange]);

  // Message handler
  useEffect(() => {
    if (!onMessage) return;

    // Subscribe to all message types
    const unsubscribes: (() => void)[] = [];

    const messageTypes: WebSocketEventType[] = [
      'notification',
      'workflow_update',
      'task_update',
      'presence',
    ];

    messageTypes.forEach((type) => {
      const unsub = clientRef.current.on(type, (payload) => {
        onMessage(type, payload);
      });
      if (unsub) unsubscribes.push(unsub);
    });

    return () => {
      unsubscribes.forEach((unsub) => unsub());
    };
  }, [onMessage]);

  // Channel subscriptions
  useEffect(() => {
    if (channels.length === 0) return;

    // For now, channels are handled via event types
    // Future: implement channel-based subscriptions
    return;
  }, [channels]);

  // Connect function
  const connect = useCallback(() => {
    clientRef.current.connect();
  }, []);

  // Disconnect function
  const disconnect = useCallback(() => {
    clientRef.current.disconnect();
  }, []);

  // Send function
  const send = useCallback(<T>(type: WebSocketEventType, payload: T) => {
    clientRef.current.send(type, payload);
  }, []);

  // Subscribe function
  const subscribe = useCallback(<T>(event: WebSocketEventType, handler: (payload: T) => void) => {
    return clientRef.current.on(event, handler);
  }, []);

  return {
    status,
    isConnected: status.state === 'connected',
    connect,
    disconnect,
    send,
    subscribe,
  };
}
