import { download, get, post, getApiBaseUrl } from './client';
import type { ApiOperation, ApiSchema } from './contract';
import { streamTabular, type TabularStreamOptions } from '@/lib/streaming/sse';

export type TabularSummary = ApiSchema<'TabularSummary'>;
export type TabularList = ApiSchema<'TabularListResponse'>;
export type TabularGrid = ApiSchema<'TabularGridResponse'>;
export type TabularCell = ApiSchema<'TabularCellResponse'>;
export type TabularGridQuery = ApiSchema<'TabularGridQuery'>;
export type TabularListParams = NonNullable<ApiOperation<'list_tabular_v1_tabular_get'>['parameters']['query']>;

export const tabularApi = {
  list: (params: TabularListParams) => get<TabularList>('/tabular', params),
  get: (id: string, signal?: AbortSignal) => get<TabularSummary>(`/tabular/${id}`, undefined, { signal, dedupe: false }),
  grid: (id: string, params: { offset?: number; limit?: number; search?: string } = {}, signal?: AbortSignal) => get<TabularGrid>(`/tabular/${id}/grid`, params, { signal, dedupe: false }),
  queryGrid: (id: string, body: TabularGridQuery, signal?: AbortSignal) => post<TabularGrid>(`/tabular/${id}/grid/query`, body, { signal }),
  subscribe: (id: string, options: Omit<TabularStreamOptions, 'url' | 'tabularId'>) => streamTabular({
    ...options, tabularId: id, url: `${getApiBaseUrl()}/tabular/${encodeURIComponent(id)}/updates`,
  }),
  export: (id: string) => download(`/tabular/${id}/export`),
};
