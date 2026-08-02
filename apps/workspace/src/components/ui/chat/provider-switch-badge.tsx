/**
 * Provider Switch Badge
 *
 * Small info pill rendered above a message body when the backend failed over
 * from the primary LLM provider to a backup during generation. Data comes
 * from the `provider_switch` SSE event (live) or `msg.metadata.provider_switch`
 * (persisted history).
 */

import { Info } from 'lucide-react';
import type { ProviderSwitchNotice } from '@/stores/chat/types';

interface ProviderSwitchBadgeProps {
  notice: ProviderSwitchNotice;
}

export function ProviderSwitchBadge({ notice }: ProviderSwitchBadgeProps) {
  return (
    <div className="mb-2">
      <span
        className="inline-flex items-center gap-1.5 px-2 py-0.5 text-[11px] font-normal tracking-[-0.025em] text-blue-700 dark:text-blue-300 bg-blue-50 dark:bg-blue-950/40 rounded-sm"
        title={notice.reason || `Failover from ${notice.from_provider} to ${notice.to_provider}`}
      >
        <Info className="h-3 w-3" aria-hidden="true" />
        Switched to backup model ({notice.to_model})
      </span>
    </div>
  );
}
