// ─────────────────────────────────────────────────────────────
// Cyrenza Admin – Onboarding Service
// ─────────────────────────────────────────────────────────────

import { apiClient } from '@/lib/api';
import { ENDPOINTS } from '@/config/api';
import type { OnboardingPipelineResponse } from '@/types/api';

export const onboardingService = {
  /** Get onboarding pipeline metrics */
  async getPipeline() {
    const { data } = await apiClient.get<OnboardingPipelineResponse>(
      ENDPOINTS.onboardingPipeline,
    );
    return data;
  },
};
