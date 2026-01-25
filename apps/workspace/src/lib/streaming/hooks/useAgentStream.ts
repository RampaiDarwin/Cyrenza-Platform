/**
 * Cyrenza useAgentStream Hook
 *
 * Convenience hook for agent execution streaming.
 */

import { useCallback, useRef, useState } from 'react';
import { AgentStreamHandler, executeAgentStream } from '../handlers/agentHandler';
import type { AgentExecuteRequest, AgentStreamCallbacks, AgentExecuteResult } from '../handlers/agentHandler';
import type { SourceReference } from '../types';

// =============================================================================
// TYPES
// =============================================================================

interface UseAgentStreamState {
  isExecuting: boolean;
  executionId: string | null;
  content: string;
  thinking: string;
  artifacts: { id: string; type: string; title: string }[];
  sources: SourceReference[];
  error: string | null;
  result: AgentExecuteResult | null;
}

interface UseAgentStreamReturn extends UseAgentStreamState {
  execute: (request: AgentExecuteRequest) => void;
  cancel: () => void;
  reset: () => void;
}

// =============================================================================
// HOOK
// =============================================================================

export function useAgentStream(callbacks?: AgentStreamCallbacks): UseAgentStreamReturn {
  const handlerRef = useRef<AgentStreamHandler | null>(null);
  const [state, setState] = useState<UseAgentStreamState>({
    isExecuting: false,
    executionId: null,
    content: '',
    thinking: '',
    artifacts: [],
    sources: [],
    error: null,
    result: null,
  });

  const execute = useCallback((request: AgentExecuteRequest) => {
    // Cancel previous execution
    if (handlerRef.current) {
      handlerRef.current.cancel();
    }

    // Reset state
    setState({
      isExecuting: true,
      executionId: null,
      content: '',
      thinking: '',
      artifacts: [],
      sources: [],
      error: null,
      result: null,
    });

    // Start new execution
    handlerRef.current = executeAgentStream(request, {
      ...callbacks,
      onStart: (executionId) => {
        setState((s) => ({ ...s, executionId }));
        callbacks?.onStart?.(executionId);
      },
      onToken: (token, fullContent) => {
        setState((s) => ({ ...s, content: fullContent }));
        callbacks?.onToken?.(token, fullContent);
      },
      onThinking: (thought) => {
        setState((s) => ({ ...s, thinking: thought }));
        callbacks?.onThinking?.(thought);
      },
      onArtifact: (artifact) => {
        setState((s) => ({ ...s, artifacts: [...s.artifacts, artifact] }));
        callbacks?.onArtifact?.(artifact);
      },
      onDone: (result) => {
        setState((s) => ({
          ...s,
          isExecuting: false,
          result,
          sources: result.sources,
        }));
        callbacks?.onDone?.(result);
      },
      onError: (error) => {
        setState((s) => ({ ...s, isExecuting: false, error: error.message }));
        callbacks?.onError?.(error);
      },
    });
  }, [callbacks]);

  const cancel = useCallback(() => {
    if (handlerRef.current) {
      handlerRef.current.cancel();
      handlerRef.current = null;
    }
    setState((s) => ({ ...s, isExecuting: false }));
  }, []);

  const reset = useCallback(() => {
    cancel();
    setState({
      isExecuting: false,
      executionId: null,
      content: '',
      thinking: '',
      artifacts: [],
      sources: [],
      error: null,
      result: null,
    });
  }, [cancel]);

  return {
    ...state,
    execute,
    cancel,
    reset,
  };
}
