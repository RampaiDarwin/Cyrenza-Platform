/**
 * Cyrenza Artifacts API
 * 
 * AI-generated artifact management endpoints.
 * Backend: /v1/artifacts/*
 * 
 * Features:
 * - CRUD operations
 * - Version management
 * - Cross-workspace copying
 * - Legal hold support
 * - Lineage/provenance tracking
 */

import { get, post, put, del, download } from './client';
import type {
  Artifact,
  ArtifactListResponse,
} from './types';

// =============================================================================
// ADDITIONAL TYPES
// =============================================================================

/**
 * Artifact types
 */
export type ArtifactType =
  | 'report'        // Formal reports with sections
  | 'analysis'      // Analytical documents
  | 'summary'       // Condensed summaries
  | 'document'      // General documents
  | 'memo'          // Internal memos
  | 'insight'       // AI-generated insights
  | 'data'          // Structured data outputs
  | 'checkpoint'    // Workflow checkpoints
  | 'other';        // Uncategorized

/**
 * Artifact output formats
 */
export type ArtifactFormat =
  | 'pdf'           // PDF export
  | 'docx'          // Word document
  | 'markdown'      // Markdown text
  | 'html'          // HTML content
  | 'json'          // Structured JSON
  | 'csv'           // CSV data
  | 'xlsx'          // Excel spreadsheet
  | 'pptx'          // PowerPoint
  | 'txt';          // Plain text

/**
 * Version status
 */
export type VersionStatus = 'draft' | 'published' | 'archived' | 'deleted';

/**
 * Artifact version
 */
export interface ArtifactVersion {
  version_id: string;
  version_number: number;
  status: VersionStatus;
  content_type: string;
  byte_size: number;
  checksum: string;                // SHA-256
  vault_file_id: string | null;
  change_summary: string | null;   // Max 500 chars
  created_at: string;
  created_by: string;
  published_at: string | null;
  published_by: string | null;
  provenance_id: string | null;
  metadata: Record<string, unknown>;
}

/**
 * Artifact metadata
 */
export interface ArtifactMetadata {
  artifact_id: string;
  name: string;
  artifact_type: ArtifactType;
  description: string | null;
  workspace_id: string;
  tenant_id: string;
  created_by: string;
  created_at: string;
  updated_at: string;
  current_version_id: string;
  current_version_number: number;
  is_immutable: boolean;           // Cannot be modified
  legal_hold: boolean;             // Under legal hold
  tags: string[];
  metadata: Record<string, unknown>;
}

/**
 * Create artifact request
 */
export interface ArtifactCreateRequest {
  name: string;                    // 1-255 chars
  artifact_type?: ArtifactType;    // Default: "document"
  description?: string;            // Max 2000 chars
  content?: string;                // Inline content
  vault_file_id?: string;          // Reference to Vault file
  content_type?: string;           // Default: "text/plain"
  tags?: string[];
  metadata?: Record<string, unknown>;
  workspace_id: string;            // Required
  is_draft?: boolean;              // Default: false
  ingest_to_rag?: boolean;         // Default: false
}

/**
 * Lineage node
 */
export interface LineageNode {
  node_id: string;
  node_type: string;               // "artifact", "source", "conversation"
  name: string;
  timestamp: string;
  metadata: Record<string, unknown>;
}

/**
 * Lineage edge
 */
export interface LineageEdge {
  source_id: string;
  target_id: string;
  edge_type: string;               // "derived_from", "references", "generated_by"
  metadata: Record<string, unknown>;
}

/**
 * Lineage response
 */
export interface LineageResponse {
  artifact_id: string;
  version_id: string | null;
  nodes: LineageNode[];
  edges: LineageEdge[];
  root_sources: string[];
}

/**
 * Full artifact response with version
 */
export interface ArtifactResponse {
  artifact: ArtifactMetadata;
  version: ArtifactVersion | null;
  download_url: string | null;
  preview_url: string | null;
}

// =============================================================================
// API
// =============================================================================

