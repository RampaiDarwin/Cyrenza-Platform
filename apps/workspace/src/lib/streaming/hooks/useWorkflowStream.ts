/**
 * Cyrenza useWorkflowStream Hook
 *
 * Hook for subscribing to workflow instance updates.
 */

import { useEffect, useRef, useState, useCallback } from 'react';
import { WorkflowStreamHandler, subscribeToWorkflow } from '../handlers/workflowHandler';
import type { WorkflowStreamCallbacks } from '../handlers/workflowHandler';

// =============================================================================
// TYPES
// =============================================================================

interface UseWorkflowStreamState {
  isSubscribed: boolean;
  status: 'idle' | 'running' | 'completed' | 'failed';
  currentStep: { id: string; name: string } | null;
  completedSteps: string[];
  outputs: Record<string, unknown>;
  error: string | null;
}

interface UseWorkflowStreamReturn extends UseWorkflowStreamState {
  subscribe: () => void;
  unsubscribe: () => void;
}

interface UseWorkflowStreamOptions {
  instanceId: string;
  workflowId: string;
  autoSubscribe?: boolean;
  callbacks?: WorkflowStreamCallbacks;
}

// =============================================================================
// HOOK
// =============================================================================

export function useWorkflowStream(options: UseWorkflowStreamOptions): UseWorkflowStreamReturn {
  const { instanceId, workflowId, autoSubscribe = true, callbacks } = options;

  const handlerRef = useRef<WorkflowStreamHandler | null>(null);
  const [state, setState] = useState<UseWorkflowStreamState>({
    isSubscribed: false,
    status: 'idle',
    currentStep: null,
    completedSteps: [],
    outputs: {},
    error: null,
  });

  const subscribe = useCallback(() => {
    // Unsubscribe existing
    if (handlerRef.current) {
      handlerRef.current.destroy();
    }

    // Subscribe to workflow
    handlerRef.current = subscribeToWorkflow(instanceId, workflowId, {
      ...callbacks,
      onStarted: (instId, wfId) => {
        setState((s) => ({ ...s, isSubscribed: true, status: 'running' }));
        callbacks?.onStarted?.(instId, wfId);
      },
      onStepStarted: (stepId, stepName) => {
        setState((s) => ({ ...s, currentStep: { id: stepId, name: stepName } }));
        callbacks?.onStepStarted?.(stepId, stepName);
      },
      onStepCompleted: (stepId, stepName, outputs) => {
        setState((s) => ({
          ...s,
          completedSteps: [...s.completedSteps, stepId],
          currentStep: null,
        }));
        callbacks?.onStepCompleted?.(stepId, stepName, outputs);
      },
      onStepFailed: (stepId, stepName, error) => {
        setState((s) => ({
          ...s,
          currentStep: null,
          error: `Step "${stepName}" failed: ${error}`,
        }));
        callbacks?.onStepFailed?.(stepId, stepName, error);
      },
      onCompleted: (instId, outputs) => {
        setState((s) => ({
          ...s,
          isSubscribed: false,
          status: 'completed',
          currentStep: null,
          outputs,
        }));
        callbacks?.onCompleted?.(instId, outputs);
      },
      onFailed: (instId, error) => {
        setState((s) => ({
          ...s,
          isSubscribed: false,
          status: 'failed',
          currentStep: null,
          error,
        }));
        callbacks?.onFailed?.(instId, error);
      },
    });

    setState((s) => ({ ...s, isSubscribed: true }));
  }, [instanceId, workflowId, callbacks]);

  const unsubscribe = useCallback(() => {
    if (handlerRef.current) {
      handlerRef.current.destroy();
      handlerRef.current = null;
    }
    setState((s) => ({ ...s, isSubscribed: false }));
  }, []);

  // Auto subscribe
  useEffect(() => {
    if (autoSubscribe && instanceId && workflowId) {
      subscribe();
    }

    return () => {
      if (handlerRef.current) {
        handlerRef.current.destroy();
      }
    };
  }, [autoSubscribe, instanceId, workflowId, subscribe]);

  return {
    ...state,
    subscribe,
    unsubscribe,
  };
}
