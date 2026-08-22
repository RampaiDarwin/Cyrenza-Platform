import { describe, expect, it, vi } from 'vitest';

import type { TabularRunEvent } from '@/lib/api/cre';
import type { TabularRunStreamOptions } from '@/lib/api/tabular';
import { createTabularExecution } from '@/lib/experience';

const run = {
  id: 'run-1',
  review_id: 'review-1',
  idempotency_key: 'review-1-v1',
  status: 'queued',
  target_column_ids: ['column-1'],
  target_row_ids: ['row-1', 'row-2'],
  total_cells: 2,
  completed_cells: 0,
  failed_cells: 0,
  skipped_cells: 0,
  error: null,
  created_by_user_id: 'user-1',
  started_at: null,
  completed_at: null,
  created_at: '2026-08-22T00:00:00Z',
  updated_at: '2026-08-22T00:00:00Z',
};

describe('durable Tabular execution state', () => {
  it('reduces replay-safe cell events into a serializable professional run snapshot', () => {
    let streamOptions: TabularRunStreamOptions | undefined;
    const abort = vi.fn();
    const execution = createTabularExecution(
      { dealId: 'deal-1', reviewId: 'review-1', run },
      (options) => {
        streamOptions = options;
        return { abort, lastSequence: 0 };
      },
    );

    streamOptions?.onStateChange?.('connecting');
    streamOptions?.onStateChange?.('streaming');
    streamOptions?.onEvent('run_started', {
      run_id: 'run-1', review_id: 'review-1', sequence: 1, total_cells: 2,
    });
    const firstCell: TabularRunEvent = {
      run_id: 'run-1', review_id: 'review-1', sequence: 2,
      cell_id: 'cell-1', completed_cells: 1, total_cells: 2,
    };
    streamOptions?.onEvent('cell_completed', firstCell);
    streamOptions?.onEvent('cell_completed', firstCell);
    streamOptions?.onEvent('cell_failed', {
      run_id: 'run-1', review_id: 'review-1', sequence: 3,
      cell_id: 'cell-2', completed_cells: 1, failed_cells: 1,
      total_cells: 2, error: 'Source was unreadable',
    });
    streamOptions?.onEvent('run_completed', {
      run_id: 'run-1', review_id: 'review-1', sequence: 4,
      completed_cells: 1, failed_cells: 1, skipped_cells: 0,
      total_cells: 2,
    });
    streamOptions?.onStateChange?.('completed');

    expect(execution.getSnapshot()).toEqual({
      dealId: 'deal-1',
      reviewId: 'review-1',
      runId: 'run-1',
      runStatus: 'completed',
      connectionState: 'stopped',
      lastSequence: 4,
      totalCells: 2,
      completedCells: 1,
      failedCells: 1,
      skippedCells: 0,
      completedCellIds: ['cell-1'],
      failedCellIds: ['cell-2'],
      error: null,
    });
  });

  it('stops only the browser transport without claiming the backend run was cancelled', () => {
    const abort = vi.fn();
    const execution = createTabularExecution(
      { dealId: 'deal-1', reviewId: 'review-1', run: { ...run, status: 'running' } },
      () => ({ abort, lastSequence: 0 }),
    );
    execution.stopStreaming();
    expect(abort).toHaveBeenCalledOnce();
    expect(execution.getSnapshot()).toMatchObject({
      runStatus: 'running',
      connectionState: 'stopped',
    });
  });
});
