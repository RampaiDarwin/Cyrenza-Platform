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
  SourceStatus,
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

// Map API Source (backend SourceResponse) to store Source
// eslint-disable-next-line @typescript-eslint/no-explicit-any
function mapApiSource(apiSource: any): Source {
  // Backend returns: source_id, name, source_type, status, last_sync, document_count, enabled, config
  // Also handle legacy frontend shape (id, title, url, type) for resilience
  const sourceId = (apiSource.source_id ?? apiSource.id ?? '') as string;
  const name = (apiSource.name ?? apiSource.title ?? '') as string;
  const sourceType = (apiSource.source_type ?? apiSource.type ?? 'webpage') as string;
  const status = (apiSource.status ?? 'pending') as string;
  const config = (apiSource.config ?? {}) as Record<string, unknown>;

  // Map source_type to store SourceType
  const typeMap: Record<string, SourceType> = {
    url: 'webpage', website: 'webpage', webpage: 'webpage',
    file: 'file', document: 'document',
    api: 'api', database: 'database', manual: 'manual',
  };
  const mappedType: SourceType = typeMap[sourceType] || 'webpage';

  // Map status
  const statusMap: Record<string, SourceStatus> = {
    active: 'ready', connected: 'ready', ready: 'ready',
    inactive: 'pending', pending: 'pending', indexing: 'indexing',
    error: 'failed', failed: 'failed', outdated: 'outdated',
  };
  const mappedStatus: SourceStatus = statusMap[status] || 'pending';

  return {
    source_id: sourceId,
    workspace_id: undefined,
    name,
    type: mappedType,
    status: mappedStatus,
    url: (config.url ?? apiSource.url ?? '') as string || undefined,
    description: (config.description ?? apiSource.description) as string | undefined,
    content_hash: undefined,
    chunk_count: (apiSource.document_count as number) || undefined,
    token_count: undefined,
    last_indexed_at: (apiSource.last_sync ?? apiSource.last_synced) as string | undefined,
    created_at: (apiSource.created_at ?? new Date().toISOString()) as string,
    updated_at: (apiSource.updated_at ?? apiSource.created_at ?? new Date().toISOString()) as string,
    metadata: apiSource.metadata as Record<string, unknown> | undefined,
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
          // Map store SourceType to backend source_type
          const typeMap: Record<string, string> = {
            webpage: 'url', website: 'url', document: 'file',
            file: 'file', api: 'api', database: 'database', manual: 'file',
          };
          const backendType = typeMap[request.type] || 'url';

          // Build config object with url/description if provided
          const config: Record<string, unknown> = {};
          if (request.url) config.url = request.url;
          if (request.description) config.description = request.description;

          const apiSource = await sourcesApi.create({
            name: request.name,
            source_type: backendType,
            config,
          });

          // Backend response doesn't include config/url, so merge request data
          const source = mapApiSource({
            ...apiSource,
            config,
            url: request.url,
            description: request.description,
          });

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
            name: updates.name,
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
