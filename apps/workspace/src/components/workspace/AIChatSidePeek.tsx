import React, { useState, useRef, useCallback, useMemo, useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';

import { PanelRightClose, FileText, ExternalLink } from 'lucide-react';
import { AnimatedAIChat, type ChatMessageWithContext } from '@/components/ui/chat/chat-input';
import { Tooltip } from '@/components/ui/overlay/tooltip';
import { useChatStore } from '@/stores';
import { chatApi } from '@/lib/api/chat';
import type { Message } from '@/stores/chat/types';

interface FolderContext {
  folderId: string;
  folderName: string;
  folderPath: string;
  fileCount: number;
  view: 'review' | 'files';
}

interface AIChatSidePeekProps {
  isOpen: boolean;
  onClose: () => void;
  onFloatingChange?: (isFloating: boolean) => void;
  onWidthChange?: (width: number) => void;
  /** When true, renders inline (no fixed positioning) */
  embedded?: boolean;
  /** When true, renders as a sibling canvas on the workspace desk. */
  docked?: boolean;
  /** Folder context for Review View chat */
  folderContext?: FolderContext;
  /** Deal context when Cyrenza is opened from a Deal. */
  dealId?: string | null;
  /** Evidence handed in by a product empty state. */
  initialFiles?: File[];
  onInitialFilesConsumed?: () => void;
}

const MIN_WIDTH = 320;
const MAX_WIDTH = 800;
const DEFAULT_WIDTH = 400;

export const AIChatSidePeek: React.FC<AIChatSidePeekProps> = ({
  isOpen,
  onClose,
  onWidthChange,
  embedded,
  docked,
  folderContext,
  dealId,
  initialFiles,
  onInitialFilesConsumed,
}) => {
  const [panelWidth, setPanelWidth] = useState(DEFAULT_WIDTH);
  const [isResizing, setIsResizing] = useState(false);
  const panelRef = useRef<HTMLDivElement>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Conversation persistence — per folder (via localStorage) or ephemeral
  const storageKey = folderContext
    ? `review_conv_${folderContext.folderId}`
    : dealId
      ? `deal_conv_${dealId}`
      : null;

  const [sidePeekConversationId, setSidePeekConversationId] = useState<string | null>(() => {
    if (storageKey && typeof window !== 'undefined') {
      return localStorage.getItem(storageKey);
    }
    return null;
  });

  useEffect(() => {
    setSidePeekConversationId(
      storageKey && typeof window !== 'undefined'
        ? localStorage.getItem(storageKey)
        : null,
    );
  }, [storageKey]);

  // Chat store state — read messages by our own conversation ID
  const messagesByConversation = useChatStore((state) => state.messagesByConversation);
  const streaming = useChatStore((state) => state.streaming);
  const sendMessageAction = useChatStore((state) => state.sendMessage);
  const createConversation = useChatStore((state) => state.createConversation);

  // Get messages for side peek's own conversation
  const messages = useMemo(() => {
    if (!sidePeekConversationId) return [];
    return messagesByConversation.get(sidePeekConversationId) || [];
  }, [sidePeekConversationId, messagesByConversation]);

  const isStreaming = streaming.isStreaming;

  // Persist conversation ID for folder context
  useEffect(() => {
    if (storageKey && sidePeekConversationId) {
      localStorage.setItem(storageKey, sidePeekConversationId);
    }
  }, [storageKey, sidePeekConversationId]);

  // Notify parent of width changes
  useEffect(() => {
    onWidthChange?.(panelWidth);
  }, [panelWidth, onWidthChange]);

  // Notify parent of initial width when opened
  useEffect(() => {
    if (isOpen) {
      onWidthChange?.(panelWidth);
    }
  }, [isOpen, panelWidth, onWidthChange]);

  // Auto-scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, streaming.streamedContent]);

  // Handle drag resize
  const handleMouseDown = useCallback((e: React.MouseEvent) => {
    e.preventDefault();
    setIsResizing(true);

    const startX = e.clientX;
    const startWidth = panelWidth;

    const handleMouseMove = (moveEvent: MouseEvent) => {
      const deltaX = startX - moveEvent.clientX;
      const newWidth = Math.min(MAX_WIDTH, Math.max(MIN_WIDTH, startWidth + deltaX));
      setPanelWidth(newWidth);
    };

    const handleMouseUp = () => {
      setIsResizing(false);
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
    };

    document.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseup', handleMouseUp);
  }, [panelWidth]);

  // Handle when user sends a message — use side peek's own conversation
  const handleAIMessage = useCallback(async ({ message, context: messageContext }: ChatMessageWithContext) => {
    let convId = sidePeekConversationId;

    // Create a new conversation for the side peek if needed
    if (!convId) {
      convId = createConversation();
      setSidePeekConversationId(convId);
    }

    // Build context for review view — tells the agent which folder and view mode
    const context = folderContext
      ? {
          ...messageContext,
          vault_folder_ids: Array.from(new Set([
            ...(messageContext?.vault_folder_ids || []),
            folderContext.folderId,
          ])),
        }
      : messageContext;

    await sendMessageAction({
      content: message,
      conversation_id: convId,
      context,
      deal_id: dealId || undefined,
      // context_envelope is passed as metadata — the API layer forwards it
      metadata: folderContext ? {
        context_envelope: {
          folder_id: folderContext.folderId,
          folder_name: folderContext.folderName,
          file_count: folderContext.fileCount,
          view: folderContext.view,
        },
      } : undefined,
    } as any);
  }, [sidePeekConversationId, sendMessageAction, createConversation, folderContext, dealId]);

  const reviewPlaceholder = folderContext?.view === 'review'
    ? 'Tell Cyrenza what to extract from these documents...'
    : 'Ask Cyrenza...';

  return (
    <AnimatePresence initial={false}>
      {isOpen && (
          <motion.div
            ref={panelRef}
            style={embedded
              ? undefined
              : docked
                ? { width: panelWidth, minWidth: panelWidth }
                : {
                    width: panelWidth,
                    maxWidth: 'calc(100vw - 20px)',
                    top: 10,
                    right: 10,
                    bottom: 10,
                  }}
            initial={embedded ? false : { opacity: 0, x: 12 }}
            animate={{ opacity: 1, x: 0 }}
            exit={embedded ? undefined : { opacity: 0, x: 12 }}
            transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
            className={embedded
              ? 'flex flex-col h-full'
              : docked
                ? 'relative z-40 flex h-full flex-none flex-col overflow-hidden rounded-lg border border-border bg-background'
                : 'fixed z-40 flex flex-col overflow-hidden rounded-lg border border-border bg-background'
            }
          >
            {/* Resize Handle — only in fixed mode */}
            {!embedded && (
              <div
                onMouseDown={handleMouseDown}
                className="absolute left-0 top-0 bottom-0 w-3 cursor-ew-resize z-10 group"
              >
                <div className={`absolute left-0 top-0 bottom-0 w-1 transition-colors ${
                  isResizing
                    ? 'bg-muted'
                    : 'group-hover:bg-muted-foreground'
                }`} />
              </div>
            )}

            {/* Quiet sidepeek control — no duplicate title or divider. */}
            {!embedded && (
              <div className="flex h-[52px] flex-shrink-0 items-center justify-end px-4">
                <Tooltip content="Close sidepeek" position="bottom-end">
                  <button
                    type="button"
                    aria-label="Close sidepeek"
                    onClick={onClose}
                    className="flex h-8 w-8 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
                  >
                    <PanelRightClose className="h-4 w-4" />
                  </button>
                </Tooltip>
              </div>
            )}

            {/* Content */}
            <div className="flex-1 flex flex-col min-h-0">
              {messages.length > 0 ? (
                /* Messages View */
                <div className="h-full flex flex-col">
                  {/* Messages Area */}
                  <div className="flex-1 min-h-0 overflow-y-auto px-4 py-4 space-y-4">
                    {messages.map((msg: Message, idx: number) => (
                      <div key={`${msg.message_id}-${idx}`}>
                        {msg.role === 'user' ? (
                          <p className="text-sm font-normal tracking-[-0.025em] text-muted-foreground">
                            {msg.content}
                          </p>
                        ) : (
                          <p className="text-sm font-normal tracking-[-0.025em] whitespace-pre-wrap text-foreground">
                            {msg.content}
                          </p>
                        )}
                      </div>
                    ))}

                    {/* Reasoning indicator */}
                    {streaming.reasoning.isStreaming && (
                      <div className="flex items-center gap-2 text-muted-foreground">
                        <div className="flex gap-1">
                          <span className="w-1.5 h-1.5 bg-muted-foreground rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></span>
                          <span className="w-1.5 h-1.5 bg-muted-foreground rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></span>
                          <span className="w-1.5 h-1.5 bg-muted-foreground rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></span>
                        </div>
                        <span className="text-xs italic">Reasoning...</span>
                      </div>
                    )}

                    {/* Outputs */}
                    {streaming.artifacts.map((artifact) => (
                      <div key={artifact.artifact_id} className="flex items-center gap-2 p-2 rounded bg-card">
                        <FileText className="w-4 h-4 text-muted-foreground" />
                        <span className="text-sm font-normal tracking-[-0.025em] flex-1 text-foreground">
                          {artifact.title}
                        </span>
                        <ExternalLink className="w-3 h-3 text-muted-foreground" />
                      </div>
                    ))}

                    <div ref={messagesEndRef} />
                  </div>

                  {/* Chat Input */}
                  <div className="flex-shrink-0 p-4">
                    <AnimatedAIChat
                      compact={true}
                      showFileUpload={true}
                      hideEmployeeSelector={true}
                      onMessageWithContext={handleAIMessage}
                      placeholder={folderContext ? 'Ask about the selected documents...' : 'Continue with Cyrenza...'}
                      disabled={isStreaming}
                      droppedFiles={initialFiles}
                      onDroppedFilesConsumed={onInitialFilesConsumed}
                      className="!bg-background border-border"
                    />
                  </div>
                </div>
              ) : (
                /* Initial Chat Interface — chat input at bottom, panel stays gray */
                <div className="h-full flex flex-col justify-end p-4">
                  <AnimatedAIChat
                    compact={true}
                    showFileUpload={true}
                    hideEmployeeSelector={true}
                    onMessageWithContext={handleAIMessage}
                    placeholder={reviewPlaceholder}
                    droppedFiles={initialFiles}
                    onDroppedFilesConsumed={onInitialFilesConsumed}
                    className="!bg-background border-border"
                  />
                </div>
              )}
            </div>
          </motion.div>
      )}
    </AnimatePresence>
  );
};
