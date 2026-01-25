/**
 * Cyrenza Artifacts API
 * 
 * AI-generated artifact management endpoints.
 */

import { get, post, del, download } from './client';
import type {
  Artifact,
  ArtifactListResponse,
} from './types';

export const artifactsApi = {
  /**
   * List artifacts
   */
  async list(
    type?: string,
    agentId?: string,
    page = 1,
    pageSize = 20
  ): Promise<ArtifactListResponse> {
    return get<ArtifactListResponse>('/artifacts', {
      type,
      agent_id: agentId,
      page,
      page_size: pageSize,
    });
  },

  /**
   * Get artifact by ID
   */
  async get(artifactId: string): Promise<Artifact> {
    return get<Artifact>(`/artifacts/${artifactId}`);
  },

  /**
   * Delete artifact
   */
  async delete(artifactId: string): Promise<void> {
    return del(`/artifacts/${artifactId}`);
  },

  /**
   * Download artifact as file
   */
  async download(artifactId: string, format?: string): Promise<Blob> {
    return download(`/artifacts/${artifactId}/download${format ? `?format=${format}` : ''}`);
  },

  /**
   * Export artifact to different format
   */
  async export(artifactId: string, format: 'pdf' | 'docx' | 'markdown' | 'html'): Promise<Blob> {
    return download(`/artifacts/${artifactId}/export?format=${format}`);
  },

  /**
   * Share artifact
   */
  async share(artifactId: string, options?: { public?: boolean; expires_at?: string }): Promise<{ share_url: string }> {
    return post(`/artifacts/${artifactId}/share`, options || {});
  },

  /**
   * Get artifacts from conversation
   */
  async getByConversation(conversationId: string): Promise<Artifact[]> {
    const response = await get<ArtifactListResponse>('/artifacts', {
      conversation_id: conversationId,
    });
    return response.items;
  },

  /**
   * Get artifacts by agent
   */
  async getByAgent(agentId: string): Promise<Artifact[]> {
    const response = await get<ArtifactListResponse>('/artifacts', {
      agent_id: agentId,
    });
    return response.items;
  },

  /**
   * Search artifacts
   */
  async search(query: string, type?: string): Promise<Artifact[]> {
    const response = await get<ArtifactListResponse>('/artifacts/search', {
      q: query,
      type,
    });
    return response.items;
  },

  /**
   * Pin artifact for quick access
   * Backend: POST /v1/artifacts/{artifact_id}/pin
   */
  async pin(artifactId: string): Promise<Artifact> {
    return post<Artifact>(`/artifacts/${artifactId}/pin`, {});
  },

  /**
   * Unpin artifact
   * Backend: DELETE /v1/artifacts/{artifact_id}/pin
   */
  async unpin(artifactId: string): Promise<void> {
    return del(`/artifacts/${artifactId}/pin`);
  },

  /**
   * Get pinned artifacts
   */
  async getPinned(): Promise<Artifact[]> {
    const response = await get<ArtifactListResponse>('/artifacts/pinned');
    return response.items;
  },
};
