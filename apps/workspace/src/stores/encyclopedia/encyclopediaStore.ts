/**
 * Cyrenza Encyclopedia Store
 *
 * Manages curated knowledge entries for the workspace.
 */

import { create } from 'zustand';
import { devtools } from 'zustand/middleware';
import { encyclopediaApi } from '@/lib/api';
import type {
  EncyclopediaEntry as ApiEntry,
  EntryCategory as ApiCategory,
  EntryStatus as ApiStatus,
  EntryVersion as ApiVersion,
  RelationType as ApiRelationType,
} from '@/lib/api/encyclopedia';
import { isSilentError } from '@/lib/api/errors';
import { eventBus } from '@/lib/eventBus';
import { ensureHtml } from '@/lib/markdownToHtml';
import type {
  EncyclopediaStore,
  EncyclopediaState,
  EncyclopediaEntry,
  EntryCategory,
  EntryStatus,
  EntryVersion,
  CategoryInfo,
  EntrySearchResult,
  CreateEntryRequest,
  UpdateEntryRequest,
  SearchEntriesRequest,
  RelationType,
  EntrySuggestion,
} from './types';

// =============================================================================
// INITIAL STATE
// =============================================================================

const initialState: EncyclopediaState = {
  entries: new Map(),
  entriesByCategory: new Map(),
  entriesByStatus: new Map(),
  versions: new Map(),
  relations: new Map(),
  categories: [],
  searchResults: [],
  lastSearchQuery: null,
  suggestions: new Map(),
  pendingSuggestionCount: 0,
  selectedEntryId: null,
  isLoading: false,
  isSaving: false,
  isSearching: false,
  error: null,
  hasMore: true,
  cursor: null,
};

// =============================================================================
// HELPERS
// =============================================================================

function mapApiEntry(apiEntry: ApiEntry): EncyclopediaEntry {
  return {
    entry_id: apiEntry.entry_id,
    workspace_id: apiEntry.workspace_id,
    title: apiEntry.title,
    slug: apiEntry.slug,
    summary: apiEntry.summary || '',
    content: ensureHtml(apiEntry.content),
    category: apiEntry.category as EntryCategory,
    status: mapApiStatus(apiEntry.status),
    tags: apiEntry.tags || [],
    author_id: apiEntry.author_id || '',
    version: apiEntry.version,
    views: apiEntry.view_count,
    helpful_count: apiEntry.usage_count,
    created_at: apiEntry.created_at,
    updated_at: apiEntry.updated_at,
    published_at: apiEntry.published_at || undefined,
  };
}

function mapApiStatus(status: ApiStatus): EntryStatus {
  switch (status) {
    case 'pending_review': return 'in_review';
    case 'approved': return 'published';
    case 'retracted': return 'archived';
    default: return status as EntryStatus;
  }
}

function mapStoreStatus(status: EntryStatus): ApiStatus {
  switch (status) {
    case 'in_review': return 'pending_review';
    default: return status as ApiStatus;
  }
}

function mapStoreCategory(category: EntryCategory): ApiCategory {
  if (category === 'best-practice') return 'best_practice';
  return category as ApiCategory;
}

function mapRelationType(type: RelationType): ApiRelationType {
  switch (type) {
    case 'related_to': return 'related';
    case 'parent_of': return 'parent';
    case 'child_of': return 'child';
    case 'see_also': return 'references';
    case 'depends_on': return 'prerequisite';
    default: return type as ApiRelationType;
  }
}

function mapApiVersion(v: ApiVersion, entryId: string): EntryVersion {
  return {
    version_id: v.version_id,
    entry_id: entryId,
    version_number: v.version_number,
    title: v.title || '',
    content: v.content,
    change_summary: v.change_summary || undefined,
    author_id: v.author_id || '',
    created_at: v.created_at,
  };
}

function groupByCategory(entries: EncyclopediaEntry[]): Map<EntryCategory, EncyclopediaEntry[]> {
  const grouped = new Map<EntryCategory, EncyclopediaEntry[]>();
  entries.forEach((entry) => {
    const existing = grouped.get(entry.category) || [];
    existing.push(entry);
    grouped.set(entry.category, existing);
  });
  return grouped;
}

function groupByStatus(entries: EncyclopediaEntry[]): Map<EntryStatus, EncyclopediaEntry[]> {
  const grouped = new Map<EntryStatus, EncyclopediaEntry[]>();
  entries.forEach((entry) => {
    const existing = grouped.get(entry.status) || [];
    existing.push(entry);
    grouped.set(entry.status, existing);
  });
  return grouped;
}

// =============================================================================
// STORE
// =============================================================================

