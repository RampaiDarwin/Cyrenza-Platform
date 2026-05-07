/**
 * Cyrenza Encyclopedia API
 *
 * Curated knowledge repository endpoints.
 * Backend: /v1/knowledge/*
 *
 * [v4] All endpoints stubbed — not available in v4 backend.
 */

// =============================================================================
// TYPES
// =============================================================================

export type EntryCategory =
  | 'concept'
  | 'process'
  | 'policy'
  | 'term'
  | 'glossary'
  | 'reference'
  | 'guide'
  | 'best_practice'
  | 'standard'
  | 'regulation'
  | 'framework'
  | 'methodology'
  | 'template'
  | 'auto_extracted'
  | 'pattern'
  | 'insight';

export type EntryStatus =
  | 'draft'
  | 'pending_review'
  | 'approved'
  | 'published'
  | 'archived'
  | 'retracted';

export type RelationType =
  | 'related'
  | 'parent'
  | 'child'
  | 'prerequisite'
  | 'supersedes'
  | 'references'
  | 'contradicts'
  | 'extends';

export type ChangeType = 'create' | 'update' | 'publish' | 'archive' | 'restore';

export type WorkflowAction = 'publish' | 'archive' | 'submit_review' | 'approve' | 'reject';

export interface EncyclopediaEntry {
  entry_id: string;
  tenant_id: string;
  workspace_id: string;
  title: string;
  slug: string;
  content: string;
  summary: string | null;
  category: EntryCategory;
  tags: string[];
  domains: string[];
  status: EntryStatus;
  published: boolean;
  published_at: string | null;
  quality_score: number;
  usage_count: number;
  view_count: number;
  author_id: string | null;
  version: number;
  created_at: string;
  updated_at: string;
  metadata: Record<string, unknown>;
}

export interface EntryCreateRequest {
  title: string;
  content: string;
  summary?: string;
  category?: EntryCategory;
  tags?: string[];
  domains?: string[];
  metadata?: Record<string, unknown>;
  publish?: boolean;
}

export interface EntryUpdateRequest {
  title?: string;
  content?: string;
  summary?: string;
  category?: EntryCategory;
  tags?: string[];
  domains?: string[];
  metadata?: Record<string, unknown>;
}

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

export interface EntryRelation {
  relation_id: string;
  source_entry_id: string;
  target_entry_id: string;
  relation_type: RelationType;
  description: string | null;
  bidirectional: boolean;
  created_at: string;
}

export interface EntryDiff {
  entry_id: string;
  from_version: number;
  to_version: number;
  title_changed: boolean;
  content_diff: string;
  summary_diff: string | null;
  tags_added: string[];
  tags_removed: string[];
}

export interface EntrySearchRequest {
  query: string;
  search_type?: 'keyword' | 'semantic' | 'hybrid';
  categories?: EntryCategory[];
  tags?: string[];
  domains?: string[];
  published_only?: boolean;
  page?: number;
  page_size?: number;
}

export interface EntrySearchResponse {
  entries: EncyclopediaEntry[];
  total: number;
  query_time_ms: number;
  semantic_scores: Record<string, number>;
}

