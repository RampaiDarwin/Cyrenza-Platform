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

import { get, post } from './client';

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
};

export default firmKnowledgeApi;
