/**
 * Cyrenza Documents API
 * 
 * Document processing and extraction endpoints.
 */

import { get, post, upload } from './client';

export interface Document {
  id: string;
  name: string;
  mime_type: string;
  size: number;
  status: 'pending' | 'processing' | 'completed' | 'failed';
  page_count?: number;
  extracted_text?: string;
  metadata?: Record<string, unknown>;
  created_at: string;
  processed_at?: string;
}

export interface DocumentChunk {
  id: string;
  document_id: string;
  content: string;
  page_number?: number;
  start_index: number;
  end_index: number;
  embedding?: number[];
  metadata?: Record<string, unknown>;
}

export interface ExtractionResult {
  document_id: string;
  text: string;
  chunks: DocumentChunk[];
  entities?: Array<{
    type: string;
    value: string;
    confidence: number;
    position: { start: number; end: number };
  }>;
  tables?: Array<{
    page: number;
    headers: string[];
    rows: string[][];
  }>;
  metadata: Record<string, unknown>;
}

export const documentsApi = {
  /**
   * Upload document for processing
   * Backend: POST /v1/documents/process/upload
   */
  async upload(
    file: File,
    options?: {
      document_type?: string;
      preferred_provider?: string;
    },
    onProgress?: (progress: number) => void
  ): Promise<Document> {
    const formData = new FormData();
    formData.append('file', file);
    if (options?.document_type) {
      formData.append('document_type', options.document_type);
    }
    if (options?.preferred_provider) {
      formData.append('preferred_provider', options.preferred_provider);
    }

    return upload<Document>('/documents/process/upload', formData, onProgress);
  },

  /**
   * Get document by ID
   * Backend: GET /v1/documents/{document_id}/stats
   * NOTE: Backend only has /stats endpoint, not direct document fetch.
   */
  async get(documentId: string): Promise<Document> {
    return get<Document>(`/documents/${documentId}/stats`);
  },

  /**
   * Get document processing status
   */
  async getStatus(documentId: string): Promise<{
    status: Document['status'];
    progress?: number;
    error?: string;
  }> {
    return get(`/documents/${documentId}/status`);
  },

  /**
   * Get extracted content
   */
  async getExtraction(documentId: string): Promise<ExtractionResult> {
    return get<ExtractionResult>(`/documents/${documentId}/extraction`);
  },

  /**
   * Get document chunks
   */
  async getChunks(documentId: string): Promise<{ chunks: DocumentChunk[] }> {
    return get(`/documents/${documentId}/chunks`);
  },

  /**
   * Search within document
   */
  async search(documentId: string, query: string): Promise<{
    matches: Array<{
      chunk_id: string;
      content: string;
      score: number;
      page?: number;
    }>;
  }> {
    return get(`/documents/${documentId}/search`, { q: query });
  },

  /**
   * Ask question about document
   */
  async ask(documentId: string, question: string): Promise<{
    answer: string;
    sources: Array<{
      chunk_id: string;
      content: string;
      page?: number;
    }>;
    confidence: number;
  }> {
    return post(`/documents/${documentId}/ask`, { question });
  },

  /**
   * Summarize document
   */
  async summarize(documentId: string, options?: {
    length?: 'short' | 'medium' | 'long';
    focus?: string;
  }): Promise<{
    summary: string;
    key_points: string[];
  }> {
    return post(`/documents/${documentId}/summarize`, options || {});
  },

  /**
   * Extract specific entities
   */
  async extractEntities(documentId: string, entityTypes: string[]): Promise<{
    entities: Array<{
      type: string;
      value: string;
      confidence: number;
      page?: number;
      context?: string;
    }>;
  }> {
    return post(`/documents/${documentId}/extract-entities`, { entity_types: entityTypes });
  },

  /**
   * Compare two documents
   */
  async compare(documentId1: string, documentId2: string): Promise<{
    similarity_score: number;
    differences: Array<{
      type: 'added' | 'removed' | 'changed';
      content: string;
      location: { document: 1 | 2; page?: number };
    }>;
  }> {
    return post('/documents/compare', {
      document_id_1: documentId1,
      document_id_2: documentId2,
    });
  },

  /**
   * Get processing stream URL
   */
  getProcessingStreamUrl(documentId: string): string {
    const baseUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';
    return `${baseUrl}/v1/documents/${documentId}/stream`;
  },
};
