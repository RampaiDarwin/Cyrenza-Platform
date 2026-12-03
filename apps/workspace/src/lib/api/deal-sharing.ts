import { del, get, put } from './client';
import type { ApiSchema } from './contract';

export type DealSharing = ApiSchema<'DealSharingResponse'>;
export type DealShare = ApiSchema<'DealShareResponse'>;
export const dealSharingApi = {
  get: (id: string, q?: string) => get<DealSharing>(`/deals/${id}/sharing`, q ? { q } : undefined),
  share: (id: string, request: ApiSchema<'DealShareRequest'>) => put<DealShare>(`/deals/${id}/sharing`, request, { skipRetry: true }),
  revoke: (id: string, userId: string) => del<void>(`/deals/${id}/sharing/${userId}`, { skipRetry: true }),
};
