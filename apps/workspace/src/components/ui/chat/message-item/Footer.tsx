/**
 * Footer — the bottom-of-message strip:
 *   1. ``Flags: ...`` cover note (always present on completed messages,
 *      hidden only on the actively-streaming one).
 *   2. ``MessageFooter`` chip-row with model / token / duration metadata
 *      (visible after stream completes).
 *   3. ``MessageFeedback`` thumbs-up/down with reason inputs.
 *
 * Extracted from Session.tsx 2026-05-10 (Tier 2D #6).
 */

import React from 'react';
import { FlagsLine } from '@/components/ui/chat/flags-line';
import { MessageFooter } from '@/components/ui/chat/message-footer';
import { MessageFeedback } from '@/components/ui/chat/message-feedback';
import {
  ChatReviewBadge,
  type ChatReviewVerdict,
} from '@/components/ui/chat/chat-review-badge';
import { useChatStore } from '@/stores/chat/chatStore';
import type { Message } from '@/stores/chat/types';

export interface FooterProps {
  msg: Message;
  /** Resolved agent display name (live or persisted). */
  agentName: string | undefined;
  /** Parsed `Flags: ...` items extracted from the message body. The
   *  parser returns `null` when no Flags line was present; FlagsLine
   *  itself handles the null case. */
  flags: string[] | null;
  /** True when the surrounding turn is actively streaming. Hides the cover
   *  note + footer/feedback while the message is still being drafted. */
  isLiveTurn: boolean;
}

export const Footer = React.memo(function Footer({
  msg,
  agentName,
  flags,
  isLiveTurn,
}: FooterProps) {
  // 2026-05-12 — sendMessage handle for the ChatReviewBadge's
  // Regenerate-with-feedback CTA. The badge passes the formatted
  // reviewer-feedback string; we wrap it into a new user turn so
  // the model addresses each flagged issue. Uses the existing chat
  // flow — no special endpoint, no admin path; the user is in
  // control.
  const sendMessageAction = useChatStore((s) => s.sendMessage);

  const handleRegenerate = React.useCallback(
    (feedback: string) => {
      if (!feedback) return;
      void sendMessageAction({
        content: feedback,
        conversation_id: msg.conversation_id,
      });
    },
    [sendMessageAction, msg.conversation_id],
  );

  return (
    <>
      {/* Cover note — single italic line with `Flags: …` from the agent.
          Stable presence is itself a trust signal; renders the empty case
          ("Flags: none.") explicitly. Hidden only on the actively streaming
          message — past messages always show it. */}
      {!isLiveTurn && <FlagsLine flags={flags} />}

      {/* Chat-path reviewer badge — Gate 9. Renders only when the BE
          chat reviewer flagged the response (review_status='failed').
          The verdict is written server-side to MessageRow.metadata_
          and is visible on conversation reload. Wording is informative,
          not alarmist — see ChatReviewBadge component for the labels.
          The Regenerate CTA sends a new user turn with the verdict's
          feedback as guidance. */}
      {!isLiveTurn && msg.status === 'sent' && (
        <ChatReviewBadge
          verdict={
            (msg.metadata as { chat_review?: ChatReviewVerdict } | undefined)
              ?.chat_review
          }
          onRegenerate={handleRegenerate}
        />
      )}

      {/* Message footer + feedback — visible after stream completes. */}
      {!isLiveTurn && msg.status === 'sent' && (
        <>
          <MessageFooter
            agentName={agentName}
            model={msg.metadata?.model}
            outputTokens={
              msg.metadata?.token_breakdown?.output_tokens
              ?? (msg.metadata as { usage?: { output_tokens?: number } })?.usage?.output_tokens
              ?? msg.metadata?.tokens_used
            }
            durationMs={
              msg.metadata?.token_breakdown?.duration_ms
              ?? (msg.metadata as { usage?: { duration_ms?: number } })?.usage?.duration_ms
              ?? msg.metadata?.duration_ms
            }
            finishReason={msg.metadata?.finish_reason ?? msg.metadata?.stop_reason}
          />
          <MessageFeedback
            conversationId={msg.conversation_id}
            messageId={msg.message_id}
            className="mt-2"
          />
        </>
      )}
    </>
  );
});
