/**
 * Cyrenza Encyclopedia Store Types
 * 
 * Types for the curated knowledge repository.
 */

// =============================================================================
// ENTRY TYPES
// =============================================================================

export type EntryCategory =
  | 'concept'
  | 'process'
  | 'policy'
  | 'reference'
  | 'glossary'
  | 'faq'
  | 'guide'
  | 'best-practice';

export type EntryStatus =
  | 'draft'
  | 'in_review'
  | 'published'
  | 'archived';

export type RelationType =
  | 'related_to'
  | 'parent_of'
  | 'child_of'
  | 'see_also'
  | 'contradicts'
  | 'supersedes'
  | 'depends_on';

export type WorkflowAction =
  | 'publish'
  | 'archive'
  | 'submit_review'
  | 'approve'
  | 'reject';

// =============================================================================
// ENTRY
// =============================================================================

export interface EncyclopediaEntry {
  entry_id: string;
  workspace_id: string;
  title: string;
  slug: string;
  summary: string;
  content: string;
  category: EntryCategory;
  status: EntryStatus;
  tags: string[];
  author_id: string;
  version: number;
  views: number;
  helpful_count: number;
  created_at: string;
  updated_at: string;
  published_at?: string;
  metadata?: EntryMetadata;
}

export interface EntryMetadata {
  author_name?: string;
  last_editor_id?: string;
  last_editor_name?: string;
  review_notes?: string;
  custom_fields?: Record<string, string>;
}

// =============================================================================
// VERSION
// =============================================================================

export interface EntryVersion {
  version_id: string;
  entry_id: string;
  version_number: number;
  title: string;
  content: string;
  change_summary?: string;
  author_id: string;
  created_at: string;
}

// =============================================================================
// RELATION
// =============================================================================

export interface EntryRelation {
  relation_id: string;
  source_entry_id: string;
  target_entry_id: string;
  relation_type: RelationType;
  created_at: string;
}

// =============================================================================
// CATEGORY INFO
// =============================================================================

export interface CategoryInfo {
  category: EntryCategory;
  count: number;
  last_updated?: string;
}

// =============================================================================
// SEARCH
// =============================================================================

export interface EntrySearchResult {
  entry: EncyclopediaEntry;
  score: number;
  highlights?: string[];
}

// =============================================================================
// REQUESTS
// =============================================================================

export interface CreateEntryRequest {
  title: string;
  summary: string;
  content: string;
  category: EntryCategory;
  tags?: string[];
}

export interface UpdateEntryRequest {
  title?: string;
  summary?: string;
  content?: string;
  category?: EntryCategory;
  tags?: string[];
  change_summary?: string;
}

export interface SearchEntriesRequest {
  query: string;
  category?: EntryCategory;
  status?: EntryStatus;
  tags?: string[];
  limit?: number;
}

// =============================================================================
// SUGGESTIONS
// =============================================================================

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

// =============================================================================
// STORE
// =============================================================================

export interface EncyclopediaState {
  // Entries
  entries: Map<string, EncyclopediaEntry>;
  entriesByCategory: Map<EntryCategory, EncyclopediaEntry[]>;
  entriesByStatus: Map<EntryStatus, EncyclopediaEntry[]>;
  
  // Versions
  versions: Map<string, EntryVersion[]>;
  
  // Relations
  relations: Map<string, EntryRelation[]>;
  
  // Categories
  categories: CategoryInfo[];
  
  // Search
  searchResults: EntrySearchResult[];
  lastSearchQuery: string | null;
  
  // Suggestions
  suggestions: Map<string, EntrySuggestion[]>; // entry_id -> suggestions
  pendingSuggestionCount: number;
  
  // Selection
  selectedEntryId: string | null;
  
  // Loading
  isLoading: boolean;
  isSaving: boolean;
  isSearching: boolean;
  error: string | null;
  
  // Pagination
  hasMore: boolean;
  cursor: string | null;
}

export interface EncyclopediaActions {
  // Fetch actions
  fetchEntries: (category?: EntryCategory, status?: EntryStatus) => Promise<void>;
  fetchEntry: (entryId: string, forceRefresh?: boolean) => Promise<EncyclopediaEntry>;
  fetchVersions: (entryId: string) => Promise<EntryVersion[]>;
  fetchRelatedEntries: (entryId: string) => Promise<EncyclopediaEntry[]>;
  fetchCategories: () => Promise<void>;
  
  // CRUD actions
  createEntry: (request: CreateEntryRequest) => Promise<EncyclopediaEntry>;
  updateEntry: (entryId: string, request: UpdateEntryRequest) => Promise<void>;
  deleteEntry: (entryId: string) => Promise<void>;
  
  // Version actions
  restoreVersion: (entryId: string, versionId: string) => Promise<void>;
  
  // Relation actions
  addRelation: (sourceId: string, targetId: string, type: RelationType) => Promise<void>;
  removeRelation: (relationId: string) => Promise<void>;
  
  // Workflow actions
  publishEntry: (entryId: string) => Promise<void>;
  archiveEntry: (entryId: string) => Promise<void>;
  submitForReview: (entryId: string) => Promise<void>;
  approveEntry: (entryId: string) => Promise<void>;
  rejectEntry: (entryId: string, reason?: string) => Promise<void>;
  
  // Suggestion actions
  fetchSuggestions: (entryId: string) => Promise<EntrySuggestion[]>;
  resolveSuggestion: (entryId: string, suggestionId: string, action: 'accept' | 'reject') => Promise<void>;
  fetchPendingSuggestionCount: () => Promise<void>;
  
  // Search actions
  searchEntries: (request: SearchEntriesRequest) => Promise<EntrySearchResult[]>;
  semanticSearch: (query: string, limit?: number) => Promise<EntrySearchResult[]>;
  clearSearchResults: () => void;
  
  // Selection
  selectEntry: (entryId: string | null) => void;
  
  // State actions
  setError: (error: string | null) => void;
  reset: () => void;
}

export type EncyclopediaStore = EncyclopediaState & EncyclopediaActions;
