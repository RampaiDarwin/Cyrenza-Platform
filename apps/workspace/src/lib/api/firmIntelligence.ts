/** Firm Intelligence corpus and ingestion-governance administration. */

import { get, patch } from './client';
import type { ApiOperation, ApiSchema } from './contract';

export type FirmIntelligenceCorpus = ApiSchema<'FirmKnowledgeCorpusResponse'>;
export type FirmIntelligenceSettings = ApiSchema<'FirmKnowledgeSettingsResponse'>;
export type CorpusDocument = ApiSchema<'CorpusDocument'>;
type FirmIntelligenceCorpusParams = NonNullable<
  ApiOperation<'get_firm_knowledge_corpus_v1_admin_firm_knowledge_corpus_get'>['parameters']['query']
>;

export const firmIntelligenceApi = {
  /** Browse the source corpus behind Firm Intelligence, with provenance. */
  async getCorpus(params?: FirmIntelligenceCorpusParams): Promise<FirmIntelligenceCorpus> {
    return get<FirmIntelligenceCorpus>(
      '/admin/firm-knowledge/corpus',
      params as Record<string, unknown>,
    );
  },

  /** Read tenant firm-knowledge settings (auto-index, retention,
   *  discoverability). Admin/owner only. */
  async getSettings(): Promise<FirmIntelligenceSettings> {
    return get<FirmIntelligenceSettings>('/admin/firm-knowledge/settings');
  },

  /** Update tenant firm-knowledge settings. Admin/owner only. */
  async patchSettings(body: ApiSchema<'FirmKnowledgeSettingsPatch'>): Promise<FirmIntelligenceSettings> {
    return patch<FirmIntelligenceSettings>('/admin/firm-knowledge/settings', body);
  },
};

export default firmIntelligenceApi;
