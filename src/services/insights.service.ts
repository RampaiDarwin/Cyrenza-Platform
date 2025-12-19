import { callService } from './unified-service';
import type { Insight } from '../types/api.types';

/**
 * Insights Service
 * Handles AI-generated insights, analytics, and recommendations
 */
export const insightsService = {
  // ==================== ORIGINAL ACTIONS (12) ====================

  /**
   * List all insights in a workspace
   */
  async list(workspace_id: string, filters?: {
    type?: string;
    priority?: 'low' | 'medium' | 'high' | 'critical';
    is_read?: boolean;
    created_after?: string;
  }): Promise<Insight[]> {
    return (await callService('insights', 'list', { workspace_id, filters })).data;
  },

  /**
   * Get a specific insight by ID
   */
  async get(insight_id: string): Promise<Insight> {
    return (await callService('insights', 'get', { insight_id })).data;
  },

  /**
   * Create a new insight (typically used by AI agents)
   */
  async create(workspace_id: string, data: {
    title: string;
    content: string;
    type: string;
    priority?: 'low' | 'medium' | 'high' | 'critical';
    source?: string;
    related_entities?: Array<{ type: string; id: string }>;
    metadata?: Record<string, any>;
  }): Promise<Insight> {
    return (await callService('insights', 'create', { workspace_id, ...data })).data;
  },

  /**
   * Update an existing insight
   */
  async update(insight_id: string, updates: {
    title?: string;
    content?: string;
    priority?: 'low' | 'medium' | 'high' | 'critical';
    is_read?: boolean;
    metadata?: Record<string, any>;
  }): Promise<Insight> {
    return (await callService('insights', 'update', { insight_id, ...updates })).data;
  },

  /**
   * Delete an insight
   */
  async delete(insight_id: string): Promise<{ success: boolean }> {
    return (await callService('insights', 'delete', { insight_id })).data;
  },

  /**
   * Filter insights by criteria
   */
  async filter(workspace_id: string, criteria: {
    types?: string[];
    priorities?: string[];
    is_read?: boolean;
    date_from?: string;
    date_to?: string;
    search?: string;
  }): Promise<Insight[]> {
    return (await callService('insights', 'filter', { workspace_id, ...criteria })).data;
  },

  /**
   * Get insights by type
   */
  async getByType(workspace_id: string, type: string): Promise<Insight[]> {
    return (await callService('insights', 'get_by_type', { workspace_id, type })).data;
  },

  /**
   * Get insights by priority
   */
  async getByPriority(workspace_id: string, priority: 'low' | 'medium' | 'high' | 'critical'): Promise<Insight[]> {
    return (await callService('insights', 'get_by_priority', { workspace_id, priority })).data;
  },

  /**
   * Mark insight as read
   */
  async markRead(insight_id: string): Promise<Insight> {
    return (await callService('insights', 'mark_read', { insight_id })).data;
  },

  /**
   * Mark insight as unread
   */
  async markUnread(insight_id: string): Promise<Insight> {
    return (await callService('insights', 'mark_unread', { insight_id })).data;
  },

  /**
   * Export insights to various formats
   */
  async export(workspace_id: string, format: 'json' | 'csv' | 'pdf', filters?: {
    type?: string;
    priority?: string;
    date_from?: string;
    date_to?: string;
  }): Promise<{ url: string; expires_at: string }> {
    return (await callService('insights', 'export', { workspace_id, format, filters })).data;
  },

  /**
   * Analyze workspace data and generate new insights
   */
  async analyze(workspace_id: string, options?: {
    types?: string[];
    time_range?: 'day' | 'week' | 'month' | 'quarter' | 'year';
    include_recommendations?: boolean;
  }): Promise<{
    insights_generated: number;
    insights: Insight[];
  }> {
    return (await callService('insights', 'analyze', { workspace_id, ...options })).data;
  },

  // ==================== NEW: AI EMPLOYEE ACTIONS (7) ====================

  /**
   * Generate insights with AI Employee
   * Agent analyzes data and generates actionable insights
   */
  async generateInsightsWithAgent(
    workspace_id: string,
    agent_id: string,
    analysis_scope: {
      data_sources?: string[];
      focus_areas?: string[];
      time_range?: { start: string; end: string };
      insight_types?: string[];
    }
  ): Promise<{
    insights: Insight[];
    analysis_summary: string;
    confidence_scores: Record<string, number>;
    recommendations: string[];
    execution_id: string;
  }> {
    return (await callService('insights', 'generate_insights_with_agent', {
      workspace_id,
      agent_id,
      analysis_scope,
    })).data;
  },

  /**
   * Predict trends with AI Employee
   * Agent analyzes patterns and forecasts future trends
   */
  async predictTrendsWithAgent(
    workspace_id: string,
    agent_id: string,
    prediction_scope: {
      metrics?: string[];
      forecast_period?: string;
      historical_data_range?: string;
      confidence_threshold?: number;
    }
  ): Promise<{
    predictions: Array<{
      metric: string;
      current_value: number;
      predicted_value: number;
      change_percentage: number;
      confidence: number;
      factors: string[];
      timeline: string;
    }>;
    trend_analysis: string;
    risk_factors: string[];
    opportunities: string[];
    execution_id: string;
  }> {
    return (await callService('insights', 'predict_trends_with_agent', {
      workspace_id,
      agent_id,
      prediction_scope,
    })).data;
  },

  /**
   * Compare metrics with AI Employee
   * Agent performs comparative analysis across time periods or entities
   */
  async compareMetricsWithAgent(
    workspace_id: string,
    agent_id: string,
    comparison_config: {
      metrics: string[];
      comparison_type: 'time_period' | 'entities' | 'benchmarks';
      periods?: Array<{ start: string; end: string; label: string }>;
      entity_ids?: string[];
      include_visualizations?: boolean;
    }
  ): Promise<{
    comparison_results: Array<{
      metric: string;
      values: Array<{ label: string; value: number; change?: number }>;
      interpretation: string;
      significant_changes: Array<{ label: string; impact: string }>;
    }>;
    summary: string;
    key_findings: string[];
    execution_id: string;
  }> {
    return (await callService('insights', 'compare_metrics_with_agent', {
      workspace_id,
      agent_id,
      comparison_config,
    })).data;
  },

  /**
   * Identify anomalies with AI Employee
   * Agent detects unusual patterns and outliers in data
   */
  async identifyAnomaliesWithAgent(
    workspace_id: string,
    agent_id: string,
    detection_config: {
      data_sources: string[];
      sensitivity?: 'low' | 'medium' | 'high';
      time_range?: { start: string; end: string };
      anomaly_types?: string[];
    }
  ): Promise<{
    anomalies: Array<{
      type: 'spike' | 'drop' | 'pattern_break' | 'outlier';
      severity: 'low' | 'medium' | 'high' | 'critical';
      detected_at: string;
      metric: string;
      expected_value: number;
      actual_value: number;
      deviation_percentage: number;
      description: string;
      suggested_actions: string[];
    }>;
    overall_health: string;
    requires_immediate_attention: boolean;
    execution_id: string;
  }> {
    return (await callService('insights', 'identify_anomalies_with_agent', {
      workspace_id,
      agent_id,
      detection_config,
    })).data;
  },

  /**
   * Generate recommendations with AI Employee
   * Agent provides personalized, actionable recommendations
   */
  async generateRecommendationsWithAgent(
    workspace_id: string,
    agent_id: string,
    context: {
      goal?: string;
      current_challenges?: string[];
      available_resources?: string[];
      constraints?: string[];
      priority_areas?: string[];
    }
  ): Promise<{
    recommendations: Array<{
      title: string;
      description: string;
      category: string;
      priority: 'low' | 'medium' | 'high' | 'critical';
      impact: {
        effort: 'low' | 'medium' | 'high';
        value: 'low' | 'medium' | 'high';
        timeframe: string;
      };
      steps: string[];
      success_metrics: string[];
      confidence: number;
    }>;
    prioritization_rationale: string;
    quick_wins: string[];
    execution_id: string;
  }> {
    return (await callService('insights', 'generate_recommendations_with_agent', {
      workspace_id,
      agent_id,
      context,
    })).data;
  },

  /**
   * Analyze sentiment with AI Employee
   * Agent analyzes sentiment from communications, documents, or feedback
   */
  async analyzeSentimentWithAgent(
    workspace_id: string,
    agent_id: string,
    analysis_config: {
      data_sources: Array<{ type: string; id: string }>;
      time_range?: { start: string; end: string };
      dimensions?: string[];
      include_breakdown?: boolean;
    }
  ): Promise<{
    overall_sentiment: {
      score: number;
      label: 'very_negative' | 'negative' | 'neutral' | 'positive' | 'very_positive';
      confidence: number;
    };
    sentiment_breakdown: Array<{
      dimension: string;
      score: number;
      label: string;
      sample_size: number;
    }>;
    trends: Array<{
      period: string;
      score: number;
      change: number;
    }>;
    key_themes: Array<{
      theme: string;
      sentiment: string;
      frequency: number;
    }>;
    actionable_insights: string[];
    execution_id: string;
  }> {
    return (await callService('insights', 'analyze_sentiment_with_agent', {
      workspace_id,
      agent_id,
      analysis_config,
    })).data;
  },

  /**
   * Create insight dashboard with AI Employee
   * Agent designs and generates custom analytics dashboard
   */
  async createDashboardWithAgent(
    workspace_id: string,
    agent_id: string,
    dashboard_config: {
      name: string;
      purpose?: string;
      target_audience?: string;
      metrics?: string[];
      time_range?: string;
      auto_refresh?: boolean;
    }
  ): Promise<{
    dashboard: {
      id: string;
      name: string;
      widgets: Array<{
        type: 'metric' | 'chart' | 'table' | 'insight';
        title: string;
        config: any;
        position: { x: number; y: number; w: number; h: number };
      }>;
      layout: string;
      refresh_rate?: number;
    };
    insights: Insight[];
    suggestions: string[];
    execution_id: string;
  }> {
    return (await callService('insights', 'create_dashboard_with_agent', {
      workspace_id,
      agent_id,
      dashboard_config,
    })).data;
  },

};
