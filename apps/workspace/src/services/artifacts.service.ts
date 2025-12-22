/**
 * Artifacts Service
 * 
 * Handles AI-generated outputs (part of Records)
 */

import { apiClient } from './api-client';

interface Artifact {
  id: string;
  title: string;
  type: 'report' | 'summary' | 'recommendation' | 'insight' | 'anomaly' | 'intelligence';
  createdBy: string; // agentId
  createdAt: string;
  content: string;
  tags: string[];
  isPinned: boolean;
  linkedContext?: {
    threadId?: string;
    taskId?: string;
  };
}

export const artifactsService = {
  /**
   * List all artifacts
   */
  async listArtifacts(filters?: { type?: string; agentId?: string }): Promise<Artifact[]> {
    return apiClient.get('/records/artifacts', { params: filters as Record<string, string> });
  },

  /**
   * Get a specific artifact
   */
  async getArtifact(artifactId: string): Promise<Artifact> {
    return apiClient.get(`/records/artifacts/${artifactId}`);
  },

  /**
   * Pin/unpin an artifact
   */
  async pinArtifact(artifactId: string, pinned: boolean): Promise<Artifact> {
    return apiClient.put(`/records/artifacts/${artifactId}`, { isPinned: pinned });
  },

  /**
   * Delete an artifact
   */
  async deleteArtifact(artifactId: string): Promise<void> {
    return apiClient.delete(`/records/artifacts/${artifactId}`);
  },

  /**
   * Update artifact tags
   */
  async updateTags(artifactId: string, tags: string[]): Promise<Artifact> {
    return apiClient.put(`/records/artifacts/${artifactId}`, { tags });
  }
};
