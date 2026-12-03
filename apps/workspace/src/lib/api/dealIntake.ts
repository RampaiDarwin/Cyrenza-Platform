import { get, post } from './client';
import type { ApiSchema } from './contract';

export type DealIntake = ApiSchema<'DealIntakeResponse'>;
export type DealIntakeFile = ApiSchema<'DealIntakeFileResponse'>;
export type DealIntakeDetail = ApiSchema<'DealIntakeDetailResponse'>;
export type DealIntakeConfirmation = ApiSchema<'DealIntakeConfirmationResponse'>;
export type DealIntakeConfirm = ApiSchema<'DealIntakeConfirm'>;

export const dealIntakeApi = {
  get: (intakeId: string) => get<DealIntakeDetail>(`/deal-intakes/${intakeId}`),

  confirm: (intakeId: string, body: DealIntakeConfirm = {}) =>
    post<DealIntakeConfirmation>(
      `/deal-intakes/${intakeId}/confirm`,
      body,
    ),

  cancel: (intakeId: string, body: DealIntakeConfirm = {}) =>
    post<DealIntakeDetail>(`/deal-intakes/${intakeId}/cancel`, body),

};
