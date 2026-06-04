/**
 * Cyrenza Onboarding API
 *
 * First-run cold-start state for the workspace "Get started" checklist.
 * Backend: /v1/org/onboarding (admin/owner-gated). State lives in
 * TenantRow.settings.onboarding.
 */

import { get, patch } from './client';

export interface OnboardingState {
  dismissed: boolean;
  enabled_industries: string[];
}

export const onboardingApi = {
  /** Current cold-start state. Throws (403) for non-admin callers. */
  async get(): Promise<OnboardingState> {
    return get<OnboardingState>('/org/onboarding');
  },

  /** Dismiss the checklist (firm-wide). */
  async dismiss(): Promise<{ dismissed: boolean }> {
    return patch<{ dismissed: boolean }>('/org/onboarding', { dismissed: true });
  },
};
