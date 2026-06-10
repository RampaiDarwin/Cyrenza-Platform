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

import { del, download, get } from './client';
import type {
  Artifact,
  ArtifactListResponse,
  ArtifactRevisionDiff,
} from './types';

// =============================================================================
// PREVIEW / VIEW / CONVERSATION ARTIFACTS TYPES
// =============================================================================

/** Preview metadata returned by GET /artifacts/{id}/preview */
export interface ArtifactPreviewResponse {
  artifact_id: string;
  preview_url: string | null;   // PNG thumbnail URL or text snippet
  format: string;
  title: string;
  has_preview: boolean;
}

/** Minimal shape returned by GET /conversations/{id}/artifacts */
export interface ConversationArtifactSummary {
  artifact_id: string;
  title: string;
  format: string;
  size_bytes?: number;
  download_url?: string;
  preview_url?: string;
  created_at?: string;
}

/** Shape returned by GET /workspaces/{id}/artifacts (backend Phase 11+).
 *  Cross-conversation discovery: "all CMAs we did this quarter". */
export interface WorkspaceArtifactSummary {
  artifact_id: string;
  conversation_id: string;
  title: string;
  format: string;
  size_bytes: number;
  version: number;
  is_latest: boolean;
  download_url: string;
  preview_url: string | null;
  created_at: string;
}

export interface WorkspaceArtifactListResponse {
  items: WorkspaceArtifactSummary[];
  total: number;
  limit: number;
  offset: number;
}

export interface WorkspaceArtifactFilters {
  artifact_type?: string;
  audience?: string;
  format?: string;
  created_after?: string;
  created_before?: string;
  limit?: number;
  offset?: number;
}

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
 * v4 April 2026 — Phase 7 Stage 7.
 *
 * A single artifact-type descriptor from the backend catalog. The catalog
 * grew from 17 → 115 types; this is the source of truth for any artifact
 * picker UI and the basis for the per-type override admin screen.
 */
export interface ArtifactTypeDescriptor {
  /** Machine key, e.g. `"fairness_opinion"`. */
  type: string;
  /** Human label, e.g. `"Fairness Opinion"`. */
  label: string;
  /**
   * One of the eight Phase 7 industries: `legal`, `finance`, `insurance`,
   * `cre`, `residential_re`, `consulting`, `marketing`, `business_ops`.
   */
  industry: string;
  description?: string;
  /** Suggested default audience per Phase 7 Stage 4 guidance. */
  default_audience?:
    | 'executive'
    | 'board'
    | 'client'
    | 'internal_peer'
    | 'regulator';
  /** Optional length band — short / standard / deep — for UI hints. */
  length_band?: string;
}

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

/**
 * Phase 3 (2026-06-10) — ordered citation register for an artifact, from
 * `GET /v1/artifacts/{artifact_id}/provenance`. One entry per citation
 * marker in the document, in document order.
 *
 * `resolution_status` semantics:
 *   - `resolved`           — quoted text re-verified against the source chunk
 *   - `validation_skipped` — citation present but the checker didn't run
 *   - `chunk_not_found`    — the cited chunk does not exist (fabrication caught)
 *   - `source_mismatch`    — chunk exists but belongs to a different source
 */
export type ProvenanceResolutionStatus =
  | 'resolved'
  | 'chunk_not_found'
  | 'source_mismatch'
  | 'validation_skipped';

export interface ArtifactProvenanceEntry {
  marker_id: string;
  ordinal: number;
  /** Where the citation points — 'vault' for uploaded deal documents. */
  source_type: string;
  chunk_id: string | null;
  source_file_id: string | null;
  page: number | null;
  line_range: string | null;
  quoted_text: string | null;
  resolution_status: ProvenanceResolutionStatus;
  detail?: Record<string, unknown>;
}

// =============================================================================
// API
// =============================================================================

// =============================================================================
// V4 STUB HELPER
// =============================================================================

function v4Stub(name: string): never {
  console.warn(`[v4] artifactsApi.${name} is not available in Cyrenza v4`);
  throw new Error(`[v4] ${name} endpoint removed`);
}

