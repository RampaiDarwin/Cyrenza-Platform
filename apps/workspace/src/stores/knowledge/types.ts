/**
 * Cyrenza Knowledge Store Types
 */

// =============================================================================
// ENCYCLOPEDIA ARTICLE
// =============================================================================

export type ArticleStatus = 'draft' | 'published' | 'archived';

export interface EncyclopediaArticle {
  article_id: string;
  workspace_id?: string;
  title: string;
  slug: string;
  content: string;
  excerpt?: string;
  category_id?: string;
  status: ArticleStatus;
  author_id: string;
  author_name?: string;
  tags: string[];
  view_count: number;
  created_at: string;
  updated_at: string;
  published_at?: string;
  metadata?: ArticleMetadata;
}

export interface ArticleMetadata {
  word_count?: number;
  reading_time_minutes?: number;
  cover_image_url?: string;
  related_article_ids?: string[];
  source_ids?: string[];
  // Pattern-based knowledge fields
  confidence?: number;
  pattern_type?: string;
  source_count?: number;
}

// =============================================================================
// CATEGORY
// =============================================================================

export interface KnowledgeCategory {
  category_id: string;
  workspace_id?: string;
  name: string;
  slug: string;
  description?: string;
  parent_category_id?: string;
  article_count: number;
  color?: string;
  icon?: string;
  order: number;
  created_at: string;
  updated_at: string;
}

// =============================================================================
// ARTICLE REQUESTS
// =============================================================================

export interface CreateArticleRequest {
  title: string;
  content: string;
  excerpt?: string;
  category_id?: string;
  tags?: string[];
  status?: ArticleStatus;
}

export interface UpdateArticleRequest {
  title?: string;
  content?: string;
  excerpt?: string;
  category_id?: string;
  tags?: string[];
  status?: ArticleStatus;
}

export interface SearchArticlesRequest {
  query: string;
  category_id?: string;
  tags?: string[];
  status?: ArticleStatus;
  limit?: number;
}

// =============================================================================
// KNOWLEDGE STORE
// =============================================================================

export interface KnowledgeState {
  // Articles
  articles: Map<string, EncyclopediaArticle>;
  articlesByCategory: Map<string, EncyclopediaArticle[]>;

  // Categories
  categories: Map<string, KnowledgeCategory>;
  rootCategories: KnowledgeCategory[];

  // Search
  searchResults: EncyclopediaArticle[];
  lastSearchQuery: string | null;

  // Current
  currentArticleId: string | null;
  currentCategoryId: string | null;

  // Loading
  isLoading: boolean;
  isSaving: boolean;
  error: string | null;

  // Pagination
  hasMoreArticles: boolean;
  articlesCursor: string | null;
}

export interface KnowledgeActions {
  // Article actions
  fetchArticles: (categoryId?: string, limit?: number) => Promise<void>;
  fetchMoreArticles: () => Promise<void>;
  fetchArticle: (articleId: string) => Promise<EncyclopediaArticle>;
  fetchArticleBySlug: (slug: string) => Promise<EncyclopediaArticle>;
  createArticle: (request: CreateArticleRequest) => Promise<EncyclopediaArticle>;
  updateArticle: (articleId: string, request: UpdateArticleRequest) => Promise<void>;
  deleteArticle: (articleId: string) => Promise<void>;
  publishArticle: (articleId: string) => Promise<void>;
  archiveArticle: (articleId: string) => Promise<void>;

  // Category actions
  fetchCategories: () => Promise<void>;
  createCategory: (name: string, parentId?: string) => Promise<KnowledgeCategory>;
  updateCategory: (categoryId: string, updates: Partial<KnowledgeCategory>) => Promise<void>;
  deleteCategory: (categoryId: string) => Promise<void>;

  // Search actions
  searchArticles: (request: SearchArticlesRequest) => Promise<EncyclopediaArticle[]>;
  clearSearchResults: () => void;

  // Navigation actions
  selectArticle: (articleId: string | null) => void;
  selectCategory: (categoryId: string | null) => void;

  // State actions
  setError: (error: string | null) => void;
  reset: () => void;
}

export type KnowledgeStore = KnowledgeState & KnowledgeActions;
