/**
 * Cyrenza Knowledge API
 * 
 * Knowledge extraction and pattern discovery endpoints.
 * Backend: /v1/knowledge/*
 */

import { get, post, del } from './client';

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
  /**
   * List extracted patterns
   * Backend: GET /v1/knowledge/patterns
   */
  async listPatterns(
    page = 1,
    pageSize = 20
  ): Promise<{ items: KnowledgePattern[]; total: number; has_more: boolean }> {
    return get('/knowledge/patterns', { page, page_size: pageSize });
  },

  /**
   * Get pattern details
   * Backend: GET /v1/knowledge/patterns/{id}
   */
  async getPattern(patternId: string): Promise<KnowledgePattern> {
    return get<KnowledgePattern>(`/knowledge/patterns/${patternId}`);
  },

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

  /**
   * Run ML-based discovery
   * Backend: POST /v1/knowledge/discover
   */
  async discover(options?: {
    scope?: 'all' | 'recent' | 'sources';
    source_ids?: string[];
  }): Promise<ExtractionRun> {
    return post<ExtractionRun>('/knowledge/discover', options || {});
  },

  /**
   * List extraction runs
   * Backend: GET /v1/knowledge/runs
   */
  async listRuns(
    page = 1,
    pageSize = 20
  ): Promise<{ items: ExtractionRun[]; total: number; has_more: boolean }> {
    return get('/knowledge/runs', { page, page_size: pageSize });
  },

  /**
   * Delete extraction run
   * Backend: DELETE /v1/knowledge/runs/{id}
   */
  async deleteRun(runId: string): Promise<void> {
    return del(`/knowledge/runs/${runId}`);
  },

  /**
   * Link pattern to encyclopedia
   * Backend: POST /v1/knowledge/patterns/{id}/encyclopedia
   */
  async linkToEncyclopedia(
    patternId: string,
    options?: { article_id?: string; create_new?: boolean }
  ): Promise<{ article_id: string }> {
    return post(`/knowledge/patterns/${patternId}/encyclopedia`, options || {});
  },

  /**
   * Health check
   * Backend: GET /v1/knowledge/health
   */
  async health(): Promise<{ status: string }> {
    return get('/knowledge/health');
  },

  // ==========================================================================
  // BACKWARD COMPATIBILITY: Store expects article-based API
  // These stubs allow the store to work until UI is updated
  // ==========================================================================

  /**
   * @deprecated Use listPatterns instead. Store compatibility stub.
   */
  async list(
    _category?: string,
    _status?: string,
    page = 1,
    pageSize = 20
  ): Promise<{ items: KnowledgePattern[]; total: number; has_more: boolean }> {
    // Map patterns as "articles" for backward compatibility
    return this.listPatterns(page, pageSize);
  },

  /**
   * @deprecated Use getPattern instead. Store compatibility stub.
   */
  async get(id: string): Promise<KnowledgePattern> {
    return this.getPattern(id);
  },

  /**
   * @deprecated Backend doesn't support article creation. Stub returns mock.
   */
  async create(request: { 
    title: string; 
    content: string; 
    category?: string;
    tags?: string[];
  }): Promise<KnowledgePattern> {
    console.warn('[KnowledgeAPI] create() not supported - use extract/discover for pattern creation');
    return Promise.resolve({
      id: 'temp-' + Date.now(),
      name: request.title,
      description: request.content,
      type: 'manual',
      confidence: 1.0,
      source_count: 0,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      // Backward compatibility
      title: request.title,
      content: request.content,
      category: request.category || 'uncategorized',
      tags: request.tags || [],
      author_id: 'system',
      status: 'draft',
    });
  },

  /**
   * @deprecated Backend doesn't support article updates. Stub returns mock.
   */
  async update(id: string, updates: { 
    title?: string; 
    content?: string;
    category?: string;
    tags?: string[];
  }): Promise<KnowledgePattern> {
    console.warn('[KnowledgeAPI] update() not supported - patterns are read-only');
    const pattern = await this.getPattern(id);
    return { 
      ...pattern, 
      name: updates.title || pattern.name,
      title: updates.title || pattern.title,
      content: updates.content || pattern.content,
      category: updates.category || pattern.category,
      tags: updates.tags || pattern.tags,
    };
  },

  /**
   * @deprecated Use deleteRun instead. Stub for backward compatibility.
   */
  async delete(id: string): Promise<void> {
    console.warn('[KnowledgeAPI] delete() called - attempting to delete pattern run');
    return this.deleteRun(id);
  },

  /**
   * @deprecated Backend doesn't have categories. Returns empty list.
   */
  async listCategories(): Promise<{ categories: string[] }> {
    // Derive from pattern types
    const stats = await this.getStats();
    const categories = Object.keys(stats.patterns_by_type || {});
    return { categories };
  },

  /**
   * @deprecated Use listPatterns with search. Stub for backward compatibility.
   */
  async search(query: string, _category?: string): Promise<KnowledgePattern[]> {
    // Basic search - filter patterns by name/description
    const response = await this.listPatterns(1, 100);
    const lowerQuery = query.toLowerCase();
    return response.items.filter(
      (p) =>
        p.name.toLowerCase().includes(lowerQuery) ||
        p.description?.toLowerCase().includes(lowerQuery)
    );
  },
};