export const artifactsApi = {
  // =========================================================================
  // V4 APRIL 2026: Live endpoints
  // =========================================================================

  /**
   * Download artifact as attachment.
   * GET /artifacts/{artifact_id}/download → binary with Content-Disposition: attachment
   */
  async download(artifactId: string, _format?: string): Promise<Blob> {
    return download(`/artifacts/${artifactId}/download`);
  },

  /**
   * Get download URL (direct path — no signing in v4).
   */
  async getDownloadUrl(artifactId: string, _format?: string): Promise<{
    download_url: string;
    expires_at: string;
    filename: string;
    content_type: string;
  }> {
    return {
      download_url: `/artifacts/${artifactId}/download`,
      expires_at: new Date(Date.now() + 3600_000).toISOString(),
      filename: 'artifact',
      content_type: 'application/octet-stream',
    };
  },

  /**
   * Mint a fresh signed URL for an artifact when the cached one has
   * expired. Used as a 403 fallback by the artifact card download
   * flow — backend issues a short-lived URL bound to the requesting
   * user's session.
   *
   * GET /v1/artifacts/{artifact_id}/signed-url
   *
   * v4 May 2026.
   */
  async signedUrl(artifactId: string): Promise<{
    download_url: string;
    expires_at: string;
  }> {
    return get<{ download_url: string; expires_at: string }>(
      `/artifacts/${artifactId}/signed-url`,
    );
  },

  /**
   * Fetch artifact binary for inline rendering (no attachment disposition).
   * GET /artifacts/{artifact_id}/view → binary bytes
   *
   * Client-side renderers (react-pdf, docx-preview, xlsx) consume the returned
   * Blob directly. Do NOT pass ?format=pdf — the backend removed that
   * conversion path.
   */
  async getViewBlob(artifactId: string): Promise<Blob> {
    return download(`/artifacts/${artifactId}/view`);
  },

  /**
   * Get artifact metadata (single).
   * GET /artifacts/{artifact_id}
   */
  async get(artifactId: string): Promise<ArtifactMetadata> {
    return get<ArtifactMetadata>(`/artifacts/${artifactId}`);
  },

  /**
   * Get preview thumbnail / snippet metadata.
   * GET /artifacts/{artifact_id}/preview
   */
  async getPreview(artifactId: string): Promise<ArtifactPreviewResponse> {
    return get<ArtifactPreviewResponse>(`/artifacts/${artifactId}/preview`);
  },

  /**
   * Soft-delete artifact (30-day retention).
   * DELETE /artifacts/{artifact_id}
   */
  async delete(artifactId: string): Promise<void> {
    await del<void>(`/artifacts/${artifactId}`);
  },

  /**
   * List artifact versions.
   * GET /artifacts/{artifact_id}/versions
   */
  async listVersions(artifactId: string): Promise<ArtifactVersion[]> {
    return get<ArtifactVersion[]>(`/artifacts/${artifactId}/versions`);
  },

  /**
   * Phase 3 (2026-06-10) — ordered citation register for the citation viewer.
   * GET /artifacts/{artifact_id}/provenance
   *
   * Tolerates both a bare array and `{ citations | items: [...] }` envelopes.
   * 404 (pre-provenance artifacts) is the caller's signal to render nothing.
   */
  async getProvenance(artifactId: string): Promise<ArtifactProvenanceEntry[]> {
    const raw = await get<unknown>(`/artifacts/${artifactId}/provenance`);
    if (Array.isArray(raw)) return raw as ArtifactProvenanceEntry[];
    const obj = raw as {
      citations?: ArtifactProvenanceEntry[];
      items?: ArtifactProvenanceEntry[];
    };
    return obj.citations ?? obj.items ?? [];
  },

  /**
   * v4 late-April 2026 (Tranche 12) — per-revision diff across retry iterations.
   * GET /artifacts/{artifact_id}/revisions-diff
   * Returns an array of one object per revision showing what changed —
   * powering the "View changes" link on artifacts with version > 1.
   */
  async getRevisionsDiff(artifactId: string): Promise<ArtifactRevisionDiff[]> {
    const raw = await get<unknown>(`/artifacts/${artifactId}/revisions-diff`);
    if (Array.isArray(raw)) return raw as ArtifactRevisionDiff[];
    const obj = raw as { items?: ArtifactRevisionDiff[]; revisions?: ArtifactRevisionDiff[] };
    return obj.items ?? obj.revisions ?? [];
  },

  /**
   * List artifacts scoped to a conversation.
   * GET /conversations/{conversation_id}/artifacts
   */
  async getByConversation(conversationId: string): Promise<ConversationArtifactSummary[]> {
    return get<ConversationArtifactSummary[]>(`/conversations/${conversationId}/artifacts`);
  },

  /**
   * List artifacts across all conversations in a workspace.
   * GET /workspaces/{workspace_id}/artifacts (backend Phase 11+).
   *
   * Caller must be a workspace member (or tenant admin); returns 403/404
   * otherwise. Supports filtering by artifact_type, audience, format, and
   * date range; paginated via limit/offset.
   *
   * The backend currently returns a flat array; the doc'd `{items, total,
   * limit, offset}` wrapper is normalized client-side so the FE can
   * paginate the moment the backend grows the wrapper without a re-deploy.
   */
  async listByWorkspace(
    workspaceId: string,
    filters: WorkspaceArtifactFilters = {}
  ): Promise<WorkspaceArtifactListResponse> {
    const raw = await get<unknown>(
      `/workspaces/${workspaceId}/artifacts`,
      filters as Record<string, unknown>
    );
    const limit = filters.limit ?? 50;
    const offset = filters.offset ?? 0;
    if (Array.isArray(raw)) {
      const items = raw as WorkspaceArtifactSummary[];
      return { items, total: items.length, limit, offset };
    }
    const obj = raw as Partial<WorkspaceArtifactListResponse> & {
      artifacts?: WorkspaceArtifactSummary[];
    };
    const items = obj.items ?? obj.artifacts ?? [];
    return {
      items,
      total: obj.total ?? items.length,
      limit: obj.limit ?? limit,
      offset: obj.offset ?? offset,
    };
  },

  /**
   * List all available artifact types for the tenant.
   * v4 April 2026 — Phase 7 Stage 7. 115 types grouped by industry.
   * GET /artifacts/types
   */
  async listTypes(): Promise<ArtifactTypeDescriptor[]> {
    const raw = await get<unknown>('/artifacts/types');
    if (Array.isArray(raw)) return raw as ArtifactTypeDescriptor[];
    const obj = raw as { items?: ArtifactTypeDescriptor[]; types?: ArtifactTypeDescriptor[] };
    return obj.items ?? obj.types ?? [];
  },

  // =========================================================================
  // STUBBED ENDPOINTS (not available in v4)
  // =========================================================================

  async list(_type?: string, _agentId?: string, _page?: number, _pageSize?: number): Promise<ArtifactListResponse> {
    console.warn('[v4] Artifact listing not available');
    return { items: [], total: 0, page: 1, page_size: 0, has_more: false };
  },

  async export(_artifactId: string, _format: string): Promise<Blob> {
    return v4Stub('export');
  },

  async share(_artifactId: string): Promise<{ share_url: string }> {
    return v4Stub('share');
  },

  async getByAgent(_agentId: string): Promise<Artifact[]> {
    return [];
  },

  async search(_query: string): Promise<Artifact[]> {
    return [];
  },

  async pin(_artifactId: string): Promise<Artifact> {
    return v4Stub('pin');
  },

  async unpin(_artifactId: string): Promise<void> {
    return v4Stub('unpin');
  },

  async getPinned(): Promise<Artifact[]> {
    return [];
  },

  async create(_request: ArtifactCreateRequest): Promise<ArtifactResponse> {
    return v4Stub('create');
  },

  async update(_artifactId: string, _updates: Record<string, unknown>): Promise<ArtifactResponse> {
    return v4Stub('update');
  },

  async getVersion(_artifactId: string, _version: number): Promise<ArtifactVersion> {
    return v4Stub('getVersion');
  },

  async publish(_artifactId: string): Promise<ArtifactResponse> {
    return v4Stub('publish');
  },

  async seal(_artifactId: string): Promise<ArtifactMetadata> {
    return v4Stub('seal');
  },

  async copy(_artifactId: string, _targetWorkspaceId: string): Promise<Record<string, unknown>> {
    return v4Stub('copy');
  },

  async getLineage(_artifactId: string): Promise<LineageResponse> {
    return v4Stub('getLineage');
  },

  async applyLegalHold(_artifactId: string, _options: Record<string, unknown>): Promise<ArtifactMetadata> {
    return v4Stub('applyLegalHold');
  },

  async removeLegalHold(_artifactId: string, _reason: string): Promise<ArtifactMetadata> {
    return v4Stub('removeLegalHold');
  },

  async summarize(_artifactId: string): Promise<{ summary_id: string; status: string }> {
    return v4Stub('summarize');
  },
};

