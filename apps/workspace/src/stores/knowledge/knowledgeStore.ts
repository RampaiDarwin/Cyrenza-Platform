/**
 * Cyrenza Knowledge Store
 *
 * Manages Encyclopedia articles and knowledge base content.
 */

import { create } from 'zustand';
import { devtools } from 'zustand/middleware';
import { knowledgeApi } from '@/lib/api';
import { eventBus } from '@/lib/eventBus';
import { isSilentError } from '@/lib/api/errors';
import type {
  KnowledgeStore,
  KnowledgeState,
  EncyclopediaArticle,
  KnowledgeCategory,
  CreateArticleRequest,
  UpdateArticleRequest,
  SearchArticlesRequest,
} from './types';

// =============================================================================
// INITIAL STATE
// =============================================================================

const initialState: KnowledgeState = {
  articles: new Map(),
  articlesByCategory: new Map(),
  categories: new Map(),
  rootCategories: [],
  searchResults: [],
  lastSearchQuery: null,
  currentArticleId: null,
  currentCategoryId: null,
  isLoading: false,
  isSaving: false,
  error: null,
  hasMoreArticles: true,
  articlesCursor: null,
};

// =============================================================================
// HELPERS
// =============================================================================

// Map API KnowledgePattern/KnowledgeArticle to store EncyclopediaArticle
// Handles both new pattern-based API and old article-based API
function mapApiArticle(apiArticle: {
  id: string;
  // Pattern fields (new API)
  name?: string;
  description?: string;
  type?: string;
  confidence?: number;
  // Article fields (old API / compatibility)
  title?: string;
  content?: string;
  category?: string;
  tags?: string[];
  author_id?: string;
  status?: 'draft' | 'published' | 'archived';
  created_at?: string;
  updated_at?: string;
}): EncyclopediaArticle {
  // Map pattern fields to article fields for compatibility
  const title = apiArticle.title || apiArticle.name || 'Untitled';
  const content = apiArticle.content || apiArticle.description || '';
  const category = apiArticle.category || apiArticle.type || 'uncategorized';
  const status = apiArticle.status || 'published';
  
  return {
    article_id: apiArticle.id,
    workspace_id: undefined,
    title,
    slug: apiArticle.id, // Use ID as slug fallback
    content,
    excerpt: content.substring(0, 200),
    category_id: category,
    status,
    author_id: apiArticle.author_id || 'system',
    author_name: undefined,
    tags: apiArticle.tags || [],
    view_count: 0,
    created_at: apiArticle.created_at || new Date().toISOString(),
    updated_at: apiArticle.updated_at || new Date().toISOString(),
    published_at: status === 'published' ? (apiArticle.updated_at || new Date().toISOString()) : undefined,
    metadata: apiArticle.confidence !== undefined ? { confidence: apiArticle.confidence } : undefined,
  };
}

// Map category string to KnowledgeCategory
function mapCategory(categoryName: string, index: number): KnowledgeCategory {
  return {
    category_id: categoryName,
    workspace_id: undefined,
    name: categoryName,
    slug: categoryName.toLowerCase().replace(/\s+/g, '-'),
    description: undefined,
    parent_category_id: undefined,
    article_count: 0,
    color: undefined,
    icon: undefined,
    order: index,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  };
}

function groupArticlesByCategory(
  articles: EncyclopediaArticle[]
): Map<string, EncyclopediaArticle[]> {
  const grouped = new Map<string, EncyclopediaArticle[]>();

  articles.forEach((article) => {
    const categoryId = article.category_id || 'uncategorized';
    const existing = grouped.get(categoryId) || [];
    existing.push(article);
    grouped.set(categoryId, existing);
  });

  return grouped;
}

// =============================================================================
// STORE
// =============================================================================

