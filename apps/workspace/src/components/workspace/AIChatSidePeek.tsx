import React, { useState, useRef, useCallback, useMemo, useEffect } from 'react';

import { X, Loader2, CheckCircle, AlertCircle, FileText, ExternalLink } from 'lucide-react';
import { AnimatedAIChat } from '@/components/ui/chat/chat-input';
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
  /** Folder context for Review View chat */
  folderContext?: FolderContext;
}

const MIN_WIDTH = 320;
const MAX_WIDTH = 800;
const DEFAULT_WIDTH = 400;

export const AIChatSidePeek: React.FC<AIChatSidePeekProps> = ({ isOpen, onClose, onWidthChange, embedded, folderContext }) => {
  const [panelWidth, setPanelWidth] = useState(DEFAULT_WIDTH);
  const [isResizing, setIsResizing] = useState(false);
  const panelRef = useRef<HTMLDivElement>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Conversation persistence — per folder (via localStorage) or ephemeral
  const storageKey = folderContext ? `review_conv_${folderContext.folderId}` : null;

  const [sidePeekConversationId, setSidePeekConversationId] = useState<string | null>(() => {
    if (storageKey && typeof window !== 'undefined') {
      return localStorage.getItem(storageKey);
    }
    return null;
  });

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

  // Reset conversation when panel closes (only for non-folder contexts)
  useEffect(() => {
    if (!isOpen && !folderContext) {
      setSidePeekConversationId(null);
    }
  }, [isOpen, folderContext]);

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
  const handleAIMessage = useCallback(async (message: string) => {
    let convId = sidePeekConversationId;

    // Create a new conversation for the side peek if needed
    if (!convId) {
      convId = createConversation();
      setSidePeekConversationId(convId);
    }

    // Build context for review view — tells the agent which folder and view mode
    const context = folderContext ? {
      vault_folder_paths: [folderContext.folderPath],
    } : undefined;

    await sendMessageAction({
      content: message,
      conversation_id: convId,
      context,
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
  }, [sidePeekConversationId, sendMessageAction, createConversation, folderContext]);

  const reviewPlaceholder = folderContext?.view === 'review'
    ? 'Tell the agent what to extract from these documents...'
    : 'Ask Cy anything...';

  return (
    <>
      {isOpen && (
        <>
          {/* Panel — fixed or embedded */}
          <div
            ref={panelRef}
            style={embedded ? undefined : { width: panelWidth }}
            className={embedded
              ? 'flex flex-col h-full'
              : 'fixed top-[51px] bottom-0 right-0 z-40 flex flex-col bg-muted/30 border-l border-border'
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

            {/* Controls — close button at top of panel */}
            {!embedded && (
              <div className="flex items-center justify-end px-4 py-2 flex-shrink-0">
                <button
                  onClick={onClose}
                  className="w-7 h-7 flex items-center justify-center rounded-md transition-colors hover:bg-accent"
                >
                  <X className="w-4 h-4 text-muted-foreground" />
                </button>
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
                          <p className="text-sm font-normal tracking-[-0.07em] text-muted-foreground">
                            {msg.content}
                          </p>
                        ) : (
                          <p className="text-sm font-normal tracking-[-0.07em] whitespace-pre-wrap text-foreground">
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

                    {/* Tool calls */}
                    {streaming.toolCalls.map((tool) => (
                      <div key={tool.tool_id} className="flex items-center gap-2 text-xs text-muted-foreground">
                        {tool.status === 'running' ? (
                          <Loader2 className="w-3 h-3 animate-spin" />
                        ) : tool.status === 'completed' ? (
                          <CheckCircle className="w-3 h-3 text-green-500" />
                        ) : (
                          <AlertCircle className="w-3 h-3 text-red-500" />
                        )}
                        <span className="font-normal tracking-[-0.07em]">{tool.tool_name}</span>
                      </div>
                    ))}

                    {/* Artifacts */}
                    {streaming.artifacts.map((artifact) => (
                      <div key={artifact.artifact_id} className="flex items-center gap-2 p-2 rounded bg-card">
                        <FileText className="w-4 h-4 text-muted-foreground" />
                        <span className="text-sm font-normal tracking-[-0.07em] flex-1 text-foreground">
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
                      onMessage={handleAIMessage}
                      placeholder={folderContext ? 'Ask about the data, add columns, filter...' : 'Continue conversation...'}
                      disabled={isStreaming}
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
                    onMessage={handleAIMessage}
                    placeholder={reviewPlaceholder}
                    className="!bg-background border-border"
                  />
                </div>
              )}
            </div>
          </div>
        </>
      )}
    </>
  );
};
