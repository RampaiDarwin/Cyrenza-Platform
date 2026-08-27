import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { BriefcaseBusiness, Check, ChevronDown } from 'lucide-react';

import { AnimatedAIChat, type ChatMessageWithContext } from '@/components/ui/chat/chat-input';
import type { Deal } from '@/lib/api/cre';
import { cn } from '@/lib/utils';

interface HomeComposerProps {
  deals: Deal[];
  selectedDealId: string;
  onDealChange: (dealId: string) => void;
  onMessage: (message: string) => void;
  onMessageWithContext: (data: ChatMessageWithContext) => void;
  isStreaming: boolean;
  onStop: () => void;
  isThinking: boolean;
  currentThought: string | null;
  droppedFiles: File[];
  onDroppedFilesConsumed: () => void;
  disabled: boolean;
  creationIntent?: boolean;
  compact?: boolean;
}

/**
 * The Home composer is one visual unit with two independent controls:
 * the Deal picker forms the rear context layer and the chat input sits above it.
 */
export function HomeComposer({
  deals,
  selectedDealId,
  onDealChange,
  onMessage,
  onMessageWithContext,
  isStreaming,
  onStop,
  isThinking,
  currentThought,
  droppedFiles,
  onDroppedFilesConsumed,
  disabled,
  creationIntent = false,
  compact = false,
}: HomeComposerProps) {
  const selectedDeal = deals.find((deal) => deal.deal_id === selectedDealId);
  const [showDealMenu, setShowDealMenu] = useState(false);
  const dealMenuRef = useRef<HTMLDivElement>(null);
  const dealPopoverRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!showDealMenu) return;

    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as Node;
      if (
        dealMenuRef.current &&
        !dealMenuRef.current.contains(target) &&
        !dealPopoverRef.current?.contains(target)
      ) {
        setShowDealMenu(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [showDealMenu]);

  const selectDeal = (dealId: string) => {
    onDealChange(dealId);
    setShowDealMenu(false);
  };

  return (
    <div className="relative w-full pt-12">
      <div
        className="absolute top-0 z-0 rounded-2xl"
        style={{ left: 4, right: 4, backgroundColor: 'hsl(var(--desk-bg))' }}
      >
        <div ref={dealMenuRef} className="relative">
          <button
            type="button"
            aria-label="Select a Deal"
            aria-haspopup="menu"
            aria-expanded={showDealMenu}
            disabled={creationIntent}
            onClick={() => setShowDealMenu((open) => !open)}
            className={cn(
              'ui-control-copy flex h-16 w-full items-center gap-2 rounded-2xl px-4 pb-4 text-left outline-none transition-colors',
              'hover:text-foreground focus-visible:outline-none',
              selectedDeal ? 'text-foreground' : 'text-muted-foreground',
            )}
          >
            <BriefcaseBusiness className="h-3.5 w-3.5 shrink-0 text-muted-foreground" />
            <span className="max-w-[18rem] truncate">{creationIntent ? 'New Deal' : selectedDeal?.name || 'New instruction'}</span>
            <ChevronDown
              className={cn(
                'h-3.5 w-3.5 shrink-0 text-muted-foreground transition-transform duration-200',
                showDealMenu && 'rotate-180',
                creationIntent && 'hidden',
              )}
            />
          </button>
        </div>
      </div>

      <div className="relative z-10">
        <AnimatedAIChat
          compact
          fullWidthCompact
          landing={!compact}
          showFileUpload
          onMessage={onMessage}
          onMessageWithContext={onMessageWithContext}
          isStreaming={isStreaming}
          onStop={onStop}
          isThinking={isThinking}
          currentThought={currentThought}
          droppedFiles={droppedFiles}
          onDroppedFilesConsumed={onDroppedFilesConsumed}
          disabled={disabled}
          placeholder={creationIntent ? 'Describe the Deal and what Cyrenza should do…' : 'Give Cyrenza an instruction…'}
          roundSendButton
          className="rounded-xl border-border/70 bg-[hsl(var(--composer-bg))] shadow-sm"
        />
      </div>

      <AnimatePresence>
        {showDealMenu && !creationIntent && (
          <motion.div
            ref={dealPopoverRef}
            initial={{ opacity: 0, y: -5, scaleY: 0.96 }}
            animate={{ opacity: 1, y: 0, scaleY: 1 }}
            exit={{ opacity: 0, y: -3, scaleY: 0.98 }}
            transition={{ duration: 0.15, ease: [0.22, 1, 0.36, 1] }}
            style={{ transformOrigin: 'top' }}
            role="menu"
            aria-label="Select a Deal"
            className="absolute left-4 top-12 z-20 max-h-64 w-64 overflow-y-auto rounded-lg border border-border bg-popover p-1 text-popover-foreground shadow-lg"
          >
            <button
              type="button"
              role="menuitem"
              onClick={() => selectDeal('none')}
              className="ui-control-copy flex h-9 w-full items-center gap-2 rounded-md px-2 text-left text-foreground transition-colors hover:bg-muted"
            >
              <BriefcaseBusiness className="h-3.5 w-3.5 shrink-0 text-muted-foreground" />
              <span className="min-w-0 flex-1 truncate">New instruction</span>
              {!selectedDeal && <Check className="h-3.5 w-3.5 shrink-0" />}
            </button>

            {deals.map((deal) => (
              <button
                key={deal.deal_id}
                type="button"
                role="menuitem"
                onClick={() => selectDeal(deal.deal_id)}
                className="ui-control-copy flex h-9 w-full items-center gap-2 rounded-md px-2 text-left text-foreground transition-colors hover:bg-muted"
              >
                <BriefcaseBusiness className="h-3.5 w-3.5 shrink-0 text-muted-foreground" />
                <span className="min-w-0 flex-1 truncate">{deal.name}</span>
                {selectedDealId === deal.deal_id && <Check className="h-3.5 w-3.5 shrink-0" />}
              </button>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
