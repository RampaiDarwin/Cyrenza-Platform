import { useState, useEffect, useRef, useCallback } from 'react';
import { ChevronDown } from 'lucide-react';
import { StreamingText } from '@/components/ui/feedback/streaming-text';
import { useChatStore } from '@/stores';

// =============================================================================
// PROPOSED PLAN CARD
// =============================================================================
//
// Renders inline INSIDE the assistant message bubble in place of the standard
// markdown body when the message text contains `## PROPOSED PLAN`. Container
// shape matches the chat input (rounded-lg + bg-muted/90 + backdrop-blur-xl
// + border) so the plan reads as a sibling surface to the composer rather
// than a heavier card.
//
// Header is always visible (label + chevron); body collapses below. Default
// state is expanded — collapsed only when the user has explicitly closed it
// or when the plan is no longer actionable (`isActive === false`).
// =============================================================================

interface PlanCardProps {
  /** Full message content; may contain a preamble before `## PROPOSED PLAN`. */
  markdown: string;
  /** True while content is still streaming in. */
  isStreaming: boolean;
  /**
   * True when this plan can still be acted on. Set to `false` for plan cards
   * that appear earlier in a conversation (the user has already moved past
   * them) — buttons render as disabled.
   */
  isActive: boolean;
  /**
   * Dev-only seam used by `app/dev/plancard/page.tsx` to demo the
   * "Approved · HH:MM" inactive-state badge without a real backend
   * round-trip. Production callers should not set this — the
   * timestamp is captured internally when the user clicks Approve.
   */
  previewApprovedAt?: string;
}

