/**
 * Cyrenza Knowledge API
 *
 * Knowledge extraction and pattern discovery endpoints.
 * Backend: /v1/knowledge/*
 *
 * [v4] All endpoints stubbed — not available in v4 backend.
 */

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
  // ENTRIES
  // ==========================================================================

  async listEntries(
    _page = 1,
    _pageSize = 20
  ): Promise<{ items: KnowledgePattern[]; total: number; has_more: boolean }> {
    console.warn('[v4] knowledge.listEntries not available');
    return { items: [], total: 0, has_more: false };
  },

  async createEntry(_request: {
    title: string;
    content: string;
    category?: string;
    tags?: string[];
  }): Promise<KnowledgePattern> {
    console.warn('[v4] knowledge.createEntry not available');
    throw new Error('[v4] createEntry endpoint removed');
  },

  async getEntry(_entryId: string): Promise<KnowledgePattern> {
    console.warn('[v4] knowledge.getEntry not available');
    throw new Error('[v4] getEntry endpoint removed');
  },

  async updateEntry(_entryId: string, _updates: {
    title?: string;
    content?: string;
    category?: string;
    tags?: string[];
  }): Promise<KnowledgePattern> {
    console.warn('[v4] knowledge.updateEntry not available');
    throw new Error('[v4] updateEntry endpoint removed');
  },

  async deleteEntry(_entryId: string): Promise<void> {
    console.warn('[v4] knowledge.deleteEntry not available');
    throw new Error('[v4] deleteEntry endpoint removed');
  },

  // ==========================================================================
  // SEARCH
  // ==========================================================================

  async semanticSearch(_query: string, _options?: {
    category?: string;
    limit?: number;
  }): Promise<{ items: KnowledgePattern[]; total: number }> {
    console.warn('[v4] knowledge.semanticSearch not available');
    return { items: [], total: 0 };
  },

  // ==========================================================================
  // EXTRACTION & PATTERNS
  // ==========================================================================

  async extract(_options?: {
    source_ids?: string[];
    type?: string;
  }): Promise<ExtractionRun> {
    console.warn('[v4] knowledge.extract not available');
    throw new Error('[v4] extract endpoint removed');
  },

  async listPatterns(
    _page = 1,
    _pageSize = 20
  ): Promise<{ items: KnowledgePattern[]; total: number; has_more: boolean }> {
    console.warn('[v4] knowledge.listPatterns not available');
    return { items: [], total: 0, has_more: false };
  },

  async getPattern(_patternId: string): Promise<KnowledgePattern> {
    console.warn('[v4] knowledge.getPattern not available');
    throw new Error('[v4] getPattern endpoint removed');
  },

  async submitFeedback(
    _patternId: string,
    _feedback: { rating: 'positive' | 'negative'; comment?: string }
  ): Promise<void> {
    console.warn('[v4] knowledge.submitFeedback not available');
    throw new Error('[v4] submitFeedback endpoint removed');
  },

  async getStats(): Promise<ExtractionStats> {
    console.warn('[v4] knowledge.getStats not available');
    return { total_patterns: 0, total_runs: 0, patterns_by_type: {} };
  },

  // ==========================================================================
  // BACKWARD COMPATIBILITY: Store expects these methods
  // ==========================================================================

  /** @deprecated Use listEntries instead. Store compatibility. */
  async list(
    _category?: string,
    _status?: string,
    _page = 1,
    _pageSize = 20
  ): Promise<{ items: KnowledgePattern[]; total: number; has_more: boolean }> {
    console.warn('[v4] knowledge.list not available');
    return { items: [], total: 0, has_more: false };
  },

  /** @deprecated Use getEntry instead. Store compatibility. */
  async get(_id: string): Promise<KnowledgePattern> {
    console.warn('[v4] knowledge.get not available');
    throw new Error('[v4] get endpoint removed');
  },

  /** @deprecated Use createEntry instead. Store compatibility. */
  async create(_request: {
    title: string;
    content: string;
    category?: string;
    tags?: string[];
  }): Promise<KnowledgePattern> {
    console.warn('[v4] knowledge.create not available');
    throw new Error('[v4] create endpoint removed');
  },

  /** @deprecated Use updateEntry instead. Store compatibility. */
  async update(_id: string, _updates: {
    title?: string;
    content?: string;
    category?: string;
    tags?: string[];
  }): Promise<KnowledgePattern> {
    console.warn('[v4] knowledge.update not available');
    throw new Error('[v4] update endpoint removed');
  },

  /** @deprecated Use deleteEntry instead. Store compatibility. */
  async delete(_id: string): Promise<void> {
    console.warn('[v4] knowledge.delete not available');
    throw new Error('[v4] delete endpoint removed');
  },

  /** @deprecated Use semanticSearch instead. Store compatibility. */
  async search(_query: string, _category?: string): Promise<KnowledgePattern[]> {
    console.warn('[v4] knowledge.search not available');
    return [];
  },

  /** @deprecated Derive from stats. Store compatibility. */
  async listCategories(): Promise<{ categories: string[] }> {
    console.warn('[v4] knowledge.listCategories not available');
    return { categories: [] };
  },
};
