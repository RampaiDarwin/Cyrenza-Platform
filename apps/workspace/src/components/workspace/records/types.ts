/**
 * Records Module Types
 * 
 * Shared types and adapter functions for Records components.
 */

import type {
  Source as BaseSource,
  EncyclopediaArticle as BaseArticle,
  Artifact as BaseArtifact,
  EncyclopediaEntry,
} from '@/stores';

// =============================================================================
// COMPATIBILITY TYPES
// Adapter interfaces that map new store types to legacy component expectations
// =============================================================================

export interface Source extends BaseSource {
  id: string;
  title: string;
  organization: string;
  displayUrl: string;
  typeColor: string;
  dateAdded: string;
  logo?: string;
  usage: {
    aiEmployee: string;
    task: string;
    extractedData: string;
    citations: number;
  };
}

export interface Artifact extends BaseArtifact {
  id: string;
  title: string;
  createdBy: string;
  createdAt: string;
  conversationId?: string;
  sources: string[];
  tags: string[];
  linkedContext: {
    taskId?: string;
    projectId?: string;
    prompt?: string;
  };
}

export interface EncyclopediaArticle extends BaseArticle {
  id: string;
  category: string;
  lastUpdated: string;
  summary: string;
  updatedBy: string;
}

export type RecordsSection = 'artifacts' | 'encyclopedia' | 'sources' | 'firm_knowledge';

// =============================================================================
// ADAPTER FUNCTIONS
// Convert store types to component-compatible types
// =============================================================================

export const adaptSource = (s: BaseSource): Source => {
  // Generate a clean display URL (hostname + path)
  let displayUrl = s.url || '';
  let organization = s.metadata?.author || 'Unknown';
  try {
    if (s.url) {
      const urlObj = new URL(s.url);
      displayUrl = urlObj.hostname + (urlObj.pathname !== '/' ? urlObj.pathname : '');
      // Use hostname as fallback organization if no author
      if (organization === 'Unknown') {
        organization = urlObj.hostname.replace('www.', '');
      }
    }
  } catch { /* keep raw url */ }
  return {
  ...s,
  id: s.source_id,
  title: s.name,
  organization,
  displayUrl,
  typeColor: 'bg-gray-100 text-gray-700',
  dateAdded: new Date(s.created_at).toLocaleDateString(),
  logo: s.url ? getFaviconUrl(s.url) : undefined,
  usage: {
    aiEmployee: 'N/A',
    task: 'N/A',
    extractedData: 'N/A',
    citations: 0,
  },
};};

export const adaptArtifact = (a: BaseArtifact): Artifact => ({
  ...a,
  id: a.artifact_id,
  title: a.name,
  createdBy: a.metadata?.agent_name || 'AI Assistant',
  createdAt: a.created_at,
  conversationId: a.conversation_id,
  sources: a.metadata?.source_ids || [],
  tags: a.metadata?.tags || [],
  linkedContext: {
    taskId: undefined,
    projectId: undefined,
    prompt: undefined,
  },
});

export const adaptArticle = (a: BaseArticle): EncyclopediaArticle => ({
  ...a,
  id: a.article_id,
  category: a.category_id || 'general',
  lastUpdated: a.updated_at,
  summary: a.excerpt || '',
  updatedBy: a.author_name || 'Unknown',
});

/**
 * Adapt EncyclopediaEntry (new store) to component EncyclopediaArticle
 * Used when connecting to useEncyclopediaStore
 */
export const adaptEntry = (e: EncyclopediaEntry): EncyclopediaArticle => ({
  // Map entry fields to article fields for component compatibility
  article_id: e.entry_id,
  workspace_id: e.workspace_id,
  title: e.title,
  slug: e.slug,
  content: e.content,
  excerpt: e.summary,
  category_id: e.category,
  status: e.status === 'in_review' ? 'published' : e.status as 'draft' | 'published' | 'archived',
  author_id: e.author_id,
  author_name: e.metadata?.author_name,
  tags: e.tags,
  view_count: e.views,
  created_at: e.created_at,
  updated_at: e.updated_at,
  published_at: e.published_at,
  metadata: undefined, // EntryMetadata incompatible with ArticleMetadata, omit
  // Component-specific fields
  id: e.entry_id,
  category: e.category || 'general',
  lastUpdated: e.updated_at,
  summary: e.summary || '',
  updatedBy: e.metadata?.last_editor_name || e.metadata?.author_name || 'Unknown',
});

// =============================================================================
// UTILITY FUNCTIONS
// =============================================================================

/**
 * Type indicator colors for visual differentiation
 */
export const getTypeIndicatorColor = (type: string): { bg: string; text: string; dot: string } => {
  const typeColors: Record<string, { bg: string; text: string; dot: string }> = {
    // Artifact types
    'analysis': { bg: 'bg-purple-50 dark:bg-purple-900/30', text: 'text-purple-700 dark:text-purple-300', dot: 'bg-purple-500 dark:bg-purple-400' },
    'report': { bg: 'bg-emerald-50 dark:bg-emerald-900/30', text: 'text-emerald-700 dark:text-emerald-300', dot: 'bg-emerald-500 dark:bg-emerald-400' },
    'summary': { bg: 'bg-sky-50 dark:bg-sky-900/30', text: 'text-sky-700 dark:text-sky-300', dot: 'bg-sky-500 dark:bg-sky-400' },
    'document': { bg: 'bg-amber-50 dark:bg-amber-900/30', text: 'text-amber-700 dark:text-amber-300', dot: 'bg-amber-500 dark:bg-amber-400' },
    'recommendation': { bg: 'bg-rose-50 dark:bg-rose-900/30', text: 'text-rose-700 dark:text-rose-300', dot: 'bg-rose-500 dark:bg-rose-400' },
    'insight': { bg: 'bg-indigo-50 dark:bg-indigo-900/30', text: 'text-indigo-700 dark:text-indigo-300', dot: 'bg-indigo-500 dark:bg-indigo-400' },
    // Encyclopedia categories
    'concept': { bg: 'bg-teal-50 dark:bg-teal-900/30', text: 'text-teal-700 dark:text-teal-300', dot: 'bg-teal-500 dark:bg-teal-400' },
    'process': { bg: 'bg-orange-50 dark:bg-orange-900/30', text: 'text-orange-700 dark:text-orange-300', dot: 'bg-orange-500 dark:bg-orange-400' },
    'reference': { bg: 'bg-cyan-50 dark:bg-cyan-900/30', text: 'text-cyan-700 dark:text-cyan-300', dot: 'bg-cyan-500 dark:bg-cyan-400' },
    'guide': { bg: 'bg-lime-50 dark:bg-lime-900/30', text: 'text-lime-700 dark:text-lime-300', dot: 'bg-lime-500 dark:bg-lime-400' },
  };
  
  const normalizedType = type.toLowerCase();
  const colors = typeColors[normalizedType];
  
  if (colors) {
    return colors;
  }
  
  return { bg: 'bg-muted', text: 'text-muted-foreground', dot: 'bg-muted-foreground' };
};

/**
 * Get favicon URL from a source URL
 */
export const getFaviconUrl = (url: string): string => {
  try {
    const urlObj = new URL(url);
    return `https://www.google.com/s2/favicons?domain=${urlObj.hostname}&sz=64`;
  } catch {
    return '';
  }
};