const SUMMARY_OBJECTIVE_RE = /\*\*Objective:\*\*\s*([^\n]+)/i;
// Strip the leading `## PROPOSED PLAN` heading from the body — the
// disclosure header already renders the label, so showing it again
// inside the body is a stacked-heading bug.
const LEADING_PROPOSED_PLAN_RE = /^(?:\s*#{1,6}\s*PROPOSED\s+PLAN\s*\n+)+/i;

export function PlanCard({
  markdown,
  isStreaming,
  isActive,
  previewApprovedAt,
}: PlanCardProps) {
  const [expanded, setExpanded] = useState(true);
  // Auto-collapse when the plan moves out of the active position. Don't
  // override an explicit user toggle.
  const userToggledRef = useRef(false);
  useEffect(() => {
    if (!userToggledRef.current && !isActive && !isStreaming) {
      setExpanded(false);
    }
  }, [isActive, isStreaming]);

  // Pull the objective bullet out of the plan body so we can show it next to
  // the title even when the body is collapsed.
  const objectiveMatch = markdown.match(SUMMARY_OBJECTIVE_RE);
  const objective = objectiveMatch?.[1]?.trim();
  const bodyMarkdown = markdown.replace(LEADING_PROPOSED_PLAN_RE, '');

  return (
    <div className="relative rounded-lg border bg-muted/90 backdrop-blur-xl border-border shadow-sm overflow-hidden">
      {/* Header — always visible */}
      <button
        type="button"
        onClick={() => {
          userToggledRef.current = true;
          setExpanded((prev) => !prev);
        }}
        className="w-full flex items-center gap-2.5 px-4 py-3 text-left hover:bg-foreground/5 transition-colors"
      >
        <div className="flex-1 min-w-0">
          <p className="text-xs font-normal tracking-[-0.025em] uppercase text-muted-foreground">
            Proposed plan
          </p>
          {objective && !expanded && (
            <p className="text-sm font-normal tracking-[-0.025em] text-foreground truncate mt-0.5">
              {objective}
            </p>
          )}
        </div>
        {isStreaming && (
          <span
            aria-label="Plan is streaming"
            title="Plan is streaming"
            className="inline-block w-1.5 h-1.5 rounded-full bg-foreground/50 animate-pulse"
          />
        )}
        <ChevronDown
          className={`w-3.5 h-3.5 text-muted-foreground transition-transform flex-shrink-0 ${
            expanded ? 'rotate-180' : ''
          }`}
        />
      </button>

      {/* Body */}
      {expanded && (
        <>
          <div className="border-t border-border/60" />
          <div className="px-4 pt-3 pb-4">
            <div className="text-sm font-normal tracking-[-0.025em] leading-relaxed text-foreground">
              <StreamingText content={bodyMarkdown} isStreaming={false} />
            </div>
          </div>
        </>
      )}

      {/* Action row — always visible so the user can act without expanding */}
      <div className="border-t border-border/60 px-3 py-2.5 flex items-center gap-2">
        <PlanActions
          isActive={isActive}
          markdown={markdown}
          previewApprovedAt={previewApprovedAt}
        />
      </div>
    </div>
  );
}

// =============================================================================
// ACTION ROW
// =============================================================================
//
// Approve plan / Revise / Skip / Reject — wired directly into the chat store.
//
// Visual model: Stripe / Linear approval-card pattern. Primary action +
// secondary action on the left, tertiary text links right-aligned.
// Click "Revise" → an inline textarea opens in place of the buttons with
// "What should we change?" — Send/Cancel below. This keeps the revision
// decision in one surface instead of bouncing the user out to the composer
// (the previous pattern, which lost context).
//
// State machine:
//   idle              → buttons visible
//   revising          → textarea visible, buttons hidden
//   approving         → button shows "Approving…", then briefly "Approved"
//   inactive          → action row replaced by "Approved · 12:42" badge
//
// Keyboard:
//   ⌘↵  approve (idle state) / send revision (revising state)
//   R    open revise (idle state)
//   Esc  cancel revise (revising state)
//
// No icons by design — text-only buttons + animated text states.
// =============================================================================

type ActionState = 'idle' | 'revising' | 'approving' | 'approved' | 'sending_revision';

function PlanActions({
  isActive,
  markdown: _markdown,
  previewApprovedAt,
}: {
  isActive: boolean;
  markdown: string;
  previewApprovedAt?: string;
}) {
  const sendMessage = useChatStore((s) => s.sendMessage);
  const messagesByConversation = useChatStore((s) => s.messagesByConversation);
  const currentConversationId = useChatStore((s) => s.currentConversationId);
  const isSending = useChatStore((s) => s.isSending);

  const [state, setState] = useState<ActionState>('idle');
  const [revisionText, setRevisionText] = useState('');
  const revisionRef = useRef<HTMLTextAreaElement>(null);
  const approvedAtRef = useRef<string | null>(previewApprovedAt ?? null);

  const baseDisabled = !isActive || isSending;

  // ---------------------------------------------------------------------------
  // Action handlers.
  // ---------------------------------------------------------------------------

  const handleApprove = useCallback(async () => {
    if (baseDisabled || state !== 'idle') return;
    // Stamp the approval time BEFORE the await — the parent may flip
    // isActive=false the moment sendMessage resolves, and the inactive
    // branch reads this ref to render "Approved · HH:MM" instead of
    // "Plan revised". Without this we flash from "Approving…" straight
    // to "Plan revised" and the success state never registers.
    approvedAtRef.current = new Date().toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
    });
    setState('approving');
    try {
      await sendMessage({ content: 'proceed' });
      setState('approved');
    } catch {
      approvedAtRef.current = null;
      setState('idle');
    }
  }, [baseDisabled, state, sendMessage]);

  const handleOpenRevise = useCallback(() => {
    if (baseDisabled || state !== 'idle') return;
    setState('revising');
    // Wait for the textarea to mount, then focus.
    setTimeout(() => revisionRef.current?.focus(), 0);
  }, [baseDisabled, state]);

  const handleCancelRevise = useCallback(() => {
    setRevisionText('');
    setState('idle');
  }, []);

  const handleSendRevision = useCallback(async () => {
    const trimmed = revisionText.trim();
    if (!trimmed || baseDisabled || state !== 'revising') return;
    setState('sending_revision');
    try {
      // Backend's mid-execution amendment detector recognises "Actually, …"
      // patterns as a revision signal and re-enters planning. We keep the
      // "Actually, " prefix for that match + append the user's text.
      await sendMessage({ content: `Actually, ${trimmed}` });
      setRevisionText('');
      // Parent will flip isActive=false → we re-render into the inactive
      // collapsed badge. No "revised" success state needed; the new plan
      // taking over IS the success state.
    } catch {
      setState('revising');
    }
  }, [baseDisabled, revisionText, state, sendMessage]);

  const handleSkipPlan = useCallback(() => {
    if (baseDisabled || state !== 'idle' || !currentConversationId) return;
    const messages = messagesByConversation.get(currentConversationId) ?? [];
    const lastUser = [...messages].reverse().find((m) => m.role === 'user');
    if (!lastUser?.content) return;
    void sendMessage({ content: lastUser.content, skip_planning: true });
  }, [
    baseDisabled,
    state,
    currentConversationId,
    messagesByConversation,
    sendMessage,
  ]);

  const handleReject = useCallback(() => {
    if (baseDisabled || state !== 'idle') return;
    // Explicit cancel — the agent responds conversationally and the plan
    // doesn't run. Different from Skip (which still runs the original
    // request, just without plan-mode).
    void sendMessage({
      content: "Cancel this plan — I don't want to proceed with this request.",
    });
  }, [baseDisabled, state, sendMessage]);

  // ---------------------------------------------------------------------------
  // Keyboard shortcuts.
  // ---------------------------------------------------------------------------

  useEffect(() => {
    if (!isActive) return;
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const inEditable =
        target?.tagName === 'INPUT' ||
        target?.isContentEditable ||
        (target?.tagName === 'TEXTAREA' && target !== revisionRef.current);
      if (inEditable) return;

      // ⌘↵ → approve (idle) or send revision (revising)
      if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
        if (state === 'idle') {
          e.preventDefault();
          void handleApprove();
        } else if (state === 'revising' && revisionText.trim()) {
          e.preventDefault();
          void handleSendRevision();
        }
        return;
      }
      // R → open revise (idle only; not inside the revise textarea)
      if (
        state === 'idle' &&
        !e.metaKey &&
        !e.ctrlKey &&
        !e.altKey &&
        e.key.toLowerCase() === 'r' &&
        target !== revisionRef.current
      ) {
        e.preventDefault();
        handleOpenRevise();
        return;
      }
      // Esc → cancel revise
      if (e.key === 'Escape' && state === 'revising') {
        e.preventDefault();
        handleCancelRevise();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [
    isActive,
    state,
    revisionText,
    handleApprove,
    handleSendRevision,
    handleOpenRevise,
    handleCancelRevise,
  ]);

  // ---------------------------------------------------------------------------
  // Render branches.
  // ---------------------------------------------------------------------------

  // Inactive — plan has moved past. Show a quiet status badge instead of
  // disabled-but-still-visible buttons. Three signals we can read locally:
  //   1. approvedAt (prop or ref) → this card was approved here (success)
  //   2. revisionText drafted    → the user was mid-revise when isActive
  //                                flipped (their revision shipped)
  //   3. otherwise               → a new plan replaced this one
  // We can't tell "skipped" or "rejected" from inside the card; the
  // calling conversation owns that signal. "Plan revised" is the most
  // common honest default. The previewApprovedAt prop wins over the ref
  // so the dev preview page can flip into the approved state at runtime.
  if (!isActive) {
    const approvedAt = previewApprovedAt ?? approvedAtRef.current;
    const label = approvedAt ? `Approved · ${approvedAt}` : 'Plan revised';
    return (
      <span className="text-[11px] font-normal tracking-[-0.025em] text-muted-foreground/70 px-1">
        {label}
      </span>
    );
  }

  // Revising — buttons disappear; inline textarea takes their place.
  if (state === 'revising' || state === 'sending_revision') {
    const sending = state === 'sending_revision';
    const canSend = revisionText.trim().length > 0 && !sending;
    return (
      <div className="w-full flex flex-col gap-2 py-1">
        <textarea
          ref={revisionRef}
          value={revisionText}
          onChange={(e) => setRevisionText(e.target.value)}
          disabled={sending}
          placeholder="What should we change?"
          rows={2}
          className="w-full px-3 py-2 bg-background border border-border rounded-md text-sm font-normal tracking-[-0.025em] text-foreground placeholder:text-muted-foreground focus:outline-none focus-visible:ring-2 focus-visible:ring-foreground/20 focus-visible:border-foreground/40 resize-y disabled:opacity-60"
          onKeyDown={(e) => {
            if ((e.metaKey || e.ctrlKey) && e.key === 'Enter' && canSend) {
              e.preventDefault();
              void handleSendRevision();
            }
          }}
        />
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleSendRevision}
            disabled={!canSend}
            aria-live="polite"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-normal tracking-[-0.025em] transition-colors bg-foreground text-background hover:bg-foreground/90 disabled:opacity-50 disabled:cursor-not-allowed focus:outline-none focus-visible:ring-2 focus-visible:ring-foreground/30"
          >
            <span>{sending ? 'Sending…' : 'Send revision'}</span>
            {!sending && (
              <kbd className="hidden sm:inline-flex items-center text-[10px] font-normal tracking-[-0.025em] text-background/60 border border-background/30 rounded px-1 py-0">
                ⌘↵
              </kbd>
            )}
          </button>
          <button
            type="button"
            onClick={handleCancelRevise}
            disabled={sending}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-normal tracking-[-0.025em] border border-border text-foreground hover:bg-foreground/10 transition-colors disabled:opacity-50 disabled:cursor-not-allowed focus:outline-none focus-visible:ring-2 focus-visible:ring-foreground/20"
          >
            <span>Cancel</span>
            <kbd className="hidden sm:inline-flex items-center text-[10px] font-normal tracking-[-0.025em] text-muted-foreground border border-border/60 rounded px-1 py-0">
              Esc
            </kbd>
          </button>
        </div>
      </div>
    );
  }

  // Idle / approving — primary action row.
  const approving = state === 'approving';
  const approved = state === 'approved';
  const primaryLabel = approved
    ? 'Approved'
    : approving
      ? 'Approving…'
      : 'Approve plan';

  return (
    <>
      <button
        type="button"
        onClick={handleApprove}
        disabled={baseDisabled || approving || approved}
        aria-live="polite"
        className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-normal tracking-[-0.025em] transition-all bg-foreground text-background hover:bg-foreground/90 disabled:opacity-50 disabled:cursor-not-allowed min-w-[108px] justify-center focus:outline-none focus-visible:ring-2 focus-visible:ring-foreground/30"
        title="Approve plan (⌘↵)"
      >
        <span>{primaryLabel}</span>
        {!approving && !approved && (
          <kbd className="hidden sm:inline-flex items-center text-[10px] font-normal tracking-[-0.025em] text-background/60 border border-background/30 rounded px-1 py-0">
            ⌘↵
          </kbd>
        )}
      </button>
      <button
        type="button"
        onClick={handleOpenRevise}
        disabled={baseDisabled || approving || approved}
        className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-normal tracking-[-0.025em] border border-border text-foreground hover:bg-foreground/10 transition-colors disabled:opacity-50 disabled:cursor-not-allowed focus:outline-none focus-visible:ring-2 focus-visible:ring-foreground/20"
        title="Revise plan (R)"
      >
        <span>Revise</span>
        <kbd className="hidden sm:inline-flex items-center text-[10px] font-normal tracking-[-0.025em] text-muted-foreground border border-border/60 rounded px-1 py-0">
          R
        </kbd>
      </button>
      <div className="ml-auto flex items-center gap-1.5">
        <button
          type="button"
          onClick={handleSkipPlan}
          disabled={baseDisabled || approving || approved}
          className="text-[11px] py-1.5 font-normal tracking-[-0.025em] text-muted-foreground hover:text-foreground transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          title="Run without plan-mode"
        >
          Skip
        </button>
        <span
          className="text-[11px] text-muted-foreground/30 leading-none"
          aria-hidden="true"
        >
          │
        </span>
        <button
          type="button"
          onClick={handleReject}
          disabled={baseDisabled || approving || approved}
          className="text-[11px] py-1.5 font-normal tracking-[-0.025em] text-muted-foreground hover:text-foreground transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          title="Cancel this plan"
        >
          Reject
        </button>
      </div>
    </>
  );
}
