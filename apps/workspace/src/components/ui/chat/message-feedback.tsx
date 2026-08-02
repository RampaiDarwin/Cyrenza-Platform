/**
 * MessageFeedback — Thumbs up/down on assistant messages.
 * Thumbs down opens a text input for correction/reason.
 */

import React, { useState, useCallback } from 'react';
import { X } from 'lucide-react';
import { ThumbsUp, ThumbsDown } from '@phosphor-icons/react';
import { cn } from '@/lib/utils';
import { chatApi } from '@/lib/api/chat';

interface MessageFeedbackProps {
  conversationId: string;
  messageId: string;
  className?: string;
}

export const MessageFeedback: React.FC<MessageFeedbackProps> = ({
  conversationId,
  messageId,
  className,
}) => {
  const [feedback, setFeedback] = useState<'thumbs_up' | 'thumbs_down' | null>(null);
  const [showInput, setShowInput] = useState(false);
  const [text, setText] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const submit = useCallback(async (type: 'thumbs_up' | 'thumbs_down', correctionText?: string) => {
    try {
      await chatApi.submitFeedback(conversationId, messageId, {
        feedback_type: type,
        text: correctionText || undefined,
      });
      setSubmitted(true);
    } catch {
      // Silent — feedback is non-critical
    }
  }, [conversationId, messageId]);

  const handleThumbsUp = () => {
    if (submitted) return;
    setFeedback('thumbs_up');
    setShowInput(false);
    submit('thumbs_up');
  };

  const handleThumbsDown = () => {
    if (submitted) return;
    setFeedback('thumbs_down');
    setShowInput(true);
  };

  const handleSubmitCorrection = () => {
    submit('thumbs_down', text);
    setShowInput(false);
  };

  if (submitted && !showInput) {
    return (
      <div className={cn('flex items-center gap-1', className)}>
        {feedback === 'thumbs_up' && <ThumbsUp size={16} weight="regular" className="text-foreground" />}
        {feedback === 'thumbs_down' && <ThumbsDown size={16} weight="regular" className="text-foreground" />}
      </div>
    );
  }

  return (
    <div className={cn('', className)}>
      {/* Thumbs buttons */}
      <div className="flex items-center gap-1">
        <button
          onClick={handleThumbsUp}
          className={cn(
            'w-7 h-7 flex items-center justify-center rounded-md transition-colors',
            feedback === 'thumbs_up'
              ? 'text-foreground bg-muted'
              : 'text-foreground/70 hover:text-foreground hover:bg-muted'
          )}
        >
          <ThumbsUp size={18} weight="regular" />
        </button>
        <button
          onClick={handleThumbsDown}
          className={cn(
            'w-7 h-7 flex items-center justify-center rounded-md transition-colors',
            feedback === 'thumbs_down'
              ? 'text-foreground bg-muted'
              : 'text-foreground/70 hover:text-foreground hover:bg-muted'
          )}
        >
          <ThumbsDown size={18} weight="regular" />
        </button>
      </div>

      {/* Correction input — shows on thumbs down */}
      {showInput && (
        <div className="mt-2 flex items-start gap-2">
          <input
            autoFocus
            value={text}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                handleSubmitCorrection();
              }
              if (e.key === 'Escape') {
                setShowInput(false);
                submit('thumbs_down');
              }
            }}
            placeholder="What was wrong?"
            className="flex-1 px-2 py-1 text-xs font-normal tracking-[-0.025em] bg-background border border-border text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-foreground/30"
          />
          <button
            onClick={handleSubmitCorrection}
            className="px-2 py-1 text-xs font-normal tracking-[-0.025em] bg-foreground text-background hover:opacity-90 transition-colors"
          >
            Submit
          </button>
          <button
            onClick={() => {
              setShowInput(false);
              submit('thumbs_down');
            }}
            className="p-1 text-muted-foreground hover:text-foreground transition-colors"
          >
            <X className="w-3 h-3" />
          </button>
        </div>
      )}
    </div>
  );
};
