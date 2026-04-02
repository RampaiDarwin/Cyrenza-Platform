/**
 * Cyrenza Encyclopedia API
 * 
 * Curated knowledge repository endpoints.
 * Backend: /v1/knowledge/*
 * 
 * The Encyclopedia is a curated knowledge hub containing:
 * - Concepts, processes, and policies
 * - Terms and glossary definitions
 * - Reference materials and guides
 * - Auto-extracted patterns and insights
 */

import { get, post, put, del } from './client';

// =============================================================================
// TYPES
// =============================================================================

/**
 * Entry categories for organizing knowledge
 */
export type EntryCategory =
  // Core knowledge types
  | 'concept'         // Fundamental concepts
  | 'process'         // Business processes
  | 'policy'          // Organizational policies
  | 'term'            // Domain-specific terms
  | 'glossary'        // Glossary definitions
  // Reference materials
  | 'reference'       // Reference documents
  | 'guide'           // How-to guides
  | 'best_practice'   // Best practices
  | 'standard'        // Industry standards
  // Domain-specific
  | 'regulation'      // Regulatory information
  | 'framework'       // Frameworks and models
  | 'methodology'     // Methodologies
  | 'template'        // Reusable templates
  // Auto-extracted
  | 'auto_extracted'  // AI-extracted knowledge
  | 'pattern'         // Detected patterns
  | 'insight';        // Generated insights

/**
 * Entry workflow status
 */
export type EntryStatus =
  | 'draft'           // Work in progress
  | 'pending_review'  // Awaiting approval
  | 'approved'        // Approved but not published
  | 'published'       // Live and searchable
  | 'archived'        // No longer active
  | 'retracted';      // Withdrawn (errors found)

/**
 * Relationship types between entries
 */
export type RelationType =
  | 'related'       // General relationship
  | 'parent'        // Parent entry
  | 'child'         // Child entry
  | 'prerequisite'  // Must read first
  | 'supersedes'    // Replaces older entry
  | 'references'    // Cites this entry
  | 'contradicts'   // Conflicting information
  | 'extends';      // Builds upon

/**
 * Version change types
 */
export type ChangeType = 'create' | 'update' | 'publish' | 'archive' | 'restore';

/**
 * Workflow actions
 */
export type WorkflowAction = 'publish' | 'archive' | 'submit_review' | 'approve' | 'reject';

/**
 * Encyclopedia entry
 */
export interface EncyclopediaEntry {
  entry_id: string;
  tenant_id: string;
  workspace_id: string;
  title: string;
  slug: string;                    // URL-safe identifier
  content: string;                 // Markdown content
  summary: string | null;
  category: EntryCategory;
  tags: string[];
  domains: string[];               // Industry domains
  status: EntryStatus;
  published: boolean;
  published_at: string | null;
  quality_score: number;           // 0-1 AI-assessed quality
  usage_count: number;             // Times used by agents
  view_count: number;
  author_id: string | null;
  version: number;
  created_at: string;
  updated_at: string;
  metadata: Record<string, unknown>;
}

/**
 * Create entry request
 */
export interface EntryCreateRequest {
  title: string;                   // 1-500 chars
  content: string;                 // Markdown content
  summary?: string;                // Max 500 chars
  category?: EntryCategory;        // Default: "reference"
  tags?: string[];
  domains?: string[];              // Industry domains
  metadata?: Record<string, unknown>;
  publish?: boolean;               // Publish immediately
}

/**
 * Update entry request
 */
export interface EntryUpdateRequest {
  title?: string;
  content?: string;
  summary?: string;
  category?: EntryCategory;
  tags?: string[];
  domains?: string[];
  metadata?: Record<string, unknown>;
}

/**
 * Entry version
 */
export interface EntryVersion {
  version_id: string;
  entry_id: string;
  title: string;
  content: string;
  summary: string | null;
  version_number: number;
  change_type: ChangeType;
  change_summary: string | null;
  author_id: string | null;
  created_at: string;
}

/**
 * Entry relationship
 */
export interface EntryRelation {
  relation_id: string;
  source_entry_id: string;
  target_entry_id: string;
  relation_type: RelationType;
  description: string | null;
  bidirectional: boolean;
  created_at: string;
}

/**
 * Diff between versions
 */
export interface EntryDiff {
  entry_id: string;
  from_version: number;
  to_version: number;
  title_changed: boolean;
  content_diff: string;            // Unified diff format
  summary_diff: string | null;
  tags_added: string[];
  tags_removed: string[];
}

/**
 * Search request
 */
export interface EntrySearchRequest {
  query: string;                   // Required, min 1 char
  search_type?: 'keyword' | 'semantic' | 'hybrid';  // Default: hybrid
  categories?: EntryCategory[];
  tags?: string[];
  domains?: string[];
  published_only?: boolean;        // Default: true
  page?: number;
  page_size?: number;              // Max 100
}

/**
 * Search response
 */
export interface EntrySearchResponse {
  entries: EncyclopediaEntry[];
  total: number;
  query_time_ms: number;
  semantic_scores: Record<string, number>;  // entry_id -> relevance score
}

