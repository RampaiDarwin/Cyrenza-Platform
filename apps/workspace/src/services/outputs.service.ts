/**
 * Outputs Service - Backend API integration for AI-generated outputs
 * Handles CRUD operations for OutputResult entities
 */

import { api } from './apiClient';
import type { OutputResult } from '@/store/outputManagement';

// Backend API interfaces
export interface CreateOutputRequest {
  title: string;
  type: 'pdf' | 'excel' | 'word' | 'powerpoint' | 'email' | 'text';
  content: string;
  summary: string;
  metadata: {
    confidence: number;
    quality: 'low' | 'medium' | 'high' | 'excellent';
    wordCount?: number;
    pageCount?: number;
    dataPoints?: number;
    slideCount?: number;
  };
  tags: string[];
  toolsUsed: string[];
  relatedTaskId?: string;
  workspaceId: string;
}

export interface UpdateOutputRequest {
  title?: string;
  content?: string;
  summary?: string;
  status?: 'draft' | 'final' | 'review';
  metadata?: Partial<CreateOutputRequest['metadata']>;
  tags?: string[];
  canShare?: boolean;
  canExport?: boolean;
}

export interface ListOutputsRequest {
  workspaceId: string;
  taskId?: string;
  type?: OutputResult['type'];
  status?: OutputResult['status'];
  tags?: string[];
  limit?: number;
  offset?: number;
  sortBy?: 'createdAt' | 'updatedAt' | 'title' | 'confidence';
  sortOrder?: 'asc' | 'desc';
}

export interface ListOutputsResponse {
  outputs: OutputResult[];
  total: number;
  hasMore: boolean;
}

export interface OutputMetrics {
  totalOutputs: number;
  outputsByType: Record<string, number>;
  outputsByStatus: Record<string, number>;
  averageConfidence: number;
  qualityDistribution: Record<string, number>;
  recentActivity: Array<{
    date: string;
    count: number;
  }>;
}

/**
 * Outputs Service Class
 */
class OutputsService {
  private readonly basePath = '/outputs';

  /**
   * List outputs with filtering and pagination
   */
  async list(params: ListOutputsRequest): Promise<ListOutputsResponse> {
    try {
      const queryParams = new URLSearchParams();
      
      // Add required workspace ID
      queryParams.append('workspace_id', params.workspaceId);
      
      // Add optional filters
      if (params.taskId) queryParams.append('task_id', params.taskId);
      if (params.type) queryParams.append('type', params.type);
      if (params.status) queryParams.append('status', params.status);
      if (params.tags?.length) queryParams.append('tags', params.tags.join(','));
      if (params.limit) queryParams.append('limit', params.limit.toString());
      if (params.offset) queryParams.append('offset', params.offset.toString());
      if (params.sortBy) queryParams.append('sort_by', params.sortBy);
      if (params.sortOrder) queryParams.append('sort_order', params.sortOrder);

      const response = await api.get<ListOutputsResponse>(
        `${this.basePath}?${queryParams.toString()}`
      );

      console.log(' Outputs list retrieved:', {
        count: response.data?.outputs.length ?? 0,
        total: response.data?.total ?? 0,
        hasMore: response.data?.hasMore ?? false,
        workspaceId: params.workspaceId
      });

      return response.data!;
    } catch (error) {
      console.error(' Failed to list outputs:', error);
      throw new Error('Failed to retrieve outputs from backend');
    }
  }

  /**
   * Get specific output by ID
   */
  async getById(outputId: string, workspaceId: string): Promise<OutputResult> {
    try {
      const response = await api.get<OutputResult>(
        `${this.basePath}/${outputId}?workspace_id=${workspaceId}`
      );

      console.log(' Output retrieved:', {
        id: response.data?.id,
        title: response.data?.title,
        type: response.data?.type,
        workspaceId
      });

      return response.data!;
    } catch (error) {
      console.error(' Failed to get output:', error);
      throw new Error(`Failed to retrieve output ${outputId}`);
    }
  }

  /**
   * Create new output
   */
  async create(data: CreateOutputRequest): Promise<OutputResult> {
    try {
      const response = await api.post<OutputResult>(this.basePath, {
        ...data,
        status: 'draft', // Default status for new outputs
        canShare: true,  // Default sharing permission
        canExport: true, // Default export permission
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      });

      console.log(' Output created:', {
        id: response.data?.id,
        title: response.data?.title,
        type: response.data?.type,
        workspaceId: data.workspaceId
      });

      return response.data!;
    } catch (error) {
      console.error(' Failed to create output:', error);
      throw new Error('Failed to create output in backend');
    }
  }