export const useKnowledgeStore = create<KnowledgeStore>()(
  devtools(
    (set, get) => ({
      ...initialState,

      // =====================================================================
      // ARTICLE ACTIONS
      // =====================================================================

      fetchArticles: async (categoryId?: string, limit = 20) => {
        set({ isLoading: true, error: null, currentCategoryId: categoryId || null });

        try {
          const response = await knowledgeApi.list(categoryId, undefined, 1, limit);

          const articles = new Map<string, EncyclopediaArticle>();
          const articlesList: EncyclopediaArticle[] = [];

          response.items.forEach((apiArticle) => {
            const article = mapApiArticle(apiArticle);
            articles.set(article.article_id, article);
            articlesList.push(article);
          });

          set({
            articles,
            articlesByCategory: groupArticlesByCategory(articlesList),
            isLoading: false,
            hasMoreArticles: response.has_more || false,
            articlesCursor: null,
          });
        } catch (error) {
          if (!isSilentError(error)) console.warn('Failed to fetch articles - server may be unavailable:', (error as Error).message);
          set({ isLoading: false, error: (error as Error).message });
          // Don't throw - gracefully handle missing server
        }
      },

      fetchMoreArticles: async () => {
        const { hasMoreArticles, isLoading, currentCategoryId, articles } = get();
        if (!hasMoreArticles || isLoading) return;

        set({ isLoading: true });

        try {
          const currentPage = Math.ceil(articles.size / 20) + 1;
          const response = await knowledgeApi.list(
            currentCategoryId || undefined,
            undefined,
            currentPage,
            20
          );

          const newArticles = new Map(articles);
          const allArticles: EncyclopediaArticle[] = [];

          response.items.forEach((apiArticle) => {
            const article = mapApiArticle(apiArticle);
            newArticles.set(article.article_id, article);
          });

          newArticles.forEach((article) => allArticles.push(article));

          set({
            articles: newArticles,
            articlesByCategory: groupArticlesByCategory(allArticles),
            isLoading: false,
            hasMoreArticles: response.has_more || false,
            articlesCursor: null,
          });
        } catch (error) {
          set({ isLoading: false, error: (error as Error).message });
        }
      },

      fetchArticle: async (articleId: string) => {
        const { articles } = get();

        // Return cached if available
        const cached = articles.get(articleId);
        if (cached) return cached;

        set({ isLoading: true });

        try {
          const apiArticle = await knowledgeApi.get(articleId);
          const article = mapApiArticle(apiArticle);

          const newArticles = new Map(articles);
          newArticles.set(articleId, article);

          set({ articles: newArticles, isLoading: false });
          return article;
        } catch (error) {
          set({ isLoading: false, error: (error as Error).message });
          if (!isSilentError(error)) throw error;
        }
      },

      fetchArticleBySlug: async (slug: string) => {
        const { articles } = get();

        // Check cache by slug
        for (const article of articles.values()) {
          if (article.slug === slug) return article;
        }

        // Try to fetch by ID (slug is ID in our mapping)
        set({ isLoading: true });

        try {
          const apiArticle = await knowledgeApi.get(slug);
          const article = mapApiArticle(apiArticle);

          const newArticles = new Map(articles);
          newArticles.set(article.article_id, article);

          set({ articles: newArticles, isLoading: false });
          return article;
        } catch (error) {
          set({ isLoading: false, error: (error as Error).message });
          if (!isSilentError(error)) throw error;
        }
      },

      createArticle: async (request: CreateArticleRequest) => {
        set({ isSaving: true, error: null });

        try {
          const apiArticle = await knowledgeApi.create({
            title: request.title,
            content: request.content,
            category: request.category_id || '',
            tags: request.tags,
          });
          const article = mapApiArticle(apiArticle);

          const { articles } = get();
          const newArticles = new Map(articles);
          newArticles.set(article.article_id, article);

          const allArticles = Array.from(newArticles.values());

          set({
            articles: newArticles,
            articlesByCategory: groupArticlesByCategory(allArticles),
            currentArticleId: article.article_id,
            isSaving: false,
          });

          eventBus.emit('knowledge:article_created', { articleId: article.article_id });
          return article;
        } catch (error) {
          set({ isSaving: false, error: (error as Error).message });
          if (!isSilentError(error)) throw error;
        }
      },

      updateArticle: async (articleId: string, request: UpdateArticleRequest) => {
        const { articles } = get();
        const article = articles.get(articleId);
        if (!article) return;

        // Optimistic update
        const updatedArticle: EncyclopediaArticle = {
          ...article,
          ...request,
          tags: request.tags || article.tags,
          updated_at: new Date().toISOString(),
        };

        const newArticles = new Map(articles);
        newArticles.set(articleId, updatedArticle);

        set({
          articles: newArticles,
          articlesByCategory: groupArticlesByCategory(Array.from(newArticles.values())),
          isSaving: true,
        });

        try {
          await knowledgeApi.update(articleId, {
            title: request.title,
            content: request.content,
            category: request.category_id,
            tags: request.tags,
          });
          set({ isSaving: false });
        } catch (error) {
          // Rollback
          set({
            articles,
            articlesByCategory: groupArticlesByCategory(Array.from(articles.values())),
            isSaving: false,
          });
          if (!isSilentError(error)) throw error;
        }
      },

      deleteArticle: async (articleId: string) => {
        const { articles, currentArticleId } = get();

        // Optimistic delete
        const newArticles = new Map(articles);
        newArticles.delete(articleId);

        set({
          articles: newArticles,
          articlesByCategory: groupArticlesByCategory(Array.from(newArticles.values())),
          currentArticleId: currentArticleId === articleId ? null : currentArticleId,
        });

        try {
          await knowledgeApi.delete(articleId);
          eventBus.emit('knowledge:article_deleted', { articleId });
        } catch (error) {
          // Rollback
          set({
            articles,
            articlesByCategory: groupArticlesByCategory(Array.from(articles.values())),
            currentArticleId,
          });
          if (!isSilentError(error)) throw error;
        }
      },

      publishArticle: async (articleId: string) => {
        await get().updateArticle(articleId, { status: 'published' });
      },

      archiveArticle: async (articleId: string) => {
        await get().updateArticle(articleId, { status: 'archived' });
      },

      // =====================================================================
      // CATEGORY ACTIONS
      // =====================================================================

      fetchCategories: async () => {
        set({ isLoading: true, error: null });

        try {
          const response = await knowledgeApi.listCategories();

          const categories = new Map<string, KnowledgeCategory>();
          const rootCategories: KnowledgeCategory[] = [];

          response.categories.forEach((categoryName, index) => {
            const category = mapCategory(categoryName, index);
            categories.set(category.category_id, category);
            rootCategories.push(category);
          });

          // Sort by order
          rootCategories.sort((a, b) => a.order - b.order);

          set({ categories, rootCategories, isLoading: false });
        } catch (error) {
          set({ isLoading: false, error: (error as Error).message });
          if (!isSilentError(error)) throw error;
        }
      },

      createCategory: async (name: string, _parentId?: string) => {
        // Note: Current API doesn't support creating categories
        // Categories are created when articles are created with new category names
        const { categories, rootCategories } = get();
        
        const category = mapCategory(name, categories.size);
        const newCategories = new Map(categories);
        newCategories.set(category.category_id, category);

        set({
          categories: newCategories,
          rootCategories: [...rootCategories, category].sort((a, b) => a.order - b.order),
        });

        return category;
      },

      updateCategory: async (categoryId: string, updates: Partial<KnowledgeCategory>) => {
        const { categories, rootCategories } = get();
        const category = categories.get(categoryId);
        if (!category) return;

        // Local update only - API doesn't support category updates
        const updatedCategory = { ...category, ...updates };
        const newCategories = new Map(categories);
        newCategories.set(categoryId, updatedCategory);

        const newRootCategories = rootCategories.map((c) =>
          c.category_id === categoryId ? updatedCategory : c
        );

        set({ categories: newCategories, rootCategories: newRootCategories });
      },

      deleteCategory: async (categoryId: string) => {
        const { categories, rootCategories, currentCategoryId } = get();

        // Local delete only - API doesn't support category deletion
        const newCategories = new Map(categories);
        newCategories.delete(categoryId);

        const newRootCategories = rootCategories.filter((c) => c.category_id !== categoryId);

        set({
          categories: newCategories,
          rootCategories: newRootCategories,
          currentCategoryId: currentCategoryId === categoryId ? null : currentCategoryId,
        });
      },

      // =====================================================================
      // SEARCH ACTIONS
      // =====================================================================

      searchArticles: async (request: SearchArticlesRequest) => {
        set({ isLoading: true, error: null, lastSearchQuery: request.query });

        try {
          const response = await knowledgeApi.search(request.query, request.category_id);

          const results: EncyclopediaArticle[] = response.map(mapApiArticle);

          set({ searchResults: results, isLoading: false });
          return results;
        } catch (error) {
          set({ isLoading: false, error: (error as Error).message });
          if (!isSilentError(error)) throw error;
        }
      },

      clearSearchResults: () => {
        set({ searchResults: [], lastSearchQuery: null });
      },

      // =====================================================================
      // NAVIGATION ACTIONS
      // =====================================================================

      selectArticle: (articleId: string | null) => {
        set({ currentArticleId: articleId });

        if (articleId) {
          const { articles } = get();
          if (!articles.has(articleId)) {
            get().fetchArticle(articleId);
          }
        }
      },

      selectCategory: (categoryId: string | null) => {
        set({ currentCategoryId: categoryId });
        get().fetchArticles(categoryId || undefined);
      },

      // =====================================================================
      // STATE ACTIONS
      // =====================================================================

      setError: (error) => set({ error }),

      reset: () => set(initialState),
    }),
    { name: 'KnowledgeStore' }
  )
);

