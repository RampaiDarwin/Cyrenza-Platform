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

import { del, download, get, post } from './client';
import type { ApiSchema } from './contract';

// =============================================================================
// PREVIEW / VIEW / CONVERSATION ARTIFACTS TYPES
// =============================================================================

/** Preview metadata returned by GET /artifacts/{id}/preview */
export type ArtifactPreviewResponse = ApiSchema<'ArtifactPreviewResponse'>;

/** Minimal shape returned by GET /conversations/{id}/artifacts */
export type ConversationArtifactSummary = ApiSchema<'ConversationArtifactResponse'>;

/** Shape returned by GET /workspaces/{id}/artifacts (backend Phase 11+).
 *  Cross-conversation discovery: "all CMAs we did this quarter". */
export type WorkspaceArtifactSummary = ApiSchema<'WorkspaceArtifactResponse'>;
export type WorkspaceArtifactListResponse = ApiSchema<'WorkspaceArtifactListResponse'>;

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
/**
 * Version status
 */
export type ArtifactVersion = ApiSchema<'ArtifactVersionResponse'>;

/**
 * Artifact metadata
 */
export type ArtifactMetadata = ApiSchema<'ArtifactMetadataResponse'>;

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
export type ArtifactProvenanceEntry = ApiSchema<'ArtifactProvenanceResponse'>;
export type ProvenanceResolutionStatus =
  | 'resolved'
  | 'chunk_not_found'
  | 'source_mismatch'
  | 'validation_skipped';
export type ArtifactRevisionDiff = ApiSchema<'ArtifactRevisionTransitionResponse'>;
export type ArtifactSaveToVaultResponse = ApiSchema<'ArtifactSaveToVaultResponse'>;
export type ArtifactContinueAsWorkResponse = ApiSchema<'ArtifactContinueAsWorkResponse'>;

// =============================================================================
// API
// =============================================================================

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

  /** Retain conversation working material in Vault without creating a Deal. */
  async saveToVault(
    artifactId: string,
    folderId?: string,
  ): Promise<ArtifactSaveToVaultResponse> {
    return post<ArtifactSaveToVaultResponse>(
      `/artifacts/${artifactId}/save-to-vault`,
      folderId ? { folder_id: folderId } : {},
    );
  },

  /** Explicitly promote working material into bounded, governed Deal work. */
  async continueAsProfessionalWork(
    artifactId: string,
    input: { deal_id: string; instruction: string },
  ): Promise<ArtifactContinueAsWorkResponse> {
    return post<ArtifactContinueAsWorkResponse>(
      `/artifacts/${artifactId}/continue-as-professional-work`,
      input,
    );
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
    return get<ArtifactProvenanceEntry[]>(`/artifacts/${artifactId}/provenance`);
  },

  /**
   * v4 late-April 2026 (Tranche 12) — per-revision diff across retry iterations.
   * GET /artifacts/{artifact_id}/revisions-diff
   * Returns an array of one object per revision showing what changed —
   * powering the "View changes" link on artifacts with version > 1.
   */
  async getRevisionsDiff(artifactId: string): Promise<ArtifactRevisionDiff[]> {
    const response = await get<ApiSchema<'ArtifactRevisionDiffResponse'>>(
      `/artifacts/${artifactId}/revisions-diff`,
    );
    return response.transitions;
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
   * The backend owns the authoritative total and pagination envelope.
   */
  async listByWorkspace(
    workspaceId: string,
    filters: WorkspaceArtifactFilters = {}
  ): Promise<WorkspaceArtifactListResponse> {
    return get<WorkspaceArtifactListResponse>(
      `/workspaces/${workspaceId}/artifacts`,
      filters as Record<string, unknown>
    );
  },

};
