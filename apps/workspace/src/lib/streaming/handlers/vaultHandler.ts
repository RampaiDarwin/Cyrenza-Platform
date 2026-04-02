/**
 * Cyrenza Vault Review Handler
 *
 * Handles SSE streaming for vault file review progress.
 * Uses the content-block SSE model: review events arrive as text_delta
 * chunks inside content_block_delta events. Each content block contains
 * a single JSON-encoded review event; the handler accumulates text per
 * block index, parses on content_block_stop, and dispatches accordingly.
 *
 * Note: Review state management is handled through callbacks only.
 * The VaultStore doesn't track review state directly.
 */

import { useVaultStore } from '@/stores';
import { getApiUrl } from '@/lib/env';
import { eventBus } from '@/lib/eventBus';
import { streamChat } from '../sse';
import type { SSEConnection } from '../sse';
import type {
  ContentBlockDeltaEvent,
  ContentBlockStopEvent,
  StreamErrorEvent,
} from '../types';

// =============================================================================
// TYPES
// =============================================================================

export interface VaultReview {
  review_id: string;
  folder_id: string;
  status: 'pending' | 'processing' | 'completed' | 'failed';
  total_files: number;
  completed: number;
  progress_percent: number;
  started_at: string;
  completed_at?: string;
}

export interface ReviewFileResult {
  file_id: string;
  file_name: string;
  status: 'processed' | 'skipped' | 'failed';
  summary?: string;
  tags?: string[];
  error?: string;
}

export interface VaultReviewCallbacks {
  onStarted?: (review: VaultReview) => void;
  onFileProcessed?: (result: ReviewFileResult) => void;
  onProgress?: (progress: { completed: number; total: number; percent: number }) => void;
  onCompleted?: (review: VaultReview, results: ReviewFileResult[]) => void;
  onFailed?: (error: string) => void;
}

// =============================================================================
// VAULT REVIEW HANDLER
// =============================================================================

export class VaultReviewHandler {
  private connection: SSEConnection | null = null;
  private reviewId: string;
  private callbacks: VaultReviewCallbacks;
  private results: ReviewFileResult[] = [];
  private review: VaultReview | null = null;

  /**
   * Accumulator for text_delta chunks keyed by content block index.
   * Each content block carries one JSON-encoded review event; text is
   * accumulated here and parsed when `content_block_stop` fires.
   */
  private blockBuffers: Map<number, string> = new Map();

  constructor(reviewId: string, callbacks: VaultReviewCallbacks = {}) {
    this.reviewId = reviewId;
    this.callbacks = callbacks;
  }

  /**
   * Start subscribing to review updates
   */
  subscribe(): void {
    const url = `${getApiUrl()}/v1/vault/reviews/${this.reviewId}/stream`;

    this.connection = streamChat({
      url,

      onBlockDelta: (event: ContentBlockDeltaEvent) => {
        // Accumulate text_delta chunks per block index
        if (event.delta.type === 'text_delta') {
          const prev = this.blockBuffers.get(event.index) ?? '';
          this.blockBuffers.set(event.index, prev + event.delta.text);
        }
      },

      onBlockStop: (event: ContentBlockStopEvent) => {
        // Content block is complete — parse the accumulated JSON and dispatch
        const content = this.blockBuffers.get(event.index);
        this.blockBuffers.delete(event.index);

        if (content) {
          this.handleEvent(content);
        }
      },

      onMessageStop: () => {
        // Stream finished — mark the review as completed
        if (this.review) {
          this.review.status = 'completed';
          this.review.completed_at = new Date().toISOString();
          this.callbacks.onCompleted?.(this.review, this.results);
        }
        this.unsubscribe();
      },

      onError: (error: StreamErrorEvent) => {
        const errorMessage = error.error_message || 'Unknown error';
        this.callbacks.onFailed?.(errorMessage);
        useVaultStore.setState({ error: errorMessage });
        this.unsubscribe();
      },
    });
  }

  /**
   * Cancel subscription
   */
  unsubscribe(): void {
    if (this.connection) {
      this.connection.abort();
      this.connection = null;
    }
    this.blockBuffers.clear();
  }

  /**
   * Clean up
   */
  destroy(): void {
    this.unsubscribe();
  }

  // ===========================================================================
  // PRIVATE METHODS
  // ===========================================================================

  private handleEvent(content: string): void {
    try {
      const parsed = JSON.parse(content);

      if (parsed.type === 'review_started') {
        this.handleStarted(parsed.data as VaultReview);
      } else if (parsed.type === 'file_processed') {
        this.handleFileProcessed(parsed.data as ReviewFileResult);
      } else if (parsed.type === 'progress') {
        this.handleProgress(parsed.data as { completed: number; total: number; percent: number });
      }
    } catch {
      // Not JSON, ignore
    }
  }

  private handleStarted(data: VaultReview): void {
    this.review = data;
    this.callbacks.onStarted?.(data);

    // Emit event for integrations
    eventBus.emit('vault:file_updated', { fileId: data.folder_id });
  }

  private handleFileProcessed(data: ReviewFileResult): void {
    this.results.push(data);
    this.callbacks.onFileProcessed?.(data);

    // Emit event for file update
    if (data.file_id) {
      eventBus.emit('vault:file_updated', { fileId: data.file_id });
    }
  }

  private handleProgress(data: { completed: number; total: number; percent: number }): void {
    this.callbacks.onProgress?.(data);

    if (this.review) {
      this.review.completed = data.completed;
      this.review.progress_percent = data.percent;
    }
  }
}

// =============================================================================
// CONVENIENCE FUNCTION
// =============================================================================

export function subscribeToVaultReview(
  reviewId: string,
  callbacks?: VaultReviewCallbacks
): VaultReviewHandler {
  const handler = new VaultReviewHandler(reviewId, callbacks);
  handler.subscribe();
  return handler;
}
