/**
 * Cyrenza Firm Knowledge API
 *
 * Read surface over the firm-knowledge moat. Surfaces the firm's *live*
 * (admin-approved, non-superseded) POV synthesis — the firm's current
 * positions per industry/topic, each backed by the work products that
 * informed it.
 *
 * Backend: GET /v1/firm-knowledge/povs  +  /v1/firm-knowledge/povs/{id}
 */

import { get, patch, post } from './client';

export interface FirmPovListItem {
  id: string;
  industry: string;
  topic: string;
  pov_text: string;
  confidence: number;
  supporting_artifact_count: number;
  generated_at: string;
  approved_at: string | null;
}

export interface FirmPovSupportingArtifact {
  artifact_id: string;
  title: string;
  artifact_type: string | null;
  format: string | null;
}

export interface FirmPovDetail extends FirmPovListItem {
  supporting_artifacts: FirmPovSupportingArtifact[];
}

export interface FirmKnowledgeAnswer {
  /** Grounded prose synthesis — null when an LLM isn't available; the
   *  precedents stand on their own in that case. */
  answer: string | null;
  precedents: FirmPovSupportingArtifact[];
}

// --- M4: governance + transparency (admin) -------------------------------

export interface CorpusDocument {
  source_id: string;
  source_name: string;
  firm_knowledge_class: string;
  provenance_source: string;
  domain: string;
  artifact_id: string;
  preview: string;
  chunk_count: number;
}

export interface FirmKnowledgeCorpus {
  tenant_id: string;
  total: number;
  counts_by_class: Record<string, number>;
  counts_by_provenance: Record<string, number>;
  items: CorpusDocument[];
  truncated: boolean;
}

export interface FirmKnowledgeSettings {
  tenant_id: string;
  auto_index: boolean;
  retention_days: number;
  discoverable_by: string;
  live_overrides: number;
  candidate_overrides: number;
  indexed_artifacts_approx: number | null;
  resolved_default_reason: string;
  industry_default_auto_index: boolean;
  industries: string[];
}

export const firmKnowledgeApi = {
  /** List the firm's live POVs (optionally filtered by industry/topic). */
  async listPovs(params?: {
    industry?: string;
    topic?: string;
    limit?: number;
    offset?: number;
  }): Promise<FirmPovListItem[]> {
    return get<FirmPovListItem[]>('/firm-knowledge/povs', params as Record<string, unknown>);
  },

  /** One live POV with its supporting artifacts resolved to titles. */
  async getPov(povId: string): Promise<FirmPovDetail> {
    return get<FirmPovDetail>(`/firm-knowledge/povs/${povId}`);
  },

  /** Consult the firm's prior work — returns precedent documents (and, when
   *  an LLM is available, a grounded prose answer). */
  async ask(query: string): Promise<FirmKnowledgeAnswer> {
    return post<FirmKnowledgeAnswer>('/firm-knowledge/ask', { query });
  },

  // --- M4 governance (admin/owner only) ----------------------------------

  /** Browse + audit the indexed firm-knowledge corpus by Phase-H class +
   *  provenance. Admin/owner only. */
  async getCorpus(params?: {
    firm_knowledge_class?: string;
    provenance_source?: string;
    limit?: number;
  }): Promise<FirmKnowledgeCorpus> {
    return get<FirmKnowledgeCorpus>(
      '/admin/firm-knowledge/corpus',
      params as Record<string, unknown>,
    );
  },

  /** Read tenant firm-knowledge settings (auto-index, retention,
   *  discoverability). Admin/owner only. */
  async getSettings(): Promise<FirmKnowledgeSettings> {
    return get<FirmKnowledgeSettings>('/admin/firm-knowledge/settings');
  },

  /** Update tenant firm-knowledge settings. Admin/owner only. */
  async patchSettings(body: {
    auto_index?: boolean;
    retention_days?: number;
    discoverable_by?: string;
  }): Promise<FirmKnowledgeSettings> {
    return patch<FirmKnowledgeSettings>('/admin/firm-knowledge/settings', body);
  },
};

export default firmKnowledgeApi;
