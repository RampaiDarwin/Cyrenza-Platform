import { callService } from './unified-service';
import type { WikiPage } from '../types/api.types';

/**
 * Wiki Service
 * Handles all wiki page operations including creation, management, search, and linking
 */
export const wikiService = {
  // ==================== ORIGINAL ACTIONS (10) ====================

  /**
   * List all wiki pages in a workspace
   */
  async list(workspace_id: string, filters?: {
    search?: string;
    tags?: string[];
    created_by?: string;
    parent_id?: string | null;
  }): Promise<WikiPage[]> {
    return (await callService('wiki', 'list', { workspace_id, filters })).data;
  },

  /**
   * Get a specific wiki page by ID
   */
  async get(page_id: string): Promise<WikiPage> {
    return (await callService('wiki', 'get', { page_id })).data;
  },

  /**
   * Create a new wiki page
   */
  async create(workspace_id: string, data: {
    title: string;
    content: string;
    parent_id?: string | null;
    tags?: string[];
    is_public?: boolean;
  }): Promise<WikiPage> {
    return (await callService('wiki', 'create', { workspace_id, ...data })).data;
  },

  /**
   * Update an existing wiki page
   */
  async update(page_id: string, updates: {
    title?: string;
    content?: string;
    parent_id?: string | null;
    tags?: string[];
    is_public?: boolean;
  }): Promise<WikiPage> {
    return (await callService('wiki', 'update', { page_id, ...updates })).data;
  },

  /**
   * Delete a wiki page
   */
  async delete(page_id: string): Promise<{ success: boolean }> {
    return (await callService('wiki', 'delete', { page_id })).data;
  },

  /**
   * Search wiki pages
   */
  async search(workspace_id: string, query: string, options?: {
    tags?: string[];
    created_by?: string;
    date_from?: string;
    date_to?: string;
  }): Promise<WikiPage[]> {
    return (await callService('wiki', 'search', { workspace_id, query, ...options })).data;
  },

  /**
   * Generate wiki pages from documents using AI
   */
  async generateFromDocuments(workspace_id: string, document_ids: string[], options?: {
    title_prefix?: string;
    parent_id?: string | null;
    auto_link?: boolean;
  }): Promise<WikiPage[]> {
    return (await callService('wiki', 'generate_from_documents', {
      workspace_id,
      document_ids,
      ...options
    })).data;
  },

  /**
   * Link pages together
   */
  async linkPages(source_page_id: string, target_page_id: string, link_type?: string): Promise<{
    success: boolean;
    link_id: string;
  }> {
    return (await callService('wiki', 'link_pages', {
      source_page_id,
      target_page_id,
      link_type
    })).data;
  },

  /**
   * Get all backlinks for a page (pages that link to this page)
   */
  async getBacklinks(page_id: string): Promise<Array<{
    page_id: string;
    title: string;
    link_type?: string;
  }>> {
    return (await callService('wiki', 'get_backlinks', { page_id })).data;
  },

  /**
   * Get wiki page tree/hierarchy
   */
  async getTree(workspace_id: string, root_page_id?: string | null): Promise<Array<WikiPage & {
    children?: WikiPage[];
    level?: number;
  }>> {
    return (await callService('wiki', 'get_tree', { workspace_id, root_page_id })).data;
  },

  // ==================== NEW: AI EMPLOYEE ACTIONS (7) ====================

  /**
   * Research topic with AI Employee and create wiki page
   * Agent researches topic comprehensively and creates structured wiki content
   */
  async researchTopicWithAgent(
    workspace_id: string,
    agent_id: string,
    topic: string,
    options?: {
      depth?: 'quick' | 'standard' | 'comprehensive';
      focus_areas?: string[];
      include_sources?: boolean;
      parent_id?: string | null;
    }
  ): Promise<{
    wiki_page: WikiPage;
    research_summary: string;
    sources?: string[];
    related_topics: string[];
    execution_id: string;
  }> {
    return (await callService('wiki', 'research_topic_with_agent', {
      workspace_id,
      agent_id,
      topic,
      options,
    })).data;
  },

  /**
   * Expand wiki page with AI Employee
   * Agent adds more detail, sections, and content to existing wiki page
   */
  async expandPageWithAgent(
    page_id: string,
    agent_id: string,
    expansion_request: {
      sections_to_expand?: string[];
      add_sections?: string[];
      target_length?: number;
      focus?: string;
    }
  ): Promise<{
    updated_page: WikiPage;
    additions_made: Array<{ section: string; content_length: number }>;
    suggestions: string[];
    execution_id: string;
  }> {
    return (await callService('wiki', 'expand_page_with_agent', {
      page_id,
      agent_id,
      expansion_request,
    })).data;
  },

  /**
   * Semantic search with AI Employee
   * Agent performs intelligent search understanding context and intent
   */
  async semanticSearchWithAgent(
    workspace_id: string,
    agent_id: string,
    query: string,
    context?: {
      current_page_id?: string;
      user_intent?: string;
      filters?: any;
    }
  ): Promise<{
    results: Array<WikiPage & {
      relevance_score: number;
      matching_sections: string[];
      summary: string;
    }>;
    search_interpretation: string;
    suggested_refinements: string[];
    execution_id: string;
  }> {
    return (await callService('wiki', 'semantic_search_with_agent', {
      workspace_id,
      agent_id,
      query,
      context,
    })).data;
  },

  /**
   * Auto-link pages with AI Employee
   * Agent intelligently creates links between related wiki pages
   */
  async autoLinkPagesWithAgent(
    workspace_id: string,
    agent_id: string,
    page_ids?: string[],
    options?: {
      link_type?: 'bidirectional' | 'hierarchical' | 'reference';
      min_relevance?: number;
    }
  ): Promise<{
    links_created: Array<{
      source_page_id: string;
      target_page_id: string;
      link_type: string;
      relevance_score: number;
      reason: string;
    }>;
    suggestions: Array<{
      source_page_id: string;
      target_page_id: string;
      confidence: number;
    }>;
    execution_id: string;
  }> {
    return (await callService('wiki', 'auto_link_pages_with_agent', {
      workspace_id,
      agent_id,
      page_ids,
      options,
    })).data;
  },

  /**
   * Summarize wiki page with AI Employee
   * Agent creates concise summary of wiki page content
   */
  async summarizePageWithAgent(
    page_id: string,
    agent_id: string,
    summary_type?: 'brief' | 'detailed' | 'executive'
  ): Promise<{
    summary: string;
    key_points: string[];
    word_count: number;
    reading_time: string;
    execution_id: string;
  }> {
    return (await callService('wiki', 'summarize_page_with_agent', {
      page_id,
      agent_id,
      summary_type: summary_type || 'brief',
    })).data;
  },

  /**
   * Organize wiki structure with AI Employee
   * Agent analyzes and suggests optimal wiki page hierarchy
   */
  async organizeStructureWithAgent(
    workspace_id: string,
    agent_id: string,
    optimization_goals?: string[]
  ): Promise<{
    current_structure: any;
    suggested_structure: any;
    reorganization_steps: Array<{
      action: 'move' | 'merge' | 'split' | 'rename';
      page_id: string;
      details: string;
      impact: 'low' | 'medium' | 'high';
    }>;
    rationale: string;
    execution_id: string;
  }> {
    return (await callService('wiki', 'organize_structure_with_agent', {
      workspace_id,
      agent_id,
      optimization_goals,
    })).data;
  },

  /**
   * Get wiki insights from AI Employee
   * Agent analyzes wiki content and provides actionable insights
   */
  async getWikiInsightsWithAgent(
    workspace_id: string,
    agent_id: string,
    analysis_scope?: {
      page_ids?: string[];
      time_period?: { start: string; end: string };
      focus_areas?: string[];
    }
  ): Promise<{
    insights: Array<{
      type: 'content_gap' | 'outdated_info' | 'high_value' | 'improvement_opportunity';
      page_id?: string;
      message: string;
      priority: 'low' | 'medium' | 'high';
      action_items: string[];
    }>;
    content_health_score: number;
    coverage_map: any;
    recommendations: string[];
    execution_id: string;
  }> {
    return (await callService('wiki', 'get_wiki_insights_with_agent', {
      workspace_id,
      agent_id,
      analysis_scope,
    })).data;
  },

};