export const artifactsApi = {
  /**
   * List artifacts
   * Backend returns { artifacts, total, page, page_size }
   * Frontend expects PaginatedResponse with { items, has_more }
   */
  async list(
    type?: string,
    agentId?: string,
    page = 1,
    pageSize = 20
  ): Promise<ArtifactListResponse> {
    const raw = await get<Record<string, unknown>>('/artifacts', {
      type,
      agent_id: agentId,
      page,
      page_size: pageSize,
    });
    const items = (raw.artifacts ?? raw.items ?? []) as Artifact[];
    const total = (raw.total as number) ?? items.length;
    const p = (raw.page as number) ?? page;
    const ps = (raw.page_size as number) ?? pageSize;
    return { items, total, page: p, page_size: ps, has_more: p * ps < total };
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
   * Get download token (step 1 of two-step download)
   * Returns { download_url, expires_at, filename, content_type }
   * The download_url contains a single-use token (1hr expiry).
   */
  async getDownloadUrl(artifactId: string, format?: string): Promise<{
    download_url: string;
    expires_at: string;
    filename: string;
    content_type: string;
  }> {
    return get(`/artifacts/${artifactId}/download${format ? `?format=${format}` : ''}`);
  },

  /**
   * Download artifact as file (two-step: get token URL, then fetch binary)
   */
  async download(artifactId: string, format?: string): Promise<Blob> {
    const { download_url } = await this.getDownloadUrl(artifactId, format);
    // download_url is a relative path like /v1/artifacts/{id}/content?token=abc123
    return download(download_url);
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
    const raw = await get<Record<string, unknown>>('/artifacts', {
      conversation_id: conversationId,
    });
    return (raw.artifacts ?? raw.items ?? []) as Artifact[];
  },

  /**
   * Get artifacts by agent
   */
  async getByAgent(agentId: string): Promise<Artifact[]> {
    const raw = await get<Record<string, unknown>>('/artifacts', {
      agent_id: agentId,
    });
    return (raw.artifacts ?? raw.items ?? []) as Artifact[];
  },

  /**
   * Search artifacts
   * NOTE: Backend doesn't have /artifacts/search.
   * Uses GET /v1/artifacts with query params.
   */
  async search(query: string, type?: string): Promise<Artifact[]> {
    const raw = await get<Record<string, unknown>>('/artifacts', {
      q: query,
      type,
    });
    return (raw.artifacts ?? raw.items ?? []) as Artifact[];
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
   * NOTE: Backend doesn't have /artifacts/pinned.
   * Uses GET /v1/artifacts with pinned filter.
   */
  async getPinned(): Promise<Artifact[]> {
    const raw = await get<Record<string, unknown>>('/artifacts', {
      pinned: true,
    });
    return (raw.artifacts ?? raw.items ?? []) as Artifact[];
  },

  // =========================================================================
  // CREATE & UPDATE (New from API Guide)
  // =========================================================================

  /**
   * Create artifact
   * Backend: POST /v1/artifacts
   */
  async create(request: ArtifactCreateRequest): Promise<ArtifactResponse> {
    return post<ArtifactResponse>('/artifacts', request);
  },

  /**
   * Update artifact (creates new version)
   * Backend: PUT /v1/artifacts/{id}
   */
  async update(
    artifactId: string,
    updates: {
      content?: string;
      change_summary?: string;
      metadata?: Record<string, unknown>;
    }
  ): Promise<ArtifactResponse> {
    return put<ArtifactResponse>(`/artifacts/${artifactId}`, updates);
  },

  /**
   * Get preview URL
   * Backend: GET /v1/artifacts/{id}/preview
   */
  async getPreview(artifactId: string): Promise<{ preview_url: string }> {
    return get(`/artifacts/${artifactId}/preview`);
  },

  // =========================================================================
  // VERSION MANAGEMENT
  // =========================================================================

  /**
   * List all versions
   * Backend: GET /v1/artifacts/{id}/versions
   */
  async listVersions(artifactId: string): Promise<ArtifactVersion[]> {
    const response = await get<{ versions: ArtifactVersion[] }>(
      `/artifacts/${artifactId}/versions`
    );
    return response.versions;
  },

  /**
   * Get specific version
   * Backend: GET /v1/artifacts/{id}/versions/{version}
   */
  async getVersion(artifactId: string, version: number): Promise<ArtifactVersion> {
    return get<ArtifactVersion>(`/artifacts/${artifactId}/versions/${version}`);
  },

  /**
   * Publish draft version
   * Backend: POST /v1/artifacts/{id}/publish
   */
  async publish(
    artifactId: string,
    options?: {
      notify_ccf?: boolean;
      ingest_to_rag?: boolean;
      summary?: string;
    }
  ): Promise<ArtifactResponse> {
    return post<ArtifactResponse>(`/artifacts/${artifactId}/publish`, options || {});
  },

  /**
   * Make artifact immutable (seal)
   * Backend: POST /v1/artifacts/{id}/seal
   */
  async seal(artifactId: string): Promise<ArtifactMetadata> {
    return post<ArtifactMetadata>(`/artifacts/${artifactId}/seal`, {});
  },

  // =========================================================================
  // CROSS-WORKSPACE OPERATIONS
  // =========================================================================

  /**
   * Copy artifact to another workspace
   * Backend: POST /v1/artifacts/{id}/copy
   */
  async copy(
    artifactId: string,
    targetWorkspaceId: string,
    newTitle?: string
  ): Promise<{
    original_artifact_id: string;
    new_artifact_id: string;
    target_workspace_id: string;
    title: string;
    copied_at: string;
  }> {
    return post(`/artifacts/${artifactId}/copy`, {
      target_workspace_id: targetWorkspaceId,
      new_title: newTitle,
    });
  },

  // =========================================================================
  // PROVENANCE & LINEAGE
  // =========================================================================

  /**
   * Get lineage/provenance graph
   * Backend: GET /v1/artifacts/{id}/lineage
   */
  async getLineage(artifactId: string): Promise<LineageResponse> {
    return get<LineageResponse>(`/artifacts/${artifactId}/lineage`);
  },

  // =========================================================================
  // LEGAL HOLD
  // =========================================================================

  /**
   * Apply legal hold
   * Backend: POST /v1/artifacts/{id}/legal-hold
   */
  async applyLegalHold(
    artifactId: string,
    options: {
      reason: string;
      expiry?: string;              // ISO date
      case_reference?: string;
    }
  ): Promise<ArtifactMetadata> {
    return post<ArtifactMetadata>(`/artifacts/${artifactId}/legal-hold`, {
      apply: true,
      ...options,
    });
  },

  /**
   * Remove legal hold
   * Backend: POST /v1/artifacts/{id}/legal-hold/remove
   */
  async removeLegalHold(
    artifactId: string,
    reason: string
  ): Promise<ArtifactMetadata> {
    return post(`/artifacts/${artifactId}/legal-hold/remove`, {
      apply: false,
      reason,
    });
  },

  // =========================================================================
  // SUMMARIZATION
  // =========================================================================

  /**
   * Request summarization of artifact
   * Backend: POST /v1/artifacts/{id}/summarize
   */
  async summarize(
    artifactId: string,
    options?: {
      target_length?: 'brief' | 'standard' | 'detailed';
      summary_type?: 'extractive' | 'abstractive' | 'hybrid';
    }
  ): Promise<{ summary_id: string; status: string }> {
    return post(`/artifacts/${artifactId}/summarize`, options || {});
  },
};

