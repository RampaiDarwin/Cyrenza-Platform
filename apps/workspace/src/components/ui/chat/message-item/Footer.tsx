/** Necessary completion failures and review requests; no mandatory Flags panel. */

import React from 'react';
import { MessageFooter } from '@/components/ui/chat/message-footer';
import type { Message } from '@/stores/chat/types';

export interface FooterProps {
  msg: Message;
  /** True when the surrounding turn is actively streaming. */
  isLiveTurn: boolean;
}

export const Footer = React.memo(function Footer({
  msg,
  isLiveTurn,
}: FooterProps) {
  return (
    <>

      {/* Message footer — visible after stream completes. */}
      {!isLiveTurn && msg.status === 'sent' && (
        <MessageFooter
          finishReason={msg.metadata?.finish_reason ?? msg.metadata?.stop_reason}
        />
      )}
    </>
  );
});