// =============================================================================
// SELECTORS
// =============================================================================

export const selectArticlesList = (state: KnowledgeStore) =>
  Array.from(state.articles.values());

export const selectPublishedArticles = (state: KnowledgeStore) =>
  Array.from(state.articles.values()).filter((a) => a.status === 'published');

export const selectCurrentArticle = (state: KnowledgeStore) => {
  if (!state.currentArticleId) return null;
  return state.articles.get(state.currentArticleId) || null;
};

export const selectCurrentCategory = (state: KnowledgeStore) => {
  if (!state.currentCategoryId) return null;
  return state.categories.get(state.currentCategoryId) || null;
};

export const selectArticlesInCategory = (categoryId: string) => (state: KnowledgeStore) =>
  state.articlesByCategory.get(categoryId) || [];

export const selectCategoryTree = (state: KnowledgeStore) => {
  const buildTree = (parentId: string | null): KnowledgeCategory[] => {
    return Array.from(state.categories.values())
      .filter((c) => c.parent_category_id === parentId)
      .sort((a, b) => a.order - b.order);
  };

  return buildTree(null);
};

export const selectRecentArticles = (limit = 10) => (state: KnowledgeStore) =>
  Array.from(state.articles.values())
    .sort((a, b) => new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime())
    .slice(0, limit);

// =============================================================================
// EVENT LISTENERS
// =============================================================================

eventBus.on('workspace:changed', () => {
  useKnowledgeStore.getState().reset();
});

eventBus.on('auth:logout', () => {
  useKnowledgeStore.getState().reset();
});
