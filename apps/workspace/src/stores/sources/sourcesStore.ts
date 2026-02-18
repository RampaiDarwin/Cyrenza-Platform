/**
 * Cyrenza Sources Store
 *
 * Manages knowledge sources for RAG and context.
 */

import { create } from 'zustand';
import { devtools } from 'zustand/middleware';
import { sourcesApi } from '@/lib/api';
import { eventBus } from '@/lib/eventBus';
import { isSilentError } from '@/lib/api/errors';
import type {
  SourcesStore,
  SourcesState,
  Source,
  SourceType,
  SearchResult,
  CreateSourceRequest,
  SearchSourcesRequest,
} from './types';

// =============================================================================
// INITIAL STATE
// =============================================================================

const initialState: SourcesState = {
  sources: new Map(),
  sourcesByType: new Map(),
  searchResults: [],
  lastSearchQuery: null,
  selectedSourceIds: new Set(),
  processingSourceIds: new Set(),
  isLoading: false,
  isSearching: false,
  error: null,
};

// =============================================================================
// HELPERS
// =============================================================================

// Map API Source to store Source
function mapApiSource(apiSource: {
  id: string;
  title: string;
  url: string;
  type: 'website' | 'api' | 'database' | 'file';
  status: 'active' | 'inactive' | 'error';
  last_synced?: string;
  metadata?: Record<string, unknown>;
  created_at: string;
}): Source {
  return {
    source_id: apiSource.id,
    workspace_id: undefined,
    name: apiSource.title,
    type: apiSource.type as SourceType,
    status: apiSource.status === 'active' ? 'ready' : apiSource.status === 'error' ? 'failed' : 'pending',
    url: apiSource.url,
    description: undefined,
    content_hash: undefined,
    chunk_count: undefined,
    token_count: undefined,
    last_indexed_at: apiSource.last_synced,
    created_at: apiSource.created_at,
    updated_at: apiSource.created_at,
    metadata: apiSource.metadata,
  };
}

function groupByType(sources: Source[]): Map<SourceType, Source[]> {
  const grouped = new Map<SourceType, Source[]>();

  sources.forEach((source) => {
    const existing = grouped.get(source.type) || [];
    existing.push(source);
    grouped.set(source.type, existing);
  });

  return grouped;
}

// =============================================================================
// STORE
// =============================================================================

