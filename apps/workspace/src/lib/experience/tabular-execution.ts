import {
  type TabularRunContract,
  type TabularRunEvent,
  type TabularRunEventName,
} from '@/lib/api/cre';
import {
  streamTabularRun,
  type TabularRunStreamController,
  type TabularRunStreamOptions,
  type TabularRunStreamState,
} from '@/lib/api/tabular';

export type TabularConnectionState =
  | 'idle'
  | 'connecting'
  | 'streaming'
  | 'reconnecting'
  | 'stopped'
  | 'error';

export interface TabularExecutionSnapshot {
  dealId: string;
  reviewId: string;
  runId: string;
  runStatus: TabularRunContract['status'];
  connectionState: TabularConnectionState;
  lastSequence: number;
  totalCells: number;
  completedCells: number;
  failedCells: number;
  skippedCells: number;
  completedCellIds: string[];
  failedCellIds: string[];
  error: string | null;
}

export interface TabularExecutionOptions {
  dealId: string;
  reviewId: string;
  run: TabularRunContract;
  maxReconnects?: number;
  onSnapshot?: (snapshot: TabularExecutionSnapshot) => void;
}

export interface TabularExecutionController {
  getSnapshot: () => TabularExecutionSnapshot;
  subscribe: (
    listener: (snapshot: TabularExecutionSnapshot) => void,
  ) => () => void;
  stopStreaming: () => void;
}

type TabularStreamFactory = (
  options: TabularRunStreamOptions,
) => TabularRunStreamController;

function copySnapshot(
  snapshot: TabularExecutionSnapshot,
): TabularExecutionSnapshot {
  return {
    ...snapshot,
    completedCellIds: [...snapshot.completedCellIds],
    failedCellIds: [...snapshot.failedCellIds],
  };
}

function connectionState(
  state: TabularRunStreamState,
): TabularConnectionState {
  if (state === 'completed' || state === 'cancelled') return 'stopped';
  return state;
}

/**
 * Maintain a durable, serializable snapshot of one backend Tabular execution.
 * Stopping this transport never claims that the professional run was cancelled;
 * backend cancellation is an explicit command.
 */
export function createTabularExecution(
  options: TabularExecutionOptions,
  stream: TabularStreamFactory = streamTabularRun,
): TabularExecutionController {
  const completedCellIds = new Set<string>();
  const failedCellIds = new Set<string>();
  const listeners = new Set<(
    snapshot: TabularExecutionSnapshot,
  ) => void>();
  let snapshot: TabularExecutionSnapshot = {
    dealId: options.dealId,
    reviewId: options.reviewId,
    runId: options.run.id,
    runStatus: options.run.status,
    connectionState: 'idle',
    lastSequence: 0,
    totalCells: options.run.total_cells,
    completedCells: options.run.completed_cells,
    failedCells: options.run.failed_cells,
    skippedCells: options.run.skipped_cells,
    completedCellIds: [],
    failedCellIds: [],
    error: options.run.error ?? null,
  };

  const publish = (change: Partial<TabularExecutionSnapshot>) => {
    snapshot = copySnapshot({
      ...snapshot,
      ...change,
      completedCellIds: [...completedCellIds],
      failedCellIds: [...failedCellIds],
    });
    options.onSnapshot?.(copySnapshot(snapshot));
    listeners.forEach((listener) => listener(copySnapshot(snapshot)));
  };

  const onEvent = (name: TabularRunEventName, event: TabularRunEvent) => {
    if (event.sequence <= snapshot.lastSequence) return;
    if (name === 'cell_completed' && event.cell_id) {
      completedCellIds.add(event.cell_id);
      failedCellIds.delete(event.cell_id);
    }
    if (name === 'cell_failed' && event.cell_id) {
      failedCellIds.add(event.cell_id);
      completedCellIds.delete(event.cell_id);
    }
    const change: Partial<TabularExecutionSnapshot> = {
      lastSequence: event.sequence,
      totalCells: event.total_cells ?? snapshot.totalCells,
      completedCells:
        event.completed_cells ?? Math.max(
          snapshot.completedCells,
          completedCellIds.size,
        ),
      failedCells:
        event.failed_cells ?? Math.max(
          snapshot.failedCells,
          failedCellIds.size,
        ),
      skippedCells: event.skipped_cells ?? snapshot.skippedCells,
    };
    if (name === 'run_started') change.runStatus = 'running';
    if (name === 'run_completed') {
      change.runStatus = event.status ?? 'completed';
    }
    if (name === 'run_cancelled') change.runStatus = 'cancelled';
    if (name === 'run_failed') {
      change.runStatus = 'failed';
      change.error = event.error ?? 'Tabular run failed';
    }
    publish(change);
  };

  const streamController = stream({
    dealId: options.dealId,
    reviewId: options.reviewId,
    runId: options.run.id,
    maxReconnects: options.maxReconnects,
    onEvent,
    onStateChange: (state) => publish({
      connectionState: connectionState(state),
    }),
    onError: (error) => publish({
      connectionState: 'error',
      error: error.message,
    }),
  });

  return {
    getSnapshot: () => copySnapshot(snapshot),
    subscribe(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    stopStreaming() {
      streamController.abort();
      publish({ connectionState: 'stopped' });
    },
  };
}
