/**
 * Cyrenza useSSE Hook — Content-Block Model
 *
 * React hook for SSE streaming connections using the Anthropic-aligned
 * content-block event model (message_start, content_block_delta, etc.).
 */

import { useEffect, useRef, useState, useCallback } from 'react';
import { streamChat } from '../sse';
import type { SSEConnection } from '../sse';
import type {
  ConnectionState,
  ConnectionStatus,
  MessageStartEvent,
  ContentBlockDeltaEvent,
  MessageDeltaEvent,
  StreamErrorEvent,
} from '../types';

// =============================================================================
// TYPES
// =============================================================================

interface UseSSEOptions {
  url: string;
  body?: Record<string, unknown>;
  autoConnect?: boolean;

  /** Called for each content_block_delta with a text_delta. */
  onBlockDelta?: (event: ContentBlockDeltaEvent) => void;

  /** Called when message_stop fires (stream complete). No payload — use onMessageDelta for metadata. */
  onMessageStop?: () => void;

  /** Called on message_start with model / agent metadata. */
  onMessageStart?: (event: MessageStartEvent) => void;

  /** Called on message_delta with stop_reason + token usage. */
  onMessageDelta?: (event: MessageDeltaEvent) => void;

  /** Called on error. Uses `.error_code` and `.error_message`. */
  onError?: (error: StreamErrorEvent) => void;

  onStateChange?: (state: ConnectionState) => void;
}

interface UseSSEReturn {
  status: ConnectionStatus;
  isConnected: boolean;
  isStreaming: boolean;
  content: string;
  connect: (body?: Record<string, unknown>) => void;
  disconnect: () => void;
  reset: () => void;
}

// =============================================================================
// HOOK
// =============================================================================

export function useSSE(options: UseSSEOptions): UseSSEReturn {
  const {
    url,
    body,
    autoConnect = false,
    onBlockDelta,
    onMessageStop,
    onMessageStart,
    onMessageDelta,
    onError,
    onStateChange,
  } = options;

  const connectionRef = useRef<SSEConnection | null>(null);
  const [status, setStatus] = useState<ConnectionStatus>({
    state: 'disconnected',
    lastConnected: undefined,
    reconnectAttempts: 0,
    error: undefined,
  });
  const [content, setContent] = useState('');
  const [isStreaming, setIsStreaming] = useState(false);

  // Connect function
  const connect = useCallback((bodyOverride?: Record<string, unknown>) => {
    // Disconnect existing connection
    if (connectionRef.current) {
      connectionRef.current.abort();
    }

    // Reset state
    setContent('');
    setIsStreaming(true);
    setStatus((s) => ({ ...s, state: 'connecting' }));

    // Create new connection using content-block model callbacks
    connectionRef.current = streamChat({
      url,
      body: bodyOverride || body,

      onMessageStart: (event) => {
        onMessageStart?.(event);
      },

      onBlockDelta: (event) => {
        // Accumulate text deltas into local content state
        const delta = event.delta;
        if (delta.type === 'text_delta') {
          setContent((prev) => prev + delta.text);
        }
        onBlockDelta?.(event);
      },

      onMessageDelta: (event) => {
        onMessageDelta?.(event);
      },

      onMessageStop: () => {
        setIsStreaming(false);
        setStatus((s) => ({ ...s, state: 'disconnected' }));
        onMessageStop?.();
      },

      onError: (error) => {
        setIsStreaming(false);
        const errorMessage = error.error_message || 'Unknown error';
        setStatus((s) => ({ ...s, state: 'error', error: errorMessage }));
        onError?.(error);
      },

      onStateChange: (state) => {
        setStatus((s) => ({
          ...s,
          state,
          lastConnected: state === 'connected' ? new Date() : s.lastConnected,
        }));
        onStateChange?.(state);
      },
    });
  }, [url, body, onBlockDelta, onMessageStop, onMessageStart, onMessageDelta, onError, onStateChange]);

  // Disconnect function
  const disconnect = useCallback(() => {
    if (connectionRef.current) {
      connectionRef.current.abort();
      connectionRef.current = null;
    }
    setIsStreaming(false);
    setStatus((s) => ({ ...s, state: 'disconnected' }));
  }, []);

  // Reset function
  const reset = useCallback(() => {
    disconnect();
    setContent('');
  }, [disconnect]);

  // Auto connect
  useEffect(() => {
    if (autoConnect) {
      connect();
    }
  }, [autoConnect, connect]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (connectionRef.current) {
        connectionRef.current.abort();
      }
    };
  }, []);

  return {
    status,
    isConnected: status.state === 'connected',
    isStreaming,
    content,
    connect,
    disconnect,
    reset,
  };
}