  /**
   * Update existing output
   */
  async update(outputId: string, data: UpdateOutputRequest, workspaceId: string): Promise<OutputResult> {
    try {
      const response = await api.put<OutputResult>(
        `${this.basePath}/${outputId}`,
        {
          ...data,
          workspaceId,
          updatedAt: new Date().toISOString()
        }
      );

      console.log(' Output updated:', {
        id: response.data?.id,
        title: response.data?.title,
        status: response.data?.status,
        workspaceId
      });

      return response.data!;
    } catch (error) {
      console.error(' Failed to update output:', error);
      throw new Error(`Failed to update output ${outputId}`);
    }
  }

  /**
   * Delete output
   */
  async delete(outputId: string, workspaceId: string): Promise<void> {
    try {
      await api.delete(`${this.basePath}/${outputId}?workspace_id=${workspaceId}`);

      console.log(' Output deleted:', {
        id: outputId,
        workspaceId
      });
    } catch (error) {
      console.error(' Failed to delete output:', error);
      throw new Error(`Failed to delete output ${outputId}`);
    }
  }

  /**
   * Get outputs by task ID
   */
  async getByTaskId(taskId: string, workspaceId: string): Promise<OutputResult[]> {
    try {
      const response = await this.list({
        workspaceId,
        taskId,
        limit: 100 // Get all outputs for the task
      });

      console.log(' Task outputs retrieved:', {
        taskId,
        count: response.outputs.length ?? 0,
        workspaceId
      });

      return response.outputs;
    } catch (error) {
      console.error(' Failed to get outputs by task:', error);
      throw new Error(`Failed to retrieve outputs for task ${taskId}`);
    }
  }

  /**
   * Get output metrics and analytics
   */
  async getMetrics(workspaceId: string, timeframe?: '7d' | '30d' | '90d'): Promise<OutputMetrics> {
    try {
      const queryParams = new URLSearchParams();
      queryParams.append('workspace_id', workspaceId);
      if (timeframe) queryParams.append('timeframe', timeframe);

      const response = await api.get<OutputMetrics>(
        `${this.basePath}/metrics?${queryParams.toString()}`
      );

      console.log(' Output metrics retrieved:', {
        totalOutputs: response.data?.totalOutputs ?? 0,
        averageConfidence: response.data?.averageConfidence ?? 0,
        workspaceId
      });

      return response.data!;
    } catch (error) {
      console.error(' Failed to get output metrics:', error);
      throw new Error('Failed to retrieve output metrics');
    }
  }

  /**
   * Export output to file
   */
  async export(outputId: string, workspaceId: string, format?: 'original' | 'pdf' | 'docx'): Promise<Blob> {
    try {
      const queryParams = new URLSearchParams();
      queryParams.append('workspace_id', workspaceId);
      if (format) queryParams.append('format', format);

      const response = await api.get(
        `${this.basePath}/${outputId}/export?${queryParams.toString()}`
      );
      console.log(' Output exported:', {
        id: outputId,
        format: format || 'original',
        workspaceId
      });

      return response.data as Blob;
    } catch (error) {
      console.error(' Failed to export output:', error);
      throw new Error(`Failed to export output ${outputId}`);
    }
  }

  /**
   * Generate output from task (called when task completes)
   */
  async generateFromTask(taskId: string, workspaceId: string): Promise<OutputResult> {
    try {
      const response = await api.post<OutputResult>(
        `${this.basePath}/generate`,
        {
          taskId,
          workspaceId
        }
      );

      console.log(' Output generated from task:', {
        taskId,
        outputId: response.data?.id,
        title: response.data?.title,
        type: response.data?.type
      });

      return response.data!;
    } catch (error) {
      console.error(' Failed to generate output from task:', error);
      throw new Error(`Failed to generate output for task ${taskId}`);
    }
  }

  /**
   * Share output (generate shareable link)
   */
  async share(outputId: string, workspaceId: string, options?: {
    expiresIn?: string; // '7d', '30d', 'never'
    password?: string;
    allowDownload?: boolean;
  }): Promise<{ shareUrl: string; expiresAt?: string }> {
    try {
      const response = await api.post<{ shareUrl: string; expiresAt?: string }>(
        `${this.basePath}/${outputId}/share`,
        {
          workspaceId,
          ...options
        }
      );

      console.log(' Output shared:', {
        id: outputId,
        shareUrl: response.data?.shareUrl ?? '',
        expiresAt: response.data?.expiresAt
      });

      return response.data!;
    } catch (error) {
      console.error(' Failed to share output:', error);
      throw new Error(`Failed to share output ${outputId}`);
    }
  }
}

/**
 * Export singleton instance
 */
export const outputsService = new OutputsService();

/**
 * Export default
 */
export default outputsService;