export const useEncyclopediaStore = create<EncyclopediaStore>()(
  devtools(
    (set, get) => ({
      ...initialState,

      // =====================================================================
      // FETCH ACTIONS
      // =====================================================================

      fetchEntries: async (category?: EntryCategory, status?: EntryStatus) => {
        set({ isLoading: true, error: null });

        try {
          const response = await encyclopediaApi.listEntries({
            category: category ? mapStoreCategory(category) : undefined,
            status: status ? mapStoreStatus(status) : undefined,
            page: 1,
            page_size: 50,
          });

          const entries = new Map<string, EncyclopediaEntry>();
          const entriesList: EncyclopediaEntry[] = [];

          response.items.forEach((apiEntry) => {
            const entry = mapApiEntry(apiEntry);
            entries.set(entry.entry_id, entry);
            entriesList.push(entry);
          });

          set({
            entries,
            entriesByCategory: groupByCategory(entriesList),
            entriesByStatus: groupByStatus(entriesList),
            isLoading: false,
            hasMore: response.has_more || false,
          });
        } catch (error) {
          if (!isSilentError(error)) console.warn('Failed to fetch encyclopedia entries:', (error as Error).message);
          set({ isLoading: false, error: (error as Error).message });
        }
      },

      fetchEntry: async (entryId: string, forceRefresh = false) => {
        const { entries } = get();

        // Return cached if available (unless force refresh)
        if (!forceRefresh) {
          const cached = entries.get(entryId);
          if (cached) return cached;
        }

        set({ isLoading: true });

        try {
          const apiEntry = await encyclopediaApi.getEntry(entryId);
          const entry = mapApiEntry(apiEntry);

          const newEntries = new Map(entries);
          newEntries.set(entryId, entry);

          set({ entries: newEntries, isLoading: false });
          return entry;
        } catch (error) {
          set({ isLoading: false, error: (error as Error).message });
          if (!isSilentError(error)) throw error;
        }
      },

      fetchVersions: async (entryId: string) => {
        try {
          const apiVersions = await encyclopediaApi.listVersions(entryId);
          
          const versions: EntryVersion[] = apiVersions.map((v) => mapApiVersion(v, entryId));

          const versionsMap = new Map(get().versions);
          versionsMap.set(entryId, versions);
          set({ versions: versionsMap });

          return versions;
        } catch (error) {
          set({ error: (error as Error).message });
          if (!isSilentError(error)) throw error;
        }
      },

      fetchRelatedEntries: async (entryId: string) => {
        try {
          const response = await encyclopediaApi.getRelated(entryId);
          return response.entries.map(mapApiEntry);
        } catch (error) {
          set({ error: (error as Error).message });
          if (!isSilentError(error)) throw error;
        }
      },

      fetchCategories: async () => {
        try {
          const apiCategories = await encyclopediaApi.listCategories();
          
          const categories: CategoryInfo[] = apiCategories.map((c) => ({
            category: c.category as EntryCategory,
            count: c.entry_count,
            last_updated: undefined,
          }));

          set({ categories });
        } catch (error) {
          set({ error: (error as Error).message });
        }
      },

      // =====================================================================
      // CRUD ACTIONS
      // =====================================================================

      createEntry: async (request: CreateEntryRequest) => {
        set({ isSaving: true, error: null });

        try {
          const apiEntry = await encyclopediaApi.createEntry({
            title: request.title,
            summary: request.summary,
            content: request.content,
            category: mapStoreCategory(request.category),
            tags: request.tags,
          });

          const entry = mapApiEntry(apiEntry);

          const entries = new Map(get().entries);
          entries.set(entry.entry_id, entry);

          const allEntries = Array.from(entries.values());
          set({
            entries,
            entriesByCategory: groupByCategory(allEntries),
            entriesByStatus: groupByStatus(allEntries),
            isSaving: false,
          });

          return entry;
        } catch (error) {
          set({ isSaving: false, error: (error as Error).message });
          if (!isSilentError(error)) throw error;
        }
      },

      updateEntry: async (entryId: string, request: UpdateEntryRequest) => {
        set({ isSaving: true, error: null });

        try {
          const apiEntry = await encyclopediaApi.updateEntry(entryId, {
            title: request.title,
            summary: request.summary,
            content: request.content,
            category: request.category ? mapStoreCategory(request.category) : undefined,
            tags: request.tags,
          });

          const entry = mapApiEntry(apiEntry);

          const entries = new Map(get().entries);
          entries.set(entryId, entry);

          const allEntries = Array.from(entries.values());
          set({
            entries,
            entriesByCategory: groupByCategory(allEntries),
            entriesByStatus: groupByStatus(allEntries),
            isSaving: false,
          });
        } catch (error) {
          set({ isSaving: false, error: (error as Error).message });
          if (!isSilentError(error)) throw error;
        }
      },

      deleteEntry: async (entryId: string) => {
        set({ isLoading: true, error: null });

        try {
          await encyclopediaApi.deleteEntry(entryId);

          const entries = new Map(get().entries);
          entries.delete(entryId);

          const allEntries = Array.from(entries.values());
          set({
            entries,
            entriesByCategory: groupByCategory(allEntries),
            entriesByStatus: groupByStatus(allEntries),
            isLoading: false,
            selectedEntryId: get().selectedEntryId === entryId ? null : get().selectedEntryId,
          });
        } catch (error) {
          set({ isLoading: false, error: (error as Error).message });
          if (!isSilentError(error)) throw error;
        }
      },

      // =====================================================================
      // VERSION ACTIONS
      // =====================================================================

      restoreVersion: async (entryId: string, versionId: string) => {
        set({ isSaving: true, error: null });

        try {
          // Extract version number from versionId (format: entryId-vN)
          const versionMatch = versionId.match(/-v(\d+)$/);
          const versionNumber = versionMatch ? parseInt(versionMatch[1], 10) : 1;

          await encyclopediaApi.restoreVersion(entryId, versionNumber);

          // Refresh entry
          const updatedEntry = await get().fetchEntry(entryId);
          set({ isSaving: false });
          return updatedEntry;
        } catch (error) {
          set({ isSaving: false, error: (error as Error).message });
          if (!isSilentError(error)) throw error;
        }
      },

      // =====================================================================
      // RELATION ACTIONS
      // =====================================================================

      addRelation: async (sourceId: string, targetId: string, type: RelationType) => {
        try {
          await encyclopediaApi.addRelation(sourceId, targetId, mapRelationType(type));
          // Refresh related entries
          await get().fetchRelatedEntries(sourceId);
        } catch (error) {
          set({ error: (error as Error).message });
          if (!isSilentError(error)) throw error;
        }
      },

      removeRelation: async (relationId: string) => {
        try {
          // relationId format: sourceId:relationId
          const [entryId, relId] = relationId.split(':');
          await encyclopediaApi.removeRelation(entryId, relId);
        } catch (error) {
          set({ error: (error as Error).message });
          if (!isSilentError(error)) throw error;
        }
      },

      // =====================================================================
      // WORKFLOW ACTIONS
      // =====================================================================

      publishEntry: async (entryId: string) => {
        set({ isSaving: true });
        try {
          await encyclopediaApi.publish(entryId);
          await get().fetchEntry(entryId);
          set({ isSaving: false });
        } catch (error) {
          set({ isSaving: false, error: (error as Error).message });
          if (!isSilentError(error)) throw error;
        }
      },

      archiveEntry: async (entryId: string) => {
        set({ isSaving: true });
        try {
          await encyclopediaApi.archive(entryId);
          await get().fetchEntry(entryId);
          set({ isSaving: false });
        } catch (error) {
          set({ isSaving: false, error: (error as Error).message });
          if (!isSilentError(error)) throw error;
        }
      },

      submitForReview: async (entryId: string) => {
        set({ isSaving: true });
        try {
          await encyclopediaApi.submitForReview(entryId);
          await get().fetchEntry(entryId);
          set({ isSaving: false });
        } catch (error) {
          set({ isSaving: false, error: (error as Error).message });
          if (!isSilentError(error)) throw error;
        }
      },

      approveEntry: async (entryId: string) => {
        set({ isSaving: true });
        try {
          await encyclopediaApi.approve(entryId);
          await get().fetchEntry(entryId);
          set({ isSaving: false });
        } catch (error) {
          set({ isSaving: false, error: (error as Error).message });
          if (!isSilentError(error)) throw error;
        }
      },

      rejectEntry: async (entryId: string, reason?: string) => {
        set({ isSaving: true });
        try {
          await encyclopediaApi.reject(entryId, reason || 'Rejected');
          await get().fetchEntry(entryId);
          set({ isSaving: false });
        } catch (error) {
          set({ isSaving: false, error: (error as Error).message });
          if (!isSilentError(error)) throw error;
        }
      },

      // =====================================================================
      // SUGGESTION ACTIONS
      // =====================================================================

      fetchSuggestions: async (entryId: string) => {
        try {
          const response = await encyclopediaApi.listSuggestions(entryId, 'pending');
          const suggestions = new Map(get().suggestions);
          suggestions.set(entryId, response.suggestions as unknown as EntrySuggestion[]);
          set({ suggestions });
          return response.suggestions as unknown as EntrySuggestion[];
        } catch (error) {
          if (!isSilentError(error)) console.warn('Failed to fetch suggestions:', (error as Error).message);
          return [];
        }
      },

      resolveSuggestion: async (entryId: string, suggestionId: string, action: 'accept' | 'reject') => {
        // Optimistic removal — remove suggestion from local state immediately
        const suggestions = new Map(get().suggestions);
        const entrySuggestions = suggestions.get(entryId) || [];
        const removed = entrySuggestions.find((s) => s.suggestion_id === suggestionId);
        suggestions.set(
          entryId,
          entrySuggestions.filter((s) => s.suggestion_id !== suggestionId)
        );
        const pending = get().pendingSuggestionCount;
        set({ 
          suggestions, 
          pendingSuggestionCount: Math.max(0, pending - 1),
        });

        try {
          await encyclopediaApi.resolveSuggestion(entryId, suggestionId, action);
        } catch (error) {
          // If API fails (e.g. 404), suggestion is already gone from backend — keep it removed locally
          if (!isSilentError(error)) {
            console.warn('Failed to resolve suggestion (removed locally):', (error as Error).message);
          }
        }

        // If accepted, force refresh the entry from API to get updated content
        if (action === 'accept') {
          try {
            await get().fetchEntry(entryId, true);
          } catch {
            // Silently fail — entry will be refreshed on next navigation
          }
        }
      },

      fetchPendingSuggestionCount: async () => {
        try {
          const response = await encyclopediaApi.getPendingSuggestions();
          set({ pendingSuggestionCount: response.total });
        } catch (error) {
          if (!isSilentError(error)) console.warn('Failed to fetch pending count:', (error as Error).message);
        }
      },

      // =====================================================================
      // SEARCH ACTIONS
      // =====================================================================

      searchEntries: async (request: SearchEntriesRequest) => {
        set({ isSearching: true, lastSearchQuery: request.query });

        try {
          const response = await encyclopediaApi.search({
            query: request.query,
            page_size: request.limit || 20,
          });

          const results: EntrySearchResult[] = response.entries.map((apiEntry) => ({
            entry: mapApiEntry(apiEntry),
            score: response.semantic_scores[apiEntry.entry_id] || 0,
            highlights: [],
          }));

          set({ searchResults: results, isSearching: false });
          return results;
        } catch (error) {
          set({ isSearching: false, error: (error as Error).message });
          if (!isSilentError(error)) throw error;
        }
      },

      semanticSearch: async (query: string, limit = 10) => {
        set({ isSearching: true, lastSearchQuery: query });

        try {
          // Use the search API with semantic search type for text queries
          const response = await encyclopediaApi.search({
            query,
            search_type: 'semantic',
            page_size: limit,
          });

          const results: EntrySearchResult[] = response.entries.map((apiEntry) => ({
            entry: mapApiEntry(apiEntry),
            score: response.semantic_scores[apiEntry.entry_id] || 0,
            highlights: [],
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

      selectEntry: (entryId: string | null) => {
        set({ selectedEntryId: entryId });
      },

      // =====================================================================
      // STATE ACTIONS
      // =====================================================================

      setError: (error: string | null) => {
        set({ error });
      },

      reset: () => {
        set(initialState);
      },
    }),
    { name: 'encyclopedia-store' }
  )
);

// =============================================================================
// SELECTORS
// =============================================================================

export const selectEntry = (entryId: string) => (state: EncyclopediaStore) =>
  state.entries.get(entryId);

export const selectEntriesList = (state: EncyclopediaStore) =>
  Array.from(state.entries.values());

export const selectEntriesByCategory = (category: EntryCategory) => (state: EncyclopediaStore) =>
  state.entriesByCategory.get(category) || [];

export const selectEntriesByStatus = (status: EntryStatus) => (state: EncyclopediaStore) =>
  state.entriesByStatus.get(status) || [];

export const selectPublishedEntries = (state: EncyclopediaStore) =>
  state.entriesByStatus.get('published') || [];

export const selectDraftEntries = (state: EncyclopediaStore) =>
  state.entriesByStatus.get('draft') || [];

export const selectSelectedEntry = (state: EncyclopediaStore) =>
  state.selectedEntryId ? state.entries.get(state.selectedEntryId) : null;

export const selectEntryVersions = (entryId: string) => (state: EncyclopediaStore) =>
  state.versions.get(entryId) || [];

export const selectSearchResults = (state: EncyclopediaStore) =>
  state.searchResults;

export const selectIsLoading = (state: EncyclopediaStore) =>
  state.isLoading;

export const selectIsSaving = (state: EncyclopediaStore) =>
  state.isSaving;

// =============================================================================
// EVENT LISTENERS
// =============================================================================

eventBus.on('workspace:changed', () => {
  useEncyclopediaStore.getState().reset();
});

eventBus.on('auth:logout', () => {
  useEncyclopediaStore.getState().reset();
});
