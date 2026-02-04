/**
 * Cyrenza Vault Review Handler
 *
 * Handles SSE streaming for vault file review progress.
 * Note: Review state management is handled through callbacks only.
 * The VaultStore doesn't track review state directly.
 */

import { useVaultStore } from '@/stores';
import { eventBus } from '@/lib/eventBus';
import { streamChat } from '../sse';
import type { SSEConnection } from '../sse';
import type { ChunkEvent, StreamEndEvent, StreamErrorEvent } from '../types';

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

  constructor(reviewId: string, callbacks: VaultReviewCallbacks = {}) {
    this.reviewId = reviewId;
    this.callbacks = callbacks;
  }

  /**
   * Start subscribing to review updates
   */
  subscribe(): void {
    const baseUrl = process.env.NEXT_PUBLIC_API_URL || 'https://api.cyrenza.com';
    const url = `${baseUrl}/v1/vault/reviews/${this.reviewId}/stream`;

    this.connection = streamChat({
      url,
      onChunk: (chunk: ChunkEvent) => {
        // Handle different event types based on content
        this.handleEvent(chunk);
      },
      onDone: (_done: StreamEndEvent) => {
        if (this.review) {
          this.review.status = 'completed';
          this.review.completed_at = new Date().toISOString();
          this.callbacks.onCompleted?.(this.review, this.results);
        }
        this.unsubscribe();
      },
      onError: (error: StreamErrorEvent) => {
        const errorMessage = error.error_message || error.message || 'Unknown error';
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

  private handleEvent(data: ChunkEvent): void {
    try {
      const parsed = JSON.parse(data.content);
      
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
