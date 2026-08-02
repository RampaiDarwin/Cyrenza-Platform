/**
 * Choice Picker — 2026-05-11
 *
 * Renders a structured-decision affordance when the backend fires a
 * `choice` SSE event. Replaces the prose-decision anti-pattern:
 * previously the model wrote "should I draft this as seller-protective
 * or balanced?" and the user typed a free-text answer the model had to
 * interpret. Now the BE emits a `choice` event with options; the FE
 * renders buttons; the user clicks; a structured answer flows back.
 *
 * Stop letting the model own flow.
 *
 * Placement: this component REPLACES the chat input area when a choice
 * is pending — it does not float as a separate card. Chrome mirrors
 * `CheckpointComposer` (the established pattern for input-area takeover):
 *   - `rounded-lg border bg-muted/90 backdrop-blur-xl border-border shadow-sm overflow-hidden`
 *   - 10px uppercase muted-foreground label ("Pick to continue")
 *   - border-t separator between sections
 *   - Buttons sit in the body; freeform escape hatch in the action row
 */

import React, { useState } from 'react';
import { Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface ChoiceOption {
  id: string;
  label: string;
  description?: string;
}

export interface PendingChoice {
  choice_id: string;
  prompt_text: string;
  options: ChoiceOption[];
  default_option_id?: string | null;
  allow_freeform?: boolean;
  timeout_seconds?: number | null;
}

interface ChoicePickerProps {
  choice: PendingChoice;
  /**
   * Called with the user's pick (option id). Returns a promise while
   * the resume stream starts; the parent shows a busy state.
   */
  onSelect: (optionId: string, freeformText?: string) => Promise<void> | void;
  disabled?: boolean;
  className?: string;
}

export const ChoicePicker: React.FC<ChoicePickerProps> = ({
  choice,
  onSelect,
  disabled = false,
  className,
}) => {
  const [busyId, setBusyId] = useState<string | null>(null);
  const [showFreeform, setShowFreeform] = useState(false);
  const [freeformText, setFreeformText] = useState('');

  const submit = async (id: string, text?: string) => {
    if (disabled || busyId) return;
    setBusyId(id);
    try {
      await onSelect(id, text);
    } finally {
      setBusyId(null);
    }
  };

  const anyBusy = busyId !== null || disabled;

  return (
    <div
      className={cn(
        'relative rounded-lg border bg-muted/90 backdrop-blur-xl border-border shadow-sm overflow-hidden',
        className,
      )}
      data-choice-id={choice.choice_id}
    >
      {/* Header — matches CheckpointComposer's context strip */}
      <div className="flex items-baseline gap-2 px-4 pt-3 pb-1">
        <span className="text-[10px] font-normal tracking-[-0.025em] uppercase text-muted-foreground flex-shrink-0">
          Pick to continue
        </span>
        <span className="text-sm font-normal tracking-[-0.025em] text-foreground line-clamp-1">
          {choice.prompt_text}
        </span>
      </div>

      <div className="border-t border-border/40 mx-3" />

      {/* Options grid — sits where CheckpointComposer puts its textarea.
          Hover + keyboard focus use the workspace's canonical
          `bg-accent / text-accent-foreground` highlight idiom (matches
          dropdown menu items, vault rows, history list entries). The
          isDefault flag is a soft "recommended" hint via border tone —
          it does NOT pre-select; the user always commits the click. */}
      <div className="px-3 py-3">
        <div className="grid gap-2">
          {choice.options.map((opt) => {
            const isDefault = choice.default_option_id === opt.id;
            const isBusy = busyId === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                disabled={anyBusy}
                onClick={() => submit(opt.id)}
                className={cn(
                  'flex flex-col items-start gap-0.5 px-3 py-2 text-left rounded-md',
                  'border text-sm font-normal tracking-[-0.025em] text-foreground',
                  'transition-colors outline-none',
                  'hover:bg-accent hover:text-accent-foreground',
                  'focus-visible:bg-accent focus-visible:text-accent-foreground',
                  isDefault ? 'border-foreground/40 bg-foreground/5' : 'border-border',
                  anyBusy && !isBusy && 'opacity-50 cursor-not-allowed',
                )}
              >
                <span className="flex items-center gap-1.5 w-full">
                  {isBusy && (
                    <Loader2
                      className="w-3 h-3 animate-spin flex-shrink-0"
                      aria-hidden="true"
                    />
                  )}
                  <span className="font-medium">{opt.label}</span>
                  {isDefault && (
                    <span className="ml-auto text-[10px] uppercase tracking-[-0.025em] text-muted-foreground">
                      recommended
                    </span>
                  )}
                </span>
                {opt.description && (
                  <span className="text-xs font-normal tracking-[-0.025em] text-muted-foreground leading-snug">
                    {opt.description}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Freeform textarea (when expanded) */}
        {choice.allow_freeform && showFreeform && (
          <div className="mt-3 space-y-2">
            <textarea
              value={freeformText}
              onChange={(e) => setFreeformText(e.target.value)}
              disabled={anyBusy}
              placeholder="Type your decision…"
              rows={2}
              className="w-full px-3 py-2 bg-background border border-border rounded-md text-sm font-normal tracking-[-0.025em] text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-foreground/40 resize-y"
            />
          </div>
        )}
      </div>

      {/* Action row — matches CheckpointComposer's bottom action bar */}
      {choice.allow_freeform && (
        <div className="flex items-center justify-between gap-2 px-3 py-2 border-t border-border/40">
          {!showFreeform ? (
            <button
              type="button"
              disabled={anyBusy}
              onClick={() => setShowFreeform(true)}
              className="text-xs font-normal tracking-[-0.025em] text-muted-foreground hover:text-foreground transition-colors disabled:opacity-50"
            >
              None of these — type a different answer
            </button>
          ) : (
            <>
              <button
                type="button"
                disabled={anyBusy}
                onClick={() => {
                  setShowFreeform(false);
                  setFreeformText('');
                }}
                className="text-xs font-normal tracking-[-0.025em] text-muted-foreground hover:text-foreground transition-colors disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={anyBusy || !freeformText.trim()}
                onClick={() => submit('__freeform__', freeformText.trim())}
                className={cn(
                  'inline-flex items-center px-3 py-1.5 text-xs font-normal tracking-[-0.025em] transition-colors disabled:opacity-50 disabled:cursor-not-allowed',
                  freeformText.trim()
                    ? 'bg-foreground text-background hover:bg-foreground/90'
                    : 'border border-border text-muted-foreground',
                )}
              >
                Send
              </button>
            </>
          )}
        </div>
      )}
    </div>
  );
};
