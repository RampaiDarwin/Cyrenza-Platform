import { useState, useRef, useEffect, useCallback } from 'react';
import { useChatStore } from '@/stores';
import { findLastCheckpointHeading } from '@/lib/conversation/planMode';

// =============================================================================
// CHECKPOINT COMPOSER
// =============================================================================
//
// Replaces the standard `<AnimatedAIChat>` composer when an executing-phase
// turn halts at a `## CHECKPOINT` heading and the agent is waiting for the
// user to confirm or redirect (signalled by
// `awaiting_checkpoint_confirmation: true` on the last `message_delta`).
//
// Same visual container as the chat input (rounded-lg + bg-muted/90 + border
// + backdrop-blur-xl) so the transition reads as the input morphing rather
// than a different surface appearing. Keeps a textarea so the user can type
// a redirect / amendment; the Continue button sends "proceed" regardless of
// typed content, the Send button sends the typed content as a redirect.
// =============================================================================

interface CheckpointComposerProps {
  /**
   * The full assistant message text containing the checkpoint heading. Used
   * to extract the heading line for display ("Checkpoint — confirm prior
   * reviews match precedent set"), so the user has context for what they're
   * being asked to confirm.
   */
  assistantContent: string;
}

export function CheckpointComposer({ assistantContent }: CheckpointComposerProps) {
  const sendMessage = useChatStore((s) => s.sendMessage);
  const isSending = useChatStore((s) => s.isSending);
  const [redirectText, setRedirectText] = useState('');
  const inputRef = useRef<HTMLTextAreaElement>(null);

  // Auto-grow the textarea up to a sane cap so it doesn't blow out the
  // composer when the user pastes a paragraph of redirect.
  useEffect(() => {
    const el = inputRef.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${Math.min(el.scrollHeight, 240)}px`;
  }, [redirectText]);

  // Pull the heading line out of the assistant text for the context strip.
  const heading = findLastCheckpointHeading(assistantContent);
  // The agent typically emits `CHECKPOINT — <summary>`. Strip the leading
  // "CHECKPOINT" + dash so the strip reads "summary" without the redundant
  // label (which the small-caps "Checkpoint" prefix already provides).
  const summary = heading?.heading
    .replace(/^CHECKPOINT\s*[—\-:]\s*/i, '')
    .replace(/^CHECKPOINT\b/i, '')
    .trim();

  const trimmed = redirectText.trim();
  const hasText = trimmed.length > 0;

  const handleContinue = useCallback(() => {
    if (isSending) return;
    void sendMessage({ content: 'proceed' });
  }, [isSending, sendMessage]);

  const handleSend = useCallback(() => {
    if (isSending || !hasText) return;
    void sendMessage({ content: trimmed });
    setRedirectText('');
  }, [isSending, hasText, trimmed, sendMessage]);

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
      if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        if (hasText) {
          handleSend();
        } else {
          handleContinue();
        }
      }
    },
    [hasText, handleSend, handleContinue],
  );

  return (
    <div className="relative rounded-lg border bg-muted/90 backdrop-blur-xl border-border shadow-sm overflow-hidden">
      {/* Context strip — what the agent is waiting for */}
      <div className="flex items-baseline gap-2 px-4 pt-3 pb-1">
        <span className="text-[10px] font-normal tracking-[-0.025em] uppercase text-muted-foreground flex-shrink-0">
          Checkpoint
        </span>
        {summary && (
          <span className="text-xs font-normal tracking-[-0.025em] text-foreground line-clamp-1">
            {summary}
          </span>
        )}
      </div>

      <div className="border-t border-border/40 mx-3" />

      {/* Textarea — same shape as the chat input's textarea, so the user can
          type a redirect or just leave it blank and click Continue. */}
      <textarea
        ref={inputRef}
        value={redirectText}
        onChange={(e) => setRedirectText(e.target.value)}
        onKeyDown={handleKeyDown}
        placeholder="Continue, or type a redirect…"
        disabled={isSending}
        rows={1}
        className="w-full px-4 py-3 bg-transparent text-base font-normal tracking-[-0.025em] text-foreground placeholder:text-muted-foreground focus:outline-none resize-none leading-relaxed"
        style={{ minHeight: '44px', maxHeight: '240px' }}
      />

      {/* Action row */}
      <div className="flex items-center justify-end gap-2 px-3 py-2 border-t border-border/40">
        <button
          type="button"
          onClick={handleContinue}
          disabled={isSending}
          className={`inline-flex items-center px-3 py-1.5 text-xs font-normal tracking-[-0.025em] transition-colors disabled:opacity-50 disabled:cursor-not-allowed ${
            hasText
              ? 'border border-border text-foreground hover:bg-foreground/10'
              : 'bg-foreground text-background hover:bg-foreground/90'
          }`}
        >
          Continue
        </button>
        <button
          type="button"
          onClick={handleSend}
          disabled={isSending || !hasText}
          className={`inline-flex items-center px-3 py-1.5 text-xs font-normal tracking-[-0.025em] transition-colors disabled:opacity-50 disabled:cursor-not-allowed ${
            hasText
              ? 'bg-foreground text-background hover:bg-foreground/90'
              : 'border border-border text-muted-foreground'
          }`}
        >
          Send
        </button>
      </div>
    </div>
  );
}