/**
 * Category info
 */
export interface CategoryInfo {
  category: EntryCategory;
  name: string;
  description: string;
  entry_count: number;
  icon?: string;
}

/**
 * Suggestion types for AI-proposed improvements
 */
export type SuggestionType =
  | 'add_tags'
  | 'add_domains'
  | 'add_related'
  | 'improve_summary'
  | 'expand_content'
  | 'quality_fix'
  | 'category_change'
  | 'rewrite_section';

export type SuggestionStatus = 'pending' | 'accepted' | 'rejected';

export type SuggestionAction = 'accept' | 'reject';

/**
 * Suggestion response from backend
 */
export interface EntrySuggestion {
  suggestion_id: string;
  entry_id: string;
  suggestion_type: SuggestionType;
  status: SuggestionStatus;
  title: string;
  description: string;
  payload: Record<string, unknown>;
  source: string;
  confidence: number;
  resolved_by: string | null;
  resolved_at: string | null;
  created_at: string;
}

export interface SuggestionListResponse {
  suggestions: EntrySuggestion[];
  total: number;
}

/**
 * Paginated entry response
 */
export interface EntryListResponse {
  items: EncyclopediaEntry[];
  total: number;
  page: number;
  page_size: number;
  has_more: boolean;
}

// =============================================================================
// API
// =============================================================================

