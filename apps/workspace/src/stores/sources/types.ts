/**
 * Cyrenza Sources Store Types
 */

// =============================================================================
// SOURCE
// =============================================================================

export type SourceType =
  | 'document'
  | 'webpage'
  | 'api'
  | 'database'
  | 'file'
  | 'manual';

export type SourceStatus =
  | 'pending'
  | 'indexing'
  | 'ready'
  | 'failed'
  | 'error'
  | 'outdated';

export interface Source {
  source_id: string;
  workspace_id?: string;
  name: string;
  type: SourceType;
  status: SourceStatus;
  url?: string;
  description?: string;
  content_hash?: string;
  chunk_count?: number;
  token_count?: number;
  last_indexed_at?: string;
  created_at: string;
  updated_at: string;
  metadata?: SourceMetadata;
}

export interface SourceMetadata {
  mime_type?: string;
  file_size?: number;
  page_count?: number;
  language?: string;
  author?: string;
  tags?: string[];
  custom_fields?: Record<string, string>;
}

// =============================================================================
// SOURCE CHUNK
// =============================================================================

export interface SourceChunk {
  chunk_id: string;
  source_id: string;
  content: string;
  embedding?: number[];
  position: number;
  metadata?: ChunkMetadata;
}

export interface ChunkMetadata {
  page?: number;
  section?: string;
  heading?: string;
}

// =============================================================================
// SOURCE REQUESTS
// =============================================================================

export interface CreateSourceRequest {
  name: string;
  type: SourceType;
  url?: string;
  description?: string;
  content?: string;
  file?: File;
}

export interface SearchSourcesRequest {
  query: string;
  source_ids?: string[];
  limit?: number;
  min_score?: number;
}

export interface SearchResult {
  chunk_id: string;
  source_id: string;
  source_name: string;
  content: string;
  score: number;
  metadata?: ChunkMetadata;
}

// =============================================================================
// SOURCES STORE
// =============================================================================

export interface SourcesState {
  // Sources
  sources: Map<string, Source>;
  sourcesByType: Map<SourceType, Source[]>;

  // Search
  searchResults: SearchResult[];
  lastSearchQuery: string | null;

  // Selection
  selectedSourceIds: Set<string>;

  // Processing
  processingSourceIds: Set<string>;

  // Loading
  isLoading: boolean;
  isSearching: boolean;
  error: string | null;
}

export interface SourcesActions {
  // Fetch actions
  fetchSources: () => Promise<void>;
  fetchSource: (sourceId: string) => Promise<Source>;
  refreshSource: (sourceId: string) => Promise<void>;

  // CRUD actions
  createSource: (request: CreateSourceRequest) => Promise<Source>;
  updateSource: (sourceId: string, updates: Partial<Source>) => Promise<void>;
  deleteSource: (sourceId: string) => Promise<void>;
  deleteSources: (sourceIds: string[]) => Promise<void>;

  // Search actions
  searchSources: (request: SearchSourcesRequest) => Promise<SearchResult[]>;
  clearSearchResults: () => void;

  // Selection actions
  selectSource: (sourceId: string, multi?: boolean) => void;
  clearSelection: () => void;

  // State actions
  setError: (error: string | null) => void;
  reset: () => void;
}

export type SourcesStore = SourcesState & SourcesActions;
