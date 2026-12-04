import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { SidebarSimple as PanelRight } from '@phosphor-icons/react';

import { Tooltip } from '@/components/ui/overlay/tooltip';
import type { AssistantDealContext } from '@/lib/experience';
import { useAuthStore, useChatStore } from '@/stores';
import { resolveAssistantConversation } from '@/lib/experience/conversation-resolution';
import { assistantContextKey } from '@/lib/experience/assistant-context';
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
  const [contextReady, setContextReady] = useState('');
  const [contextError, setContextError] = useState<string | null>(null);
  const [retry, setRetry] = useState(0);
  const resolved = useRef<{ key: string; conversationId: string | null } | null>(null);
  const workspaceId = useAuthStore((state) => state.currentWorkspaceId);
  const currentConversationId = useChatStore((state) => state.currentConversationId);
  const isStreaming = useChatStore((state) => state.streaming.isStreaming);
  const requestedContextKey = assistantContextKey(assistantContext);
  const dealId = assistantContext?.deal_id ?? undefined;
  const collectionId = assistantContext?.collection_id ?? undefined;
  const tableId = assistantContext?.tabular_context?.tabular_id;
  const preferredConversationId = assistantContext?.conversation_id || (tableId && typeof window !== 'undefined'
    ? new URLSearchParams(window.location.search).get('conversation')
    : null);
  const requestedKey = JSON.stringify([workspaceId, requestedContextKey, preferredConversationId]);
  const wasStreamingRef = useRef(false);

  useEffect(() => {
    if (wasStreamingRef.current && !isStreaming) onTurnComplete?.();
    wasStreamingRef.current = isStreaming;
  }, [isStreaming, onTurnComplete]);

  useEffect(() => {
    if (!isOpen || !workspaceId) return;
    const state = useChatStore.getState();
    const current = currentConversationId ? state.conversations.get(currentConversationId) : undefined;
    const matchingCurrent = current && assistantContextKey({
      deal_id: current.deal_id,
      collection_id: current.collection_id,
      tabular_context: current.tabular_id ? { tabular_id: current.tabular_id } : null,
    }) === requestedContextKey;
    if ((matchingCurrent && (!preferredConversationId || preferredConversationId === currentConversationId))
      || (resolved.current?.key === requestedKey
      && (resolved.current.conversationId === currentConversationId || isStreaming))) {
      resolved.current = { key: requestedKey, conversationId: currentConversationId };
      setContextReady(requestedKey);
      return;
    }
    // Opening a general panel is not an instruction to replace the current
    // interaction with whichever conversation happens to be most recent.
    if (!tableId && !dealId && !collectionId && !preferredConversationId) {
      setContextReady(requestedKey);
      resolved.current = { key: requestedKey, conversationId: currentConversationId };
      return;
    }
    if (isStreaming) return;
    let cancelled = false;
    setContextError(null);
    setContextReady('');
    const restore = resolveAssistantConversation(workspaceId, assistantContext || {}, preferredConversationId);
    void restore.then((found) => {
      if (cancelled || useAuthStore.getState().currentWorkspaceId !== workspaceId) return;
      const store = useChatStore.getState();
      let id: string;
      if (found) {
        id = found.id;
        const conversations = new Map(store.conversations);
        conversations.set(found.id, {
          ...found, messages: conversations.get(found.id)?.messages ?? [], is_pinned: found.is_pinned ?? false,
          metadata: { ...conversations.get(found.id)?.metadata, total_messages: found.message_count },
        });
        useChatStore.setState({ conversations });
        resolved.current = { key: requestedKey, conversationId: id };
        if (store.currentConversationId !== id) store.selectConversation(id);
        else void store.fetchMessages(id);
      } else {
        // Keep the unsent draft; do not allocate a new one on each cell click.
        id = currentConversationId?.startsWith('temp-') && !resolved.current
          ? currentConversationId : store.createConversation(undefined, { collection_id: collectionId, deal_id: dealId });
        resolved.current = { key: requestedKey, conversationId: id };
      }
      setContextReady(requestedKey);
    }).catch((error) => {
      if (!cancelled) setContextError(error instanceof Error ? error.message : 'Could not restore this conversation.');
    });
    return () => { cancelled = true; };
  }, [isOpen, workspaceId, requestedKey, requestedContextKey, dealId, collectionId, tableId, preferredConversationId, currentConversationId, isStreaming, retry, assistantContext]);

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
            ? { opacity: 1, x: 0, width: panelWidth, minWidth: 0, marginLeft: 10, borderWidth: 1 }
            : { opacity: 1, x: 0 }}
          exit={docked
            ? { opacity: 0, x: 12, width: 0, minWidth: 0, marginLeft: 0, borderWidth: 0 }
            : { opacity: 0, x: 12 }}
          transition={isResizing
            ? { duration: 0 }
            : { duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
          className={`workspace-sidepeek ${docked ? 'workspace-sidepeek--docked' : 'workspace-sidepeek--floating'}`}
        >
          {docked && <div
            aria-hidden="true"
            onMouseDown={handleResizeStart}
            className="group absolute inset-y-0 left-0 z-10 w-3 cursor-ew-resize"
          >
            <div className={`absolute inset-y-0 left-0 w-px transition-colors ${isResizing ? 'bg-muted-foreground' : 'group-hover:bg-muted-foreground/60'}`} />
          </div>}

          <div className="workspace-sidepeek-header">
            <span />
            <Tooltip content="Close Cyrenza" position="bottom-end">
              <button
                type="button"
                aria-label="Close Cyrenza"
                onClick={onClose}
                className="ui-control-copy workspace-sidepeek-control"
              >
                <PanelRight mirrored className="h-4 w-4" />
              </button>
            </Tooltip>
          </div>

          <div className="min-h-0 flex-1">
            {contextReady === requestedKey ? <Session initialAssistantContext={assistantContext} isActive={isOpen} compact /> : (
              <div className="p-4 text-sm text-muted-foreground" role={contextError ? 'alert' : 'status'}>
                {contextError || 'Restoring conversation…'}
                {contextError && <button type="button" onClick={() => setRetry((value) => value + 1)} className="ml-2 underline">Try again</button>}
              </div>
            )}
          </div>
        </motion.aside>
      )}
    </AnimatePresence>
  );
};
