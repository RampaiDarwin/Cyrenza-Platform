import { get, patch, post } from './client';
import type { ApiSchema } from './contract';

export type DealIntakeStatus =
  | 'draft'
  | 'receiving'
  | 'processing'
  | 'needs_user_input'
  | 'ready_for_confirmation'
  | 'confirming'
  | 'confirmed'
  | 'failed'
  | 'cancelled';

export type DealIntake = ApiSchema<'DealIntakeResponse'>;
export type DealIntakeFile = ApiSchema<'DealIntakeFileResponse'>;
export type DealIntakeDetail = ApiSchema<'DealIntakeDetailResponse'>;
export type DealIntakeList = ApiSchema<'DealIntakeListResponse'>;
export type DealIntakeProposal = ApiSchema<'DealIntakeProposalResponse'>;
export type DealIntakeCreate = ApiSchema<'DealIntakeCreate'>;
export type DealIntakeFileCreate = ApiSchema<'DealIntakeFileCreate'>;
export type DealIntakeFileUpdate = ApiSchema<'DealIntakeFileUpdate'>;
export type DealIntakeConnectedImport = ApiSchema<'DealIntakeConnectedImport'>;
export type DealIntakeConfirmation = ApiSchema<'DealIntakeConfirmationResponse'>;
export type DealIntakeConfirm = ApiSchema<'DealIntakeConfirm'>;

export const dealIntakeApi = {
  list: (workspaceId: string, status?: DealIntakeStatus, limit = 50) =>
    get<DealIntakeList>('/deal-intakes', {
      workspace_id: workspaceId,
      ...(status ? { status } : {}),
      limit,
    }),

  create: (body: DealIntakeCreate) => post<DealIntakeDetail>('/deal-intakes', body),

  get: (intakeId: string) => get<DealIntakeDetail>(`/deal-intakes/${intakeId}`),

  attachFile: (
    intakeId: string,
    body: DealIntakeFileCreate,
  ) => post<DealIntakeDetail>(`/deal-intakes/${intakeId}/files`, body),

  updateFile: (
    intakeId: string,
    intakeFileId: string,
    body: DealIntakeFileUpdate,
  ) => patch<DealIntakeDetail>(`/deal-intakes/${intakeId}/files/${intakeFileId}`, body),

  prepare: (intakeId: string, proposal: DealIntakeProposal) =>
    post<DealIntakeDetail>(`/deal-intakes/${intakeId}/prepare`, { proposal }),

  confirm: (intakeId: string, body: DealIntakeConfirm = {}) =>
    post<DealIntakeConfirmation>(
      `/deal-intakes/${intakeId}/confirm`,
      body,
    ),

  cancel: (intakeId: string, body: DealIntakeConfirm = {}) =>
    post<DealIntakeDetail>(`/deal-intakes/${intakeId}/cancel`, body),

  importConnected: (
    intakeId: string,
    body: DealIntakeConnectedImport,
  ) => post<DealIntakeDetail>(`/deal-intakes/${intakeId}/connected-imports`, body),

  getEventsUrl: (intakeId: string, after = 0) => {
    const query = after > 0 ? `?after=${after}` : '';
    return `/api/backend/v1/deal-intakes/${encodeURIComponent(intakeId)}/events${query}`;
  },
};
