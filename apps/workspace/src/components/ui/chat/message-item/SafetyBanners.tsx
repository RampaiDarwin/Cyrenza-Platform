/**
 * SafetyBanners — renders the safety-warning chips that appear above
 * an assistant message. Same shape live (from streaming state) and
 * persisted (from msg.metadata.safety_warnings); the parent picks the
 * source and passes the resolved list as a single prop.
 *
 * Extracted from Session.tsx 2026-05-10 (Tier 2D #1 — lowest-risk
 * extraction in the MessageItem split).
 */

import React from 'react';
import { SafetyBanner } from '@/components/ui/chat/safety-banner';
import type { SafetyWarning } from '@/stores/chat/types';

export interface SafetyBannersProps {
  warnings: SafetyWarning[];
}

export const SafetyBanners = React.memo(function SafetyBanners({
  warnings,
}: SafetyBannersProps) {
  if (!warnings || warnings.length === 0) return null;
  return (
    <>
      {warnings.map((w, i) => (
        <SafetyBanner key={`safety-${i}`} warning={w} />
      ))}
    </>
  );
});
