/**
 * Cyrenza useSSE Hook
 *
 * React hook for SSE streaming connections.
 */

import { useEffect, useRef, useState, useCallback } from 'react';
import { streamChat } from '../sse';
import type { SSEConnection } from '../sse';
import type { ConnectionState, ConnectionStatus } from '../types';

// =============================================================================
// TYPES
// =============================================================================

interface UseSSEOptions {
  url: string;
  body?: Record<string, unknown>;
  autoConnect?: boolean;
  onChunk?: (content: string) => void;
  onDone?: (data: { conversationId: string; messageId: string; tokensUsed?: number }) => void;
  onError?: (error: { code: string; message: string }) => void;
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
  const { url, body, autoConnect = false, onChunk, onDone, onError, onStateChange } = options;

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

    // Create new connection
    connectionRef.current = streamChat({
      url,
      body: bodyOverride || body,
      onChunk: ({ content: chunk }) => {
        setContent((prev) => prev + chunk);
        onChunk?.(chunk);
      },
      onDone: ({ conversation_id, message_id, tokens_used }) => {
        setIsStreaming(false);
        setStatus((s) => ({ ...s, state: 'disconnected' }));
        onDone?.({ conversationId: conversation_id || '', messageId: message_id || '', tokensUsed: tokens_used });
      },
      onError: (error) => {
        setIsStreaming(false);
        const errorMessage = error.error_message || error.message || 'Unknown error';
        const errorCode = error.error_code || error.code || 'STREAM_ERROR';
        setStatus((s) => ({ ...s, state: 'error', error: errorMessage }));
        onError?.({ code: errorCode, message: errorMessage });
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
  }, [url, body, onChunk, onDone, onError, onStateChange]);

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
