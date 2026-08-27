import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { PanelRight } from 'lucide-react';

import { Tooltip } from '@/components/ui/overlay/tooltip';
import type { AssistantDealContext } from '@/lib/experience';
import { useChatStore } from '@/stores';
import { Session } from './Session';

interface AIChatSidePeekProps {
  isOpen: boolean;
  onClose: () => void;
  onTurnComplete?: () => void;
  assistantContext?: AssistantDealContext | null;
  docked?: boolean;
}

const MIN_WIDTH = 360;
const MAX_WIDTH = 720;
const DEFAULT_WIDTH = 440;

function contextKey(context: AssistantDealContext | null | undefined): string {
  if (!context?.deal_id) return 'unbound';
  return JSON.stringify({
    deal_id: context.deal_id,
    professional_context: context.professional_context ?? null,
  });
}

/**
 * The existing in-workspace shell for Cyrenza. SidePeek hosts the same
 * conversation surface as Home while leaving the professional's current work
 * visible; it is not a second or reduced assistant.
 */
export const AIChatSidePeek: React.FC<AIChatSidePeekProps> = ({
  isOpen,
  onClose,
  onTurnComplete,
  assistantContext = null,
  docked = true,
}) => {
  const [panelWidth, setPanelWidth] = useState(DEFAULT_WIDTH);
  const [isResizing, setIsResizing] = useState(false);
  const [conversationIndexReady, setConversationIndexReady] = useState(false);
  const temporaryContextRef = useRef<string | null>(null);

  const conversations = useChatStore((state) => state.conversations);
  const currentConversationId = useChatStore((state) => state.currentConversationId);
  const selectConversation = useChatStore((state) => state.selectConversation);
  const createConversation = useChatStore((state) => state.createConversation);
  const fetchConversations = useChatStore((state) => state.fetchConversations);
  const isStreaming = useChatStore((state) => state.streaming.isStreaming);
  const wasStreamingRef = useRef(false);
  const requestedContextKey = useMemo(() => contextKey(assistantContext), [assistantContext]);

  useEffect(() => {
    if (wasStreamingRef.current && !isStreaming) onTurnComplete?.();
    wasStreamingRef.current = isStreaming;
  }, [isStreaming, onTurnComplete]);

  useEffect(() => {
    if (!isOpen || conversationIndexReady) return;
    let cancelled = false;
    void fetchConversations(100).finally(() => {
      if (!cancelled) setConversationIndexReady(true);
    });
    return () => {
      cancelled = true;
    };
  }, [conversationIndexReady, fetchConversations, isOpen]);

  useEffect(() => {
    if (!isOpen || !conversationIndexReady) return;

    const currentConversation = currentConversationId
      ? conversations.get(currentConversationId)
      : undefined;
    const currentContextKey = currentConversation
      ? contextKey({
          deal_id: currentConversation.deal_id ?? '',
          professional_context: currentConversation.active_professional_context ?? null,
        })
      : null;

    if (currentContextKey === requestedContextKey) return;
    if (
      currentConversationId?.startsWith('temp-')
      && temporaryContextRef.current === requestedContextKey
    ) return;

    const matchingConversation = [...conversations.values()]
      .filter((conversation) => contextKey({
        deal_id: conversation.deal_id ?? '',
        professional_context: conversation.active_professional_context ?? null,
      }) === requestedContextKey)
      .sort((left, right) => Date.parse(right.updated_at) - Date.parse(left.updated_at))[0];

    if (matchingConversation) {
      temporaryContextRef.current = null;
      selectConversation(matchingConversation.id);
      return;
    }

    temporaryContextRef.current = requestedContextKey;
    createConversation();
  }, [
    conversations,
    conversationIndexReady,
    createConversation,
    currentConversationId,
    isOpen,
    requestedContextKey,
    selectConversation,
  ]);

  const handleResizeStart = (event: React.MouseEvent) => {
    event.preventDefault();
    setIsResizing(true);
    const startX = event.clientX;
    const startWidth = panelWidth;
    let frameId: number | null = null;
    let pendingWidth = startWidth;

    const handleMouseMove = (moveEvent: MouseEvent) => {
      const nextWidth = startWidth + startX - moveEvent.clientX;
      pendingWidth = Math.min(MAX_WIDTH, Math.max(MIN_WIDTH, nextWidth));
      if (frameId !== null) return;
      frameId = window.requestAnimationFrame(() => {
        frameId = null;
        setPanelWidth(pendingWidth);
      });
    };
    const handleMouseUp = () => {
      if (frameId !== null) window.cancelAnimationFrame(frameId);
      setPanelWidth(pendingWidth);
      setIsResizing(false);
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
    };

    document.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseup', handleMouseUp);
  };

  return (
    <AnimatePresence initial={false}>
      {isOpen && (
        <motion.aside
          aria-label="Cyrenza assistant"
          initial={docked
            ? { opacity: 0, x: 12, width: 0, minWidth: 0, marginLeft: 0, borderWidth: 0 }
            : { opacity: 0, x: 12 }}
          animate={docked
            ? { opacity: 1, x: 0, width: panelWidth, minWidth: Math.min(panelWidth, MIN_WIDTH), marginLeft: 10, borderWidth: 1 }
            : { opacity: 1, x: 0 }}
          exit={docked
            ? { opacity: 0, x: 12, width: 0, minWidth: 0, marginLeft: 0, borderWidth: 0 }
            : { opacity: 0, x: 12 }}
          transition={isResizing
            ? { duration: 0 }
            : { duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
          className={docked
            ? 'relative z-40 flex h-full flex-none flex-col overflow-hidden rounded-lg border border-border bg-background'
            : 'fixed inset-y-2.5 right-2.5 z-50 flex max-w-[calc(100vw-1.25rem)] flex-col overflow-hidden rounded-lg border border-border bg-background shadow-xl'}
          style={docked ? undefined : { width: panelWidth, minWidth: Math.min(panelWidth, MIN_WIDTH) }}
        >
          <div
            aria-hidden="true"
            onMouseDown={handleResizeStart}
            className="group absolute inset-y-0 left-0 z-10 w-3 cursor-ew-resize"
          >
            <div className={`absolute inset-y-0 left-0 w-px transition-colors ${isResizing ? 'bg-muted-foreground' : 'group-hover:bg-muted-foreground/60'}`} />
          </div>

          <div className="flex h-[52px] shrink-0 items-center justify-end px-4">
            <Tooltip content="Close Cyrenza" position="bottom-end">
              <button
                type="button"
                aria-label="Close Cyrenza"
                onClick={onClose}
                className="ui-control-copy flex h-8 w-8 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
              >
                <PanelRight className="h-4 w-4" />
              </button>
            </Tooltip>
          </div>

          <div className="min-h-0 flex-1">
            <Session initialAssistantContext={assistantContext} compact />
          </div>
        </motion.aside>
      )}
    </AnimatePresence>
  );
};
