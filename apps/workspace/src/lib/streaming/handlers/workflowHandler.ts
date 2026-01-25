/**
 * Cyrenza Workflow Stream Handler
 *
 * Handles WebSocket streaming for workflow instance progress.
 */

import { useWorkflowsStore } from '@/stores';
import { eventBus } from '@/lib/eventBus';
import { getWebSocketClient, WebSocketClient } from '../websocket';
import type { RunStatus } from '@/stores/workflows/types';

// =============================================================================
// TYPES
// =============================================================================

export interface WorkflowStreamCallbacks {
  onStarted?: (instanceId: string, workflowId: string) => void;
  onStepStarted?: (stepId: string, stepName: string) => void;
  onStepCompleted?: (stepId: string, stepName: string, outputs: Record<string, unknown>) => void;
  onStepFailed?: (stepId: string, stepName: string, error: string) => void;
  onCompleted?: (instanceId: string, outputs: Record<string, unknown>) => void;
  onFailed?: (instanceId: string, error: string) => void;
}

interface WorkflowEvent {
  type: 'started' | 'step_started' | 'step_completed' | 'step_failed' | 'completed' | 'failed';
  instance_id: string;
  workflow_id: string;
  step_id?: string;
  step_name?: string;
  outputs?: Record<string, unknown>;
  error?: string;
  status?: RunStatus;
}

// =============================================================================
// WORKFLOW STREAM HANDLER
// =============================================================================

export class WorkflowStreamHandler {
  private wsClient: WebSocketClient;
  private instanceId: string;
  private workflowId: string; // Used in event handlers
  private callbacks: WorkflowStreamCallbacks;
  private unsubscribe: (() => void) | null = null;

  constructor(instanceId: string, workflowId: string, callbacks: WorkflowStreamCallbacks = {}) {
    this.instanceId = instanceId;
    this.workflowId = workflowId;
    this.callbacks = callbacks;
    this.wsClient = getWebSocketClient();
  }

  /**
   * Get workflow ID (used in event handlers)
   */
  getWorkflowId(): string {
    return this.workflowId;
  }

  /**
   * Start subscribing to workflow updates
   */
  subscribe(): void {
    // Ensure connected
    const wsState = this.wsClient.getState?.();
    if (!wsState || wsState !== 'connected') {
      this.wsClient.connect();
    }

    // Subscribe to workflow channel
    this.unsubscribe = this.wsClient.on('workflow_update', (payload: WorkflowEvent) => {
      if (payload.instance_id === this.instanceId) {
        this.handleEvent(payload);
      }
    });
  }

  /**
   * Stop subscribing
   */
  unsubscribeFromWorkflow(): void {
    if (this.unsubscribe) {
      this.unsubscribe();
      this.unsubscribe = null;
    }
  }

  /**
   * Clean up
   */
  destroy(): void {
    this.unsubscribeFromWorkflow();
  }

  // ===========================================================================
  // PRIVATE METHODS
  // ===========================================================================

  private handleEvent(event: WorkflowEvent): void {
    switch (event.type) {
      case 'started':
        this.handleStarted(event);
        break;
      case 'step_started':
        this.handleStepStarted(event);
        break;
      case 'step_completed':
        this.handleStepCompleted(event);
        break;
      case 'step_failed':
        this.handleStepFailed(event);
        break;
      case 'completed':
        this.handleCompleted(event);
        break;
      case 'failed':
        this.handleFailed(event);
        break;
    }
  }

  private handleStarted(event: WorkflowEvent): void {
    this.callbacks.onStarted?.(event.instance_id, event.workflow_id);

    // Update workflow store
    const { runs } = useWorkflowsStore.getState();
    const workflowRuns = runs.get(event.workflow_id) || [];
    const runIndex = workflowRuns.findIndex((r) => r.run_id === event.instance_id);
    
    if (runIndex >= 0) {
      workflowRuns[runIndex] = {
        ...workflowRuns[runIndex],
        status: 'running',
        started_at: new Date().toISOString(),
      };
      
      const newRuns = new Map(runs);
      newRuns.set(event.workflow_id, [...workflowRuns]);
      useWorkflowsStore.setState({ runs: newRuns });
    }

    // Emit for integrations
    eventBus.emit('workflow:run_started', {
      workflowId: event.workflow_id,
      runId: event.instance_id,
    });
  }

  private handleStepStarted(event: WorkflowEvent): void {
    if (event.step_id && event.step_name) {
      this.callbacks.onStepStarted?.(event.step_id, event.step_name);
    }
  }

  private handleStepCompleted(event: WorkflowEvent): void {
    if (event.step_id && event.step_name) {
      this.callbacks.onStepCompleted?.(event.step_id, event.step_name, event.outputs || {});

      // Emit step completed event
      eventBus.emit('workflow:run_step_completed', {
        workflowId: event.workflow_id,
        runId: event.instance_id,
        stepId: event.step_id,
      });
    }
  }

  private handleStepFailed(event: WorkflowEvent): void {
    if (event.step_id && event.step_name) {
      this.callbacks.onStepFailed?.(event.step_id, event.step_name, event.error || 'Unknown error');
    }
  }

  private handleCompleted(event: WorkflowEvent): void {
    this.callbacks.onCompleted?.(event.instance_id, event.outputs || {});

    // Update workflow store
    const { runs } = useWorkflowsStore.getState();
    const workflowRuns = runs.get(event.workflow_id) || [];
    const runIndex = workflowRuns.findIndex((r) => r.run_id === event.instance_id);
    
    if (runIndex >= 0) {
      workflowRuns[runIndex] = {
        ...workflowRuns[runIndex],
        status: 'completed',
        completed_at: new Date().toISOString(),
        output: event.outputs,
      };
      
      const newRuns = new Map(runs);
      newRuns.set(event.workflow_id, [...workflowRuns]);
      useWorkflowsStore.setState({ runs: newRuns });
    }

    // Emit completed event
    eventBus.emit('workflow:run_completed', {
      workflowId: event.workflow_id,
      runId: event.instance_id,
    });

    // Auto-unsubscribe on completion
    this.unsubscribeFromWorkflow();
  }

  private handleFailed(event: WorkflowEvent): void {
    this.callbacks.onFailed?.(event.instance_id, event.error || 'Unknown error');

    // Update workflow store
    const { runs } = useWorkflowsStore.getState();
    const workflowRuns = runs.get(event.workflow_id) || [];
    const runIndex = workflowRuns.findIndex((r) => r.run_id === event.instance_id);
    
    if (runIndex >= 0) {
      workflowRuns[runIndex] = {
        ...workflowRuns[runIndex],
        status: 'failed',
        completed_at: new Date().toISOString(),
        error: event.error,
      };
      
      const newRuns = new Map(runs);
      newRuns.set(event.workflow_id, [...workflowRuns]);
      useWorkflowsStore.setState({ runs: newRuns, error: event.error });
    }

    // Emit failed event
    eventBus.emit('workflow:run_failed', {
      workflowId: event.workflow_id,
      runId: event.instance_id,
      error: event.error || 'Unknown error',
    });

    // Auto-unsubscribe on failure
    this.unsubscribeFromWorkflow();
  }
}

// =============================================================================
// CONVENIENCE FUNCTION
// =============================================================================

export function subscribeToWorkflow(
  instanceId: string,
  workflowId: string,
  callbacks?: WorkflowStreamCallbacks
): WorkflowStreamHandler {
  const handler = new WorkflowStreamHandler(instanceId, workflowId, callbacks);
  handler.subscribe();
  return handler;
}
