/**
 * Cyrenza Artifact Templates API (v4 April 2026)
 *
 * Enterprise document templates applied during artifact generation.
 * Backend: /v1/vault/templates/*
 *
 * Templates carry brand styling (logo, colors, fonts) and header/footer
 * content that the backend automatically applies when generating artifacts
 * in the matching format (docx/xlsx/pdf). Templates are scoped to the
 * current tenant and managed from the admin panel.
 */

import { del, get, post } from './client';

// =============================================================================
// TYPES
// =============================================================================

export type ArtifactTemplateFormat = 'docx' | 'xlsx' | 'pdf';

export interface ArtifactTemplate {
  template_id: string;
  tenant_id: string;
  name: string;
  format: ArtifactTemplateFormat;
  logo_url?: string | null;
  header_text?: string | null;
  footer_text?: string | null;
  /** Hex color, e.g. "#1a73e8" */
  primary_color?: string | null;
  /** Hex color, e.g. "#5f6368" */
  secondary_color?: string | null;
  font_family?: string | null;
  is_default?: boolean;
  created_at: string;
  created_by: string;
  updated_at?: string;
}

export interface ArtifactTemplateCreateRequest {
  name: string;
  format: ArtifactTemplateFormat;
  logo_url?: string;
  header_text?: string;
  footer_text?: string;
  primary_color?: string;
  secondary_color?: string;
  font_family?: string;
  is_default?: boolean;
}

// =============================================================================
// API
// =============================================================================

export const artifactTemplatesApi = {
  /**
   * Create a new artifact template.
   * POST /v1/vault/templates
   */
  async create(request: ArtifactTemplateCreateRequest): Promise<ArtifactTemplate> {
    return post<ArtifactTemplate>('/vault/templates', request);
  },

  /**
   * List artifact templates for the current tenant.
   * GET /v1/vault/templates?format={format}
   */
  async list(format?: ArtifactTemplateFormat): Promise<ArtifactTemplate[]> {
    const params: Record<string, unknown> = {};
    if (format) params.format = format;
    const raw = await get<unknown>('/vault/templates', params, { dedupe: false });
    if (Array.isArray(raw)) return raw as ArtifactTemplate[];
    const obj = raw as Record<string, unknown>;
    return (obj.items ?? obj.templates ?? []) as ArtifactTemplate[];
  },

  /**
   * Delete an artifact template.
   * DELETE /v1/vault/templates/{template_id}
   */
  async delete(templateId: string): Promise<void> {
    await del<void>(`/vault/templates/${templateId}`);
  },
};
