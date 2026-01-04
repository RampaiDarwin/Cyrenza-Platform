/**
 * Artifacts Service
 * 
 * Handles AI-generated outputs
 * Note: POST /artifacts is for internal/agent use. Users read, update, and delete artifacts.
 * Implements the Cyrenza API contract for artifacts endpoints
 */

import { apiClient } from './api-client';

// ============================================================================
// Types - API Contract
// ============================================================================

interface ArtifactAPI {
  artifact_id: string;
  title: string;
  content: string;
  artifact_type: string;
  created_at: string;
  updated_at: string;
  created_by: string;
  conversation_id?: string;
  metadata: {
    agent_id: string;
    agent_name: string;
    tokens_used: number;
    sources_used: string[];
  };
  tags: string[];
  version: number;
}

interface ArtifactVersionAPI {
  version: number;
  content: string;
  updated_at: string;
  updated_by: string;
}

interface ProvenanceRecordAPI {
  source_id: string;
  source_type: string;
  title: string;
  url?: string;
  snippet?: string;
  relevance_score: number;
}

interface ArtifactsResponse {
  artifacts: ArtifactAPI[];
  total: number;
  page: number;
  page_size: number;
}

// ============================================================================
// Frontend Types (camelCase)
// ============================================================================

export interface Artifact {
  id: string;
  title: string;
  content: string;
  artifactType: string;
  createdAt: string;
  updatedAt: string;
  createdBy: string;
  conversationId?: string;
  metadata: {
    agentId: string;
    agentName: string;
    tokensUsed: number;
    sourcesUsed: string[];
  };
  tags: string[];
  version: number;
}

export interface ArtifactVersion {
  version: number;
  content: string;
  updatedAt: string;
  updatedBy: string;
}

export interface ProvenanceRecord {
  sourceId: string;
  sourceType: string;
  title: string;
  url?: string;
  snippet?: string;
  relevanceScore: number;
}

// ============================================================================
// Mappers
// ============================================================================

const mapArtifactFromAPI = (artifact: ArtifactAPI): Artifact => ({
  id: artifact.artifact_id,
  title: artifact.title,
  content: artifact.content,
  artifactType: artifact.artifact_type,
  createdAt: artifact.created_at,
  updatedAt: artifact.updated_at,
  createdBy: artifact.created_by,
  conversationId: artifact.conversation_id,
  metadata: {
    agentId: artifact.metadata.agent_id,
    agentName: artifact.metadata.agent_name,
    tokensUsed: artifact.metadata.tokens_used,
    sourcesUsed: artifact.metadata.sources_used
  },
  tags: artifact.tags,
  version: artifact.version
});

const mapVersionFromAPI = (version: ArtifactVersionAPI): ArtifactVersion => ({
  version: version.version,
  content: version.content,
  updatedAt: version.updated_at,
  updatedBy: version.updated_by
});

const mapProvenanceFromAPI = (record: ProvenanceRecordAPI): ProvenanceRecord => ({
  sourceId: record.source_id,
  sourceType: record.source_type,
  title: record.title,
  url: record.url,
  snippet: record.snippet,
  relevanceScore: record.relevance_score
});

// ============================================================================
// Service
// ============================================================================

export const artifactsService = {
  /**
   * List all artifacts
   * GET /artifacts
   */
  async listArtifacts(filters?: { 
    artifactType?: string; 
    page?: number; 
    pageSize?: number; 
  }): Promise<{
    artifacts: Artifact[];
    total: number;
    page: number;
    pageSize: number;
  }> {
    const response = await apiClient.get<ArtifactsResponse>('/artifacts', {
      params: {
        artifact_type: filters?.artifactType || '',
        page: filters?.page || 1,
        page_size: filters?.pageSize || 20
      }
    });
    return {
      artifacts: response.artifacts.map(mapArtifactFromAPI),
      total: response.total,
      page: response.page,
      pageSize: response.page_size
    };
  },

  /**
   * Get a specific artifact
   * GET /artifacts/{artifact_id}
   */
  async getArtifact(artifactId: string): Promise<Artifact> {
    const response = await apiClient.get<ArtifactAPI>(`/artifacts/${artifactId}`);
    return mapArtifactFromAPI(response);
  },

  /**
   * Update an artifact
   * PUT /artifacts/{artifact_id}
   */
  async updateArtifact(artifactId: string, updates: {
    title?: string;
    content?: string;
    tags?: string[];
  }): Promise<Artifact> {
    const response = await apiClient.put<ArtifactAPI>(`/artifacts/${artifactId}`, updates);
    return mapArtifactFromAPI(response);
  },

  /**
   * Delete an artifact
   * DELETE /artifacts/{artifact_id}
   */
  async deleteArtifact(artifactId: string): Promise<void> {
    return apiClient.delete(`/artifacts/${artifactId}`);
  },

  /**
   * Export an artifact
   * GET /artifacts/{artifact_id}/export
   */
  async exportArtifact(artifactId: string, format: 'pdf' | 'docx' | 'markdown' | 'html'): Promise<Blob> {
    const token = localStorage.getItem('cyrenza_token');
    const tenantId = localStorage.getItem('currentTenantId');
    const workspaceId = localStorage.getItem('currentWorkspaceId');
    
    const headers: Record<string, string> = {};
    if (token) headers['Authorization'] = `Bearer ${token}`;
    if (tenantId) headers['X-Tenant-ID'] = tenantId;
    if (workspaceId) headers['X-Workspace-ID'] = workspaceId;

    const { API_BASE_URL } = await import('@/config/api-config');
    const response = await fetch(`${API_BASE_URL}/artifacts/${artifactId}/export?format=${format}`, { headers });
    
    if (!response.ok) {
      throw new Error('Export failed');
    }
    
    return response.blob();
  },

  /**
   * Get artifact versions
   * GET /artifacts/{artifact_id}/versions
   */
  async getVersions(artifactId: string): Promise<ArtifactVersion[]> {
    const response = await apiClient.get<{ versions: ArtifactVersionAPI[] }>(
      `/artifacts/${artifactId}/versions`
    );
    return response.versions.map(mapVersionFromAPI);
  },

  /**
   * Get artifact provenance
   * GET /artifacts/{artifact_id}/provenance
   */
  async getProvenance(artifactId: string): Promise<ProvenanceRecord[]> {
    const response = await apiClient.get<{ provenance: ProvenanceRecordAPI[] }>(
      `/artifacts/${artifactId}/provenance`
    );
    return response.provenance.map(mapProvenanceFromAPI);
  }
};