export const useSourcesStore = create<SourcesStore>()(
  devtools(
    (set, get) => ({
      ...initialState,

      // =====================================================================
      // FETCH ACTIONS
      // =====================================================================

      fetchSources: async () => {
        set({ isLoading: true, error: null });

        try {
          const response = await sourcesApi.list();

          const sources = new Map<string, Source>();
          const sourcesList: Source[] = [];

          response.items.forEach((apiSource) => {
            const source = mapApiSource(apiSource);
            sources.set(source.source_id, source);
            sourcesList.push(source);
          });

          set({
            sources,
            sourcesByType: groupByType(sourcesList),
            isLoading: false,
          });
        } catch (error) {
          if (!isSilentError(error)) console.warn('Failed to fetch sources - server may be unavailable:', (error as Error).message);
          set({ isLoading: false, error: (error as Error).message });
          // Don't throw - gracefully handle missing server
        }
      },

      fetchSource: async (sourceId: string) => {
        const { sources } = get();

        // Return cached if available and ready
        const cached = sources.get(sourceId);
        if (cached && cached.status === 'ready') return cached;

        set({ isLoading: true });

        try {
          const apiSource = await sourcesApi.get(sourceId);
          const source = mapApiSource(apiSource);

          const newSources = new Map(sources);
          newSources.set(sourceId, source);

          set({ sources: newSources, isLoading: false });
          return source;
        } catch (error) {
          set({ isLoading: false, error: (error as Error).message });
          if (!isSilentError(error)) throw error;
        }
      },

      refreshSource: async (sourceId: string) => {
        const { processingSourceIds } = get();

        // Mark as processing
        const newProcessing = new Set(processingSourceIds);
        newProcessing.add(sourceId);
        set({ processingSourceIds: newProcessing });

        try {
          await sourcesApi.sync(sourceId);

          // Poll for completion
          const pollStatus = async () => {
            const source = await get().fetchSource(sourceId);
            if (source.status === 'ready' || source.status === 'failed') {
              const currentProcessing = get().processingSourceIds;
              const updatedProcessing = new Set(currentProcessing);
              updatedProcessing.delete(sourceId);
              set({ processingSourceIds: updatedProcessing });

              if (source.status === 'ready') {
                eventBus.emit('source:indexed', { sourceId, chunkCount: source.chunk_count || 0 });
              }
            } else {
              setTimeout(pollStatus, 2000);
            }
          };

          pollStatus();
        } catch (error) {
          const currentProcessing = get().processingSourceIds;
          const updatedProcessing = new Set(currentProcessing);
          updatedProcessing.delete(sourceId);
          set({ processingSourceIds: updatedProcessing, error: (error as Error).message });
          if (!isSilentError(error)) throw error;
        }
      },

      // =====================================================================
      // CRUD ACTIONS
      // =====================================================================

      createSource: async (request: CreateSourceRequest) => {
        set({ isLoading: true, error: null });

        try {
          // Use the create API method
          const apiSource = await sourcesApi.create({
            title: request.name,
            url: request.url || '',
            type: request.type as 'website' | 'api' | 'database' | 'file',
          });

          const source = mapApiSource(apiSource);

          const { sources } = get();
          const newSources = new Map(sources);
          newSources.set(source.source_id, source);

          set({
            sources: newSources,
            sourcesByType: groupByType(Array.from(newSources.values())),
            isLoading: false,
          });

          // Add to processing if indexing
          if (source.status === 'pending' || source.status === 'indexing') {
            const newProcessing = new Set(get().processingSourceIds);
            newProcessing.add(source.source_id);
            set({ processingSourceIds: newProcessing });
          }

          eventBus.emit('source:created', { sourceId: source.source_id, type: source.type });
          return source;
        } catch (error) {
          set({ isLoading: false, error: (error as Error).message });
          if (!isSilentError(error)) throw error;
        }
      },

      updateSource: async (sourceId: string, updates: Partial<Source>) => {
        const { sources } = get();
        const source = sources.get(sourceId);
        if (!source) return;

        // Optimistic update
        const updatedSource = { ...source, ...updates };
        const newSources = new Map(sources);
        newSources.set(sourceId, updatedSource);

        set({
          sources: newSources,
          sourcesByType: groupByType(Array.from(newSources.values())),
        });

        try {
          await sourcesApi.update(sourceId, {
            title: updates.name,
          });
        } catch (error) {
          // Rollback
          set({ sources, sourcesByType: groupByType(Array.from(sources.values())) });
          if (!isSilentError(error)) throw error;
        }
      },

      deleteSource: async (sourceId: string) => {
        const { sources, selectedSourceIds } = get();

        // Optimistic delete
        const newSources = new Map(sources);
        newSources.delete(sourceId);

        const newSelection = new Set(selectedSourceIds);
        newSelection.delete(sourceId);

        set({
          sources: newSources,
          sourcesByType: groupByType(Array.from(newSources.values())),
          selectedSourceIds: newSelection,
        });

        try {
          await sourcesApi.delete(sourceId);
          eventBus.emit('source:deleted', { sourceId });
        } catch (error) {
          // Rollback
          set({
            sources,
            sourcesByType: groupByType(Array.from(sources.values())),
            selectedSourceIds,
          });
          if (!isSilentError(error)) throw error;
        }
      },

      deleteSources: async (sourceIds: string[]) => {
        await Promise.all(sourceIds.map((id) => get().deleteSource(id)));
      },

      // =====================================================================
      // SEARCH ACTIONS
      // =====================================================================

      searchSources: async (request: SearchSourcesRequest) => {
        set({ isSearching: true, error: null, lastSearchQuery: request.query });

        try {
          // Note: Search functionality may need a separate API endpoint
          // For now, filter locally from loaded sources
          const { sources } = get();
          const query = request.query.toLowerCase();
          
          const results: SearchResult[] = Array.from(sources.values())
            .filter((source) => 
              source.name.toLowerCase().includes(query) ||
              source.description?.toLowerCase().includes(query)
            )
            .map((source) => ({
              chunk_id: source.source_id,
              source_id: source.source_id,
              source_name: source.name,
              content: source.description || source.name,
              score: 1.0,
              metadata: undefined,
            }));

          set({ searchResults: results, isSearching: false });
          return results;
        } catch (error) {
          set({ isSearching: false, error: (error as Error).message });
          if (!isSilentError(error)) throw error;
        }
      },

      clearSearchResults: () => {
        set({ searchResults: [], lastSearchQuery: null });
      },

      // =====================================================================
      // SELECTION ACTIONS
      // =====================================================================

      selectSource: (sourceId: string, multi = false) => {
        const { selectedSourceIds } = get();

        if (multi) {
          const newSelection = new Set(selectedSourceIds);
          if (newSelection.has(sourceId)) {
            newSelection.delete(sourceId);
          } else {
            newSelection.add(sourceId);
          }
          set({ selectedSourceIds: newSelection });
        } else {
          set({ selectedSourceIds: new Set([sourceId]) });
        }
      },

      clearSelection: () => {
        set({ selectedSourceIds: new Set() });
      },

      // =====================================================================
      // STATE ACTIONS
      // =====================================================================

      setError: (error) => set({ error }),

      reset: () => set(initialState),
    }),
    { name: 'SourcesStore' }
  )
);

// =============================================================================
// SELECTORS
// =============================================================================

export const selectSourcesList = (state: SourcesStore) =>
  Array.from(state.sources.values());

export const selectReadySources = (state: SourcesStore) =>
  Array.from(state.sources.values()).filter((s) => s.status === 'ready');

export const selectSourcesByType = (type: SourceType) => (state: SourcesStore) =>
  state.sourcesByType.get(type) || [];

export const selectProcessingSources = (state: SourcesStore) =>
  Array.from(state.sources.values()).filter((s) =>
    state.processingSourceIds.has(s.source_id)
  );

export const selectSelectedSources = (state: SourcesStore) =>
  Array.from(state.sources.values()).filter((s) =>
    state.selectedSourceIds.has(s.source_id)
  );

export const selectSourceStats = (state: SourcesStore) => {
  const sources = Array.from(state.sources.values());
  return {
    total: sources.length,
    ready: sources.filter((s) => s.status === 'ready').length,
    processing: sources.filter((s) => s.status === 'indexing' || s.status === 'pending').length,
    error: sources.filter((s) => s.status === 'error').length,
    totalChunks: sources.reduce((sum, s) => sum + (s.chunk_count ?? 0), 0),
    totalTokens: sources.reduce((sum, s) => sum + (s.token_count ?? 0), 0),
  };
};

// =============================================================================
// EVENT LISTENERS
// =============================================================================

eventBus.on('workspace:changed', () => {
  useSourcesStore.getState().reset();
});

eventBus.on('auth:logout', () => {
  useSourcesStore.getState().reset();
});
