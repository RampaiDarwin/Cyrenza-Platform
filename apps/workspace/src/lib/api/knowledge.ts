/**
 * Cyrenza Knowledge API
 * 
 * Knowledge extraction and pattern discovery endpoints.
 * Backend: /v1/knowledge/*
 */

import { get, post, put, del } from './client';

// =============================================================================
// TYPES
// =============================================================================

export interface KnowledgePattern {
  id: string;
  name: string;
  description?: string;
  type: string;
  confidence: number;
  source_count: number;
  created_at: string;
  updated_at: string;
  metadata?: Record<string, unknown>;
  // Backward compatibility fields for store (maps to article structure)
  title?: string;
  content?: string;
  category?: string;
  tags?: string[];
  author_id?: string;
  status?: 'draft' | 'published' | 'archived';
}

export interface ExtractionRun {
  id: string;
  status: 'pending' | 'running' | 'completed' | 'failed';
  patterns_found: number;
  started_at: string;
  completed_at?: string;
  error?: string;
}

export interface ExtractionStats {
  total_patterns: number;
  total_runs: number;
  patterns_by_type: Record<string, number>;
  last_run_at?: string;
}

// =============================================================================
// API
// =============================================================================

export const knowledgeApi = {
  // ==========================================================================
  // ENTRIES (Backend: /v1/knowledge/entries/*)
  // ==========================================================================

  /**
   * List knowledge entries
   * Backend: GET /v1/knowledge/entries
   */
  async listEntries(
    page = 1,
    pageSize = 20
  ): Promise<{ items: KnowledgePattern[]; total: number; has_more: boolean }> {
    const raw = await get<Record<string, unknown>>('/knowledge/entries', { page, page_size: pageSize });
    const items = (raw.entries ?? raw.items ?? []) as KnowledgePattern[];
    const total = (raw.total as number) ?? items.length;
    return { items, total, has_more: page * pageSize < total };
  },

  /**
   * Create knowledge entry
   * Backend: POST /v1/knowledge/entries
   */
  async createEntry(request: {
    title: string;
    content: string;
    category?: string;
    tags?: string[];
  }): Promise<KnowledgePattern> {
    return post<KnowledgePattern>('/knowledge/entries', request);
  },

  /**
   * Get knowledge entry by ID
   * Backend: GET /v1/knowledge/entries/{entry_id}
   */
  async getEntry(entryId: string): Promise<KnowledgePattern> {
    return get<KnowledgePattern>(`/knowledge/entries/${entryId}`);
  },

  /**
   * Update knowledge entry
   * Backend: PUT /v1/knowledge/entries/{entry_id}
   */
  async updateEntry(entryId: string, updates: {
    title?: string;
    content?: string;
    category?: string;
    tags?: string[];
  }): Promise<KnowledgePattern> {
    return put<KnowledgePattern>(`/knowledge/entries/${entryId}`, updates);
  },

  /**
   * Delete knowledge entry
   * Backend: DELETE /v1/knowledge/entries/{entry_id}
   */
  async deleteEntry(entryId: string): Promise<void> {
    return del(`/knowledge/entries/${entryId}`);
  },

  // ==========================================================================
  // SEARCH
  // ==========================================================================

  /**
   * Semantic search across knowledge
   * Backend: POST /v1/knowledge/search
   */
  async semanticSearch(query: string, options?: {
    category?: string;
    limit?: number;
  }): Promise<{ items: KnowledgePattern[]; total: number }> {
    const raw = await post<Record<string, unknown>>('/knowledge/search', { query, ...options });
    const items = (raw.results ?? raw.entries ?? raw.items ?? []) as KnowledgePattern[];
    const total = (raw.total as number) ?? items.length;
    return { items, total };
  },

  // ==========================================================================
  // EXTRACTION & PATTERNS
  // ==========================================================================

  /**
   * Trigger knowledge extraction
   * Backend: POST /v1/knowledge/extract
   */
  async extract(options?: {
    source_ids?: string[];
    type?: string;
  }): Promise<ExtractionRun> {
    return post<ExtractionRun>('/knowledge/extract', options || {});
  },

  /**
   * List extracted patterns
   * Backend: GET /v1/knowledge/patterns
   */
  async listPatterns(
    page = 1,
    pageSize = 20
  ): Promise<{ items: KnowledgePattern[]; total: number; has_more: boolean }> {
    const raw = await get<Record<string, unknown>>('/knowledge/patterns', { page, page_size: pageSize });
    const items = (raw.patterns ?? raw.items ?? []) as KnowledgePattern[];
    const total = (raw.total as number) ?? items.length;
    return { items, total, has_more: page * pageSize < total };
  },

  /**
   * Get pattern details
   * Backend: GET /v1/knowledge/patterns/{id}
   */
  async getPattern(patternId: string): Promise<KnowledgePattern> {
    return get<KnowledgePattern>(`/knowledge/patterns/${patternId}`);
  },

  /**
   * Submit feedback on pattern
   * Backend: POST /v1/knowledge/patterns/{id}/feedback
   */
  async submitFeedback(
    patternId: string,
    feedback: { rating: 'positive' | 'negative'; comment?: string }
  ): Promise<void> {
    return post(`/knowledge/patterns/${patternId}/feedback`, feedback);
  },

  /**
   * Get extraction statistics
   * Backend: GET /v1/knowledge/stats
   */
  async getStats(): Promise<ExtractionStats> {
    return get<ExtractionStats>('/knowledge/stats');
  },

  // ==========================================================================
  // BACKWARD COMPATIBILITY: Store expects these methods
  // ==========================================================================

  /**
   * @deprecated Use listEntries instead. Store compatibility.
   */
  async list(
    _category?: string,
    _status?: string,
    page = 1,
    pageSize = 20
  ): Promise<{ items: KnowledgePattern[]; total: number; has_more: boolean }> {
    return this.listEntries(page, pageSize);
  },

  /**
   * @deprecated Use getEntry instead. Store compatibility.
   */
  async get(id: string): Promise<KnowledgePattern> {
    return this.getEntry(id);
  },

  /**
   * @deprecated Use createEntry instead. Store compatibility.
   */
  async create(request: {
    title: string;
    content: string;
    category?: string;
    tags?: string[];
  }): Promise<KnowledgePattern> {
    return this.createEntry(request);
  },

  /**
   * @deprecated Use updateEntry instead. Store compatibility.
   */
  async update(id: string, updates: {
    title?: string;
    content?: string;
    category?: string;
    tags?: string[];
  }): Promise<KnowledgePattern> {
    return this.updateEntry(id, updates);
  },

  /**
   * @deprecated Use deleteEntry instead. Store compatibility.
   */
  async delete(id: string): Promise<void> {
    return this.deleteEntry(id);
  },

  /**
   * @deprecated Use semanticSearch instead. Store compatibility.
   */
  async search(query: string, _category?: string): Promise<KnowledgePattern[]> {
    const response = await this.semanticSearch(query);
    return response.items;
  },

  /**
   * @deprecated Derive from stats. Store compatibility.
   */
  async listCategories(): Promise<{ categories: string[] }> {
    const stats = await this.getStats();
    const categories = Object.keys(stats.patterns_by_type || {});
    return { categories };
  },
};
