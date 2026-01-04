/**
 * Encyclopedia/Knowledge Service
 * 
 * Handles curated knowledge reference
 * Implements the Cyrenza API contract for knowledge endpoints
 */

import { apiClient } from './api-client';

// ============================================================================
// Types - API Contract
// ============================================================================

interface EncyclopediaEntryAPI {
  id: string;
  title: string;
  slug: string;
  category: string;
  content: string;
  summary: string;
  tags: string[];
  quality_score: number;
  published: boolean;
  version: number;
  created_at: string;
  updated_at: string;
  provenance: {
    source_type: 'auto_extracted' | 'manual' | 'imported';
    pattern_id?: string;
  };
}

interface PatternAPI {
  pattern_id: string;
  name: string;
  description: string;
  status: 'pending_review' | 'approved' | 'rejected';
  confidence_score: number;
  occurrences: number;
  created_at: string;
}

interface EntriesResponse {
  entries: EncyclopediaEntryAPI[];
  total: number;
  page: number;
  page_size: number;
}

interface PatternsResponse {
  patterns: PatternAPI[];
  total: number;
}

interface SearchResponse {
  results: EncyclopediaEntryAPI[];
  total: number;
}

// ============================================================================
// Frontend Types (camelCase)
// ============================================================================

export interface EncyclopediaEntry {
  id: string;
  title: string;
  slug: string;
  category: string;
  content: string;
  summary: string;
  tags: string[];
  qualityScore: number;
  published: boolean;
  version: number;
  createdAt: string;
  updatedAt: string;
  provenance: {
    sourceType: 'auto_extracted' | 'manual' | 'imported';
    patternId?: string;
  };
}

export interface Pattern {
  id: string;
  name: string;
  description: string;
  status: 'pending_review' | 'approved' | 'rejected';
  confidenceScore: number;
  occurrences: number;
  createdAt: string;
}

// ============================================================================
// Mappers
// ============================================================================

const mapEntryFromAPI = (entry: EncyclopediaEntryAPI): EncyclopediaEntry => ({
  id: entry.id,
  title: entry.title,
  slug: entry.slug,
  category: entry.category,
  content: entry.content,
  summary: entry.summary,
  tags: entry.tags,
  qualityScore: entry.quality_score,
  published: entry.published,
  version: entry.version,
  createdAt: entry.created_at,
  updatedAt: entry.updated_at,
  provenance: {
    sourceType: entry.provenance.source_type,
    patternId: entry.provenance.pattern_id
  }
});

const mapPatternFromAPI = (pattern: PatternAPI): Pattern => ({
  id: pattern.pattern_id,
  name: pattern.name,
  description: pattern.description,
  status: pattern.status,
  confidenceScore: pattern.confidence_score,
  occurrences: pattern.occurrences,
  createdAt: pattern.created_at
});

// ============================================================================
// Service
// ============================================================================

export const encyclopediaService = {
  /**
   * List encyclopedia entries
   * GET /knowledge/encyclopedia
   */
  async listEntries(filters?: { 
    category?: string; 
    page?: number; 
    pageSize?: number; 
  }): Promise<{
    entries: EncyclopediaEntry[];
    total: number;
    page: number;
    pageSize: number;
  }> {
    const response = await apiClient.get<EntriesResponse>('/knowledge/encyclopedia', {
      params: {
        category: filters?.category || '',
        page: filters?.page || 1,
        page_size: filters?.pageSize || 20
      }
    });
    return {
      entries: response.entries.map(mapEntryFromAPI),
      total: response.total,
      page: response.page,
      pageSize: response.page_size
    };
  },

  /**
   * Get a specific entry
   * GET /knowledge/encyclopedia/{entry_id}
   */
  async getEntry(entryId: string): Promise<EncyclopediaEntry> {
    const response = await apiClient.get<EncyclopediaEntryAPI>(`/knowledge/encyclopedia/${entryId}`);
    return mapEntryFromAPI(response);
  },

  /**
   * Update an entry
   * PUT /knowledge/encyclopedia/{entry_id}
   */
  async updateEntry(entryId: string, updates: {
    title?: string;
    content?: string;
    tags?: string[];
    published?: boolean;
  }): Promise<EncyclopediaEntry> {
    const response = await apiClient.put<EncyclopediaEntryAPI>(
      `/knowledge/encyclopedia/${entryId}`, 
      updates
    );
    return mapEntryFromAPI(response);
  },

  /**
   * Delete an entry
   * DELETE /knowledge/encyclopedia/{entry_id}
   */
  async deleteEntry(entryId: string): Promise<void> {
    return apiClient.delete(`/knowledge/encyclopedia/${entryId}`);
  },

  /**
   * Search encyclopedia
   * POST /knowledge/encyclopedia/search
   */
  async searchEntries(query: string, options?: {
    categories?: string[];
    limit?: number;
  }): Promise<{
    results: EncyclopediaEntry[];
    total: number;
  }> {
    const response = await apiClient.post<SearchResponse>('/knowledge/encyclopedia/search', {
      query,
      categories: options?.categories,
      limit: options?.limit
    });
    return {
      results: response.results.map(mapEntryFromAPI),
      total: response.total
    };
  },

  /**
   * List detected patterns
   * GET /knowledge/patterns
   */
  async listPatterns(filters?: {
    status?: 'pending_review' | 'approved' | 'rejected';
    page?: number;
    pageSize?: number;
  }): Promise<{
    patterns: Pattern[];
    total: number;
  }> {
    const response = await apiClient.get<PatternsResponse>('/knowledge/patterns', {
      params: {
        status: filters?.status || '',
        page: filters?.page || 1,
        page_size: filters?.pageSize || 20
      }
    });
    return {
      patterns: response.patterns.map(mapPatternFromAPI),
      total: response.total
    };
  },

  /**
   * Provide feedback on a pattern
   * POST /knowledge/patterns/{pattern_id}/feedback
   */
  async submitPatternFeedback(patternId: string, feedback: {
    feedbackType: 'helpful' | 'unhelpful' | 'incorrect' | 'outdated';
    comment?: string;
  }): Promise<void> {
    return apiClient.post(`/knowledge/patterns/${patternId}/feedback`, {
      feedback_type: feedback.feedbackType,
      comment: feedback.comment
    });
  }
};
