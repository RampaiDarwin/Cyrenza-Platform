// ─────────────────────────────────────────────────────────────
// Cyrenza Admin – Onboarding Service
// ─────────────────────────────────────────────────────────────

import { apiClient } from '@/lib/api';
import { ENDPOINTS } from '@/config/api';
import type { OnboardingPipeline } from '@/types/api';

export const onboardingService = {
  /** Get onboarding pipeline */
  async getPipeline() {
    const { data } = await apiClient.get<OnboardingPipeline>(
      ENDPOINTS.onboardingPipeline,
    );
    return data;
  },
};