export interface CategoryInfo {
  category: EntryCategory;
  name: string;
  description: string;
  entry_count: number;
  icon?: string;
}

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

  async createEntry(_request: EntryCreateRequest): Promise<EncyclopediaEntry> {
    console.warn('[v4] encyclopedia.createEntry not available');
    throw new Error('[v4] createEntry endpoint removed');
  },

  async listEntries(_options?: {
    category?: EntryCategory;
    status?: EntryStatus;
    tags?: string[];
    domains?: string[];
    published_only?: boolean;
    page?: number;
    page_size?: number;
  }): Promise<EntryListResponse> {
    console.warn('[v4] encyclopedia.listEntries not available');
    return { items: [], total: 0, page: 1, page_size: 50, has_more: false };
  },

  async getEntry(_entryId: string): Promise<EncyclopediaEntry> {
    console.warn('[v4] encyclopedia.getEntry not available');
    throw new Error('[v4] getEntry endpoint removed');
  },

  async getEntryBySlug(_slug: string): Promise<EncyclopediaEntry> {
    console.warn('[v4] encyclopedia.getEntryBySlug not available');
    throw new Error('[v4] getEntryBySlug endpoint removed');
  },

  async updateEntry(
    _entryId: string,
    _request: EntryUpdateRequest
  ): Promise<EncyclopediaEntry> {
    console.warn('[v4] encyclopedia.updateEntry not available');
    throw new Error('[v4] updateEntry endpoint removed');
  },

  async deleteEntry(_entryId: string): Promise<void> {
    console.warn('[v4] encyclopedia.deleteEntry not available');
    throw new Error('[v4] deleteEntry endpoint removed');
  },

  // =========================================================================
  // SEARCH
  // =========================================================================

  async search(_request: EntrySearchRequest): Promise<EntrySearchResponse> {
    console.warn('[v4] encyclopedia.search not available');
    return { entries: [], total: 0, query_time_ms: 0, semantic_scores: {} };
  },

  async findSimilar(
    _entryId: string,
    _limit?: number
  ): Promise<EncyclopediaEntry[]> {
    console.warn('[v4] encyclopedia.findSimilar not available');
    return [];
  },

  // =========================================================================
  // CATEGORIES
  // =========================================================================

  async listCategories(): Promise<CategoryInfo[]> {
    console.warn('[v4] encyclopedia.listCategories not available');
    return [];
  },

  // =========================================================================
  // VERSIONS
  // =========================================================================

  async listVersions(_entryId: string): Promise<EntryVersion[]> {
    console.warn('[v4] encyclopedia.listVersions not available');
    return [];
  },

  async getVersion(_entryId: string, _version: number): Promise<EntryVersion> {
    console.warn('[v4] encyclopedia.getVersion not available');
    throw new Error('[v4] getVersion endpoint removed');
  },

  async restoreVersion(_entryId: string, _version: number): Promise<EncyclopediaEntry> {
    console.warn('[v4] encyclopedia.restoreVersion not available');
    throw new Error('[v4] restoreVersion endpoint removed');
  },

  async getDiff(
    _entryId: string,
    _fromVersion: number,
    _toVersion: number
  ): Promise<EntryDiff> {
    console.warn('[v4] encyclopedia.getDiff not available');
    throw new Error('[v4] getDiff endpoint removed');
  },

  // =========================================================================
  // RELATIONSHIPS
  // =========================================================================

  async addRelation(
    _entryId: string,
    _targetEntryId: string,
    _relationType: RelationType,
    _options?: { description?: string; bidirectional?: boolean }
  ): Promise<EntryRelation> {
    console.warn('[v4] encyclopedia.addRelation not available');
    throw new Error('[v4] addRelation endpoint removed');
  },

  async getRelated(_entryId: string): Promise<{
    relations: EntryRelation[];
    entries: EncyclopediaEntry[];
  }> {
    console.warn('[v4] encyclopedia.getRelated not available');
    return { relations: [], entries: [] };
  },

  async removeRelation(_entryId: string, _relationId: string): Promise<void> {
    console.warn('[v4] encyclopedia.removeRelation not available');
    throw new Error('[v4] removeRelation endpoint removed');
  },

  // =========================================================================
  // WORKFLOW
  // =========================================================================

  async executeWorkflow(
    _entryId: string,
    _action: WorkflowAction,
    _reason?: string
  ): Promise<EncyclopediaEntry> {
    console.warn('[v4] encyclopedia.executeWorkflow not available');
    throw new Error('[v4] executeWorkflow endpoint removed');
  },

  async submitForReview(_entryId: string): Promise<EncyclopediaEntry> {
    console.warn('[v4] encyclopedia.submitForReview not available');
    throw new Error('[v4] submitForReview endpoint removed');
  },

  async approve(_entryId: string): Promise<EncyclopediaEntry> {
    console.warn('[v4] encyclopedia.approve not available');
    throw new Error('[v4] approve endpoint removed');
  },

  async reject(_entryId: string, _reason: string): Promise<EncyclopediaEntry> {
    console.warn('[v4] encyclopedia.reject not available');
    throw new Error('[v4] reject endpoint removed');
  },

  async publish(_entryId: string): Promise<EncyclopediaEntry> {
    console.warn('[v4] encyclopedia.publish not available');
    throw new Error('[v4] publish endpoint removed');
  },

  async archive(_entryId: string): Promise<EncyclopediaEntry> {
    console.warn('[v4] encyclopedia.archive not available');
    throw new Error('[v4] archive endpoint removed');
  },

  // =========================================================================
  // SUGGESTIONS
  // =========================================================================

  async listSuggestions(
    _entryId: string,
    _status?: SuggestionStatus
  ): Promise<SuggestionListResponse> {
    console.warn('[v4] encyclopedia.listSuggestions not available');
    return { suggestions: [], total: 0 };
  },

  async resolveSuggestion(
    _entryId: string,
    _suggestionId: string,
    _action: SuggestionAction
  ): Promise<EntrySuggestion> {
    console.warn('[v4] encyclopedia.resolveSuggestion not available');
    throw new Error('[v4] resolveSuggestion endpoint removed');
  },

  async getPendingSuggestions(): Promise<SuggestionListResponse> {
    console.warn('[v4] encyclopedia.getPendingSuggestions not available');
    return { suggestions: [], total: 0 };
  },
};
