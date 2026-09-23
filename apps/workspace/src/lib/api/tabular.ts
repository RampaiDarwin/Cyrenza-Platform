import { del, download, get, patch, post } from './client';
import type { ApiOperation, ApiSchema } from './contract';

export type TabularSummary = ApiSchema<'TabularSummary'>;
export type TabularList = ApiSchema<'TabularListResponse'>;
export type TabularGrid = ApiSchema<'TabularGridResponse'>;
export type TabularColumn = ApiSchema<'TabularColumnResponse'>;
export type TabularRow = ApiSchema<'TabularRowResponse'>;
export type TabularCell = ApiSchema<'TabularCellResponse'>;
export type TabularComment = ApiSchema<'TabularCommentResponse'>;
export type TabularPosition = ApiSchema<'TabularSchedulePosition'>;
export type TabularChange = ApiSchema<'TabularChangeResponse'>;
export type TabularGridQuery = ApiSchema<'TabularGridQuery'>;
export type TabularListParams = NonNullable<ApiOperation<'list_tabular_v1_tabular_get'>['parameters']['query']>;

export const tabularApi = {
  list: (params: TabularListParams) => get<TabularList>('/tabular', params),
  get: (id: string) => get<TabularSummary>(`/tabular/${id}`),
  update: (id: string, body: ApiSchema<'TabularPatch'>) => patch<TabularSummary>(`/tabular/${id}`, body),
  archive: (id: string) => del<void>(`/tabular/${id}`),
  grid: (id: string, params: { offset?: number; limit?: number; search?: string } = {}) => get<TabularGrid>(`/tabular/${id}/grid`, params),
  queryGrid: (id: string, body: TabularGridQuery) => post<TabularGrid>(`/tabular/${id}/grid/query`, body),
  addColumn: (id: string, body: ApiSchema<'TabularColumnCreate'>) => post<TabularColumn>(`/tabular/${id}/columns`, body),
  updateColumn: (id: string, columnId: string, body: ApiSchema<'TabularColumnPatch'>) => patch<TabularColumn>(`/tabular/${id}/columns/${columnId}`, body),
  removeColumn: (id: string, columnId: string) => del<void>(`/tabular/${id}/columns/${columnId}`),
  addRow: (id: string, body: ApiSchema<'TabularSubjectCreate'>) => post<TabularRow>(`/tabular/${id}/rows`, body),
  updateRow: (id: string, rowId: string, body: ApiSchema<'TabularRowPatch'>) => patch<TabularRow>(`/tabular/${id}/rows/${rowId}`, body),
  removeRow: (id: string, rowId: string) => del<void>(`/tabular/${id}/rows/${rowId}`),
  updateCell: (id: string, cellId: string, body: ApiSchema<'TabularCellPatch'>) => patch<TabularCell>(`/tabular/${id}/cells/${cellId}`, body),
  cellRevisions: (id: string, cellId: string) => get<ApiSchema<'TabularCellRevisionResponse'>[]>(`/tabular/${id}/cells/${cellId}/revisions`),
  applyChange: (id: string, body: ApiSchema<'TabularChangeRequest'>) => post<TabularChange>(`/tabular/${id}/changes`, body),
  syncEvidence: (id: string) => post<TabularChange>(`/tabular/${id}/sync-evidence`),
  comments: (id: string, status: 'open' | 'resolved' | 'all' = 'all') => get<TabularComment[]>(`/tabular/${id}/comments`, { status }),
  addComment: (id: string, body: ApiSchema<'TabularCommentCreate'>) => post<TabularComment>(`/tabular/${id}/comments`, body),
  resolveComment: (id: string, commentId: string) => post<TabularComment>(`/tabular/${id}/comments/${commentId}/resolve`),
  position: (id: string) => get<TabularPosition>(`/tabular/${id}/position`),
  accept: (id: string, body: ApiSchema<'TabularScheduleAcceptance'>) => post<TabularPosition>(`/tabular/${id}/acceptance`, body),
  export: (id: string) => download(`/tabular/${id}/export`),
};