export const encyclopediaApi = {
  // =========================================================================
  // ENTRIES
  // =========================================================================

  /**
   * Create a new entry
   * Backend: POST /v1/knowledge/entries
   */
  async createEntry(request: EntryCreateRequest): Promise<EncyclopediaEntry> {
    return post<EncyclopediaEntry>('/knowledge/entries', request);
  },

  /**
   * List entries with pagination and filtering
   * Backend: GET /v1/knowledge/entries
   */
  async listEntries(options?: {
    category?: EntryCategory;
    status?: EntryStatus;
    tags?: string[];
    domains?: string[];
    published_only?: boolean;
    page?: number;
    page_size?: number;
  }): Promise<EntryListResponse> {
    const raw = await get<Record<string, unknown>>('/knowledge/entries', options);

    // Backend returns { entries: [...], total, page } but frontend expects { items: [...], ... }
    const items = (raw.items ?? raw.entries ?? []) as EncyclopediaEntry[];
    const total = (raw.total as number) ?? items.length;
    const page = (raw.page as number) ?? 1;
    const pageSize = (raw.page_size as number) ?? options?.page_size ?? 50;

    return {
      items,
      total,
      page,
      page_size: pageSize,
      has_more: page * pageSize < total,
    };
  },

  /**
   * Get entry by ID
   * Backend: GET /v1/knowledge/entries/{id}
   */
  async getEntry(entryId: string): Promise<EncyclopediaEntry> {
    return get<EncyclopediaEntry>(`/knowledge/entries/${entryId}`);
  },

  /**
   * Get entry by slug
   * Backend: GET /v1/knowledge/entries/slug/{slug}
   */
  async getEntryBySlug(slug: string): Promise<EncyclopediaEntry> {
    return get<EncyclopediaEntry>(`/knowledge/entries/slug/${slug}`);
  },

  /**
   * Update entry
   * Backend: PUT /v1/knowledge/entries/{id}
   */
  async updateEntry(
    entryId: string,
    request: EntryUpdateRequest
  ): Promise<EncyclopediaEntry> {
    return put<EncyclopediaEntry>(`/knowledge/entries/${entryId}`, request);
  },

  /**
   * Delete entry (soft delete)
   * Backend: DELETE /v1/knowledge/entries/{id}
   */
  async deleteEntry(entryId: string): Promise<void> {
    return del(`/knowledge/entries/${entryId}`);
  },

  // =========================================================================
  // SEARCH
  // =========================================================================

  /**
   * Search entries
   * Backend: POST /v1/knowledge/search
   */
  async search(request: EntrySearchRequest): Promise<EntrySearchResponse> {
    return post<EntrySearchResponse>('/knowledge/search', request);
  },

  /**
   * Find similar entries
   * Backend: GET /v1/knowledge/entries/{id}/similar
   */
  async findSimilar(
    entryId: string,
    limit?: number
  ): Promise<EncyclopediaEntry[]> {
    const response = await get<{ entries: EncyclopediaEntry[] }>(
      `/knowledge/entries/${entryId}/similar`,
      { limit }
    );
    return response.entries;
  },

  // =========================================================================
  // CATEGORIES
  // =========================================================================

  /**
   * List all categories with counts
   * Backend: GET /v1/knowledge/categories
   */
  async listCategories(): Promise<CategoryInfo[]> {
    const response = await get<{ categories: CategoryInfo[] }>(
      '/knowledge/categories'
    );
    return response.categories;
  },

  // =========================================================================
  // VERSIONS
  // =========================================================================

  /**
   * Get version history
   * Backend: GET /v1/knowledge/entries/{id}/versions
   */
  async listVersions(entryId: string): Promise<EntryVersion[]> {
    const response = await get<{ versions: EntryVersion[] }>(
      `/knowledge/entries/${entryId}/versions`
    );
    return response.versions;
  },

  /**
   * Get specific version
   * Backend: GET /v1/knowledge/entries/{id}/versions/{version}
   */
  async getVersion(entryId: string, version: number): Promise<EntryVersion> {
    return get<EntryVersion>(
      `/knowledge/entries/${entryId}/versions/${version}`
    );
  },

  /**
   * Restore a previous version
   * Backend: POST /v1/knowledge/entries/{id}/versions/{version}/restore
   */
  async restoreVersion(entryId: string, version: number): Promise<EncyclopediaEntry> {
    return post<EncyclopediaEntry>(
      `/knowledge/entries/${entryId}/versions/${version}/restore`,
      {}
    );
  },

  /**
   * Get diff between versions
   * Backend: GET /v1/knowledge/entries/{id}/diff
   */
  async getDiff(
    entryId: string,
    fromVersion: number,
    toVersion: number
  ): Promise<EntryDiff> {
    return get<EntryDiff>(`/knowledge/entries/${entryId}/diff`, {
      from_version: fromVersion,
      to_version: toVersion,
    });
  },

  // =========================================================================
  // RELATIONSHIPS
  // =========================================================================

  /**
   * Add relationship between entries
   * Backend: POST /v1/knowledge/entries/{id}/relations
   */
  async addRelation(
    entryId: string,
    targetEntryId: string,
    relationType: RelationType,
    options?: { description?: string; bidirectional?: boolean }
  ): Promise<EntryRelation> {
    return post<EntryRelation>(`/knowledge/entries/${entryId}/relations`, {
      target_entry_id: targetEntryId,
      relation_type: relationType,
      ...options,
    });
  },

  /**
   * Get related entries
   * Backend: GET /v1/knowledge/entries/{id}/related
   */
  async getRelated(entryId: string): Promise<{
    relations: EntryRelation[];
    entries: EncyclopediaEntry[];
  }> {
    return get(`/knowledge/entries/${entryId}/related`);
  },

  /**
   * Remove relationship
   * Backend: DELETE /v1/knowledge/entries/{id}/relations/{relation_id}
   */
  async removeRelation(entryId: string, relationId: string): Promise<void> {
    return del(`/knowledge/entries/${entryId}/relations/${relationId}`);
  },

  // =========================================================================
  // WORKFLOW
  // =========================================================================

  /**
   * Execute workflow action
   * Backend: POST /v1/knowledge/entries/{id}/workflow
   */
  async executeWorkflow(
    entryId: string,
    action: WorkflowAction,
    reason?: string
  ): Promise<EncyclopediaEntry> {
    return post<EncyclopediaEntry>(`/knowledge/entries/${entryId}/workflow`, {
      action,
      reason,
    });
  },

  /**
   * Submit entry for review
   */
  async submitForReview(entryId: string): Promise<EncyclopediaEntry> {
    return this.executeWorkflow(entryId, 'submit_review');
  },

  /**
   * Approve entry
   */
  async approve(entryId: string): Promise<EncyclopediaEntry> {
    return this.executeWorkflow(entryId, 'approve');
  },

  /**
   * Reject entry with reason
   */
  async reject(entryId: string, reason: string): Promise<EncyclopediaEntry> {
    return this.executeWorkflow(entryId, 'reject', reason);
  },

  /**
   * Publish entry
   */
  async publish(entryId: string): Promise<EncyclopediaEntry> {
    return this.executeWorkflow(entryId, 'publish');
  },

  /**
   * Archive entry
   */
  async archive(entryId: string): Promise<EncyclopediaEntry> {
    return this.executeWorkflow(entryId, 'archive');
  },

  // =========================================================================
  // SUGGESTIONS
  // =========================================================================

  /**
   * List suggestions for an entry
   * Backend: GET /v1/knowledge/entries/{id}/suggestions
   */
  async listSuggestions(
    entryId: string,
    status?: SuggestionStatus
  ): Promise<SuggestionListResponse> {
    return get<SuggestionListResponse>(
      `/knowledge/entries/${entryId}/suggestions`,
      status ? { status } : undefined
    );
  },

  /**
   * Resolve (accept or dismiss) a suggestion
   * Backend: POST /v1/knowledge/entries/{id}/suggestions/{suggestion_id}/resolve
   */
  async resolveSuggestion(
    entryId: string,
    suggestionId: string,
    action: SuggestionAction
  ): Promise<EntrySuggestion> {
    return post<EntrySuggestion>(
      `/knowledge/entries/${entryId}/suggestions/${suggestionId}/resolve`,
      { action }
    );
  },

  /**
   * Get pending suggestion count across all entries
   * Backend: GET /v1/knowledge/suggestions/pending
   */
  async getPendingSuggestions(): Promise<SuggestionListResponse> {
    return get<SuggestionListResponse>('/knowledge/suggestions/pending');
  },
};
