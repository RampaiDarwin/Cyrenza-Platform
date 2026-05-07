/**
 * Cyrenza Documents API
 *
 * Document processing and extraction endpoints.
 * Backend: /v1/documents/*
 *
 * [v4] All endpoints stubbed — not available in v4 backend.
 */

import { getApiUrl } from '@/lib/env';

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
  async list(_page = 1, _pageSize = 20): Promise<{ documents: Document[]; total: number; has_more: boolean }> {
    console.warn('[v4] documents.list not available');
    return { documents: [], total: 0, has_more: false };
  },

  async upload(
    _file: File,
    _options?: {
      document_type?: string;
      preferred_provider?: string;
    },
    _onProgress?: (progress: number) => void
  ): Promise<Document> {
    console.warn('[v4] documents.upload not available');
    throw new Error('[v4] upload endpoint removed');
  },

  async get(_documentId: string): Promise<Document> {
    console.warn('[v4] documents.get not available');
    throw new Error('[v4] get endpoint removed');
  },

  async getStatus(_documentId: string): Promise<{
    status: Document['status'];
    progress?: number;
    error?: string;
  }> {
    console.warn('[v4] documents.getStatus not available');
    throw new Error('[v4] getStatus endpoint removed');
  },

  async getExtraction(_documentId: string): Promise<ExtractionResult> {
    console.warn('[v4] documents.getExtraction not available');
    throw new Error('[v4] getExtraction endpoint removed');
  },

  async getChunks(_documentId: string): Promise<{ chunks: DocumentChunk[] }> {
    console.warn('[v4] documents.getChunks not available');
    throw new Error('[v4] getChunks endpoint removed');
  },

  async search(_documentId: string, _query: string): Promise<{
    matches: Array<{
      chunk_id: string;
      content: string;
      score: number;
      page?: number;
    }>;
  }> {
    console.warn('[v4] documents.search not available');
    throw new Error('[v4] search endpoint removed');
  },

  async ask(_documentId: string, _question: string): Promise<{
    answer: string;
    sources: Array<{
      chunk_id: string;
      content: string;
      page?: number;
    }>;
    confidence: number;
  }> {
    console.warn('[v4] documents.ask not available');
    throw new Error('[v4] ask endpoint removed');
  },

  async summarize(_documentId: string, _options?: {
    length?: 'short' | 'medium' | 'long';
    focus?: string;
  }): Promise<{
    summary: string;
    key_points: string[];
  }> {
    console.warn('[v4] documents.summarize not available');
    throw new Error('[v4] summarize endpoint removed');
  },

  async extractEntities(_documentId: string, _entityTypes: string[]): Promise<{
    entities: Array<{
      type: string;
      value: string;
      confidence: number;
      page?: number;
      context?: string;
    }>;
  }> {
    console.warn('[v4] documents.extractEntities not available');
    throw new Error('[v4] extractEntities endpoint removed');
  },

  async extractTables(_documentId: string): Promise<{
    tables: Array<{
      page: number;
      headers: string[];
      rows: string[][];
    }>;
  }> {
    console.warn('[v4] documents.extractTables not available');
    throw new Error('[v4] extractTables endpoint removed');
  },

  async extractForms(_documentId: string): Promise<{
    fields: Array<{
      name: string;
      value: string;
      confidence: number;
    }>;
  }> {
    console.warn('[v4] documents.extractForms not available');
    throw new Error('[v4] extractForms endpoint removed');
  },

  async process(_documentId: string, _options?: {
    processing_type?: string;
  }): Promise<Document> {
    console.warn('[v4] documents.process not available');
    throw new Error('[v4] process endpoint removed');
  },

  async compare(_documentId1: string, _documentId2: string): Promise<{
    similarity_score: number;
    differences: Array<{
      type: 'added' | 'removed' | 'changed';
      content: string;
      location: { document: 1 | 2; page?: number };
    }>;
  }> {
    console.warn('[v4] documents.compare not available');
    throw new Error('[v4] compare endpoint removed');
  },

  getProcessingStreamUrl(documentId: string): string {
    return `${getApiUrl()}/v1/documents/${documentId}/stream`;
  },
};
