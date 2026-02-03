import React, { useState, useRef, useCallback, useMemo, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Loader2, CheckCircle, AlertCircle, FileText, ExternalLink } from 'lucide-react';
import { AnimatedAIChat } from '@/components/ui/chat/chat-input';
import { Tooltip } from '@/components/ui/overlay/tooltip';
import { useChatStore } from '@/stores';
import type { Message } from '@/stores/chat/types';

interface AIChatSidePeekProps {
  isOpen: boolean;
  onClose: () => void;
  onFloatingChange?: (isFloating: boolean) => void;
  onWidthChange?: (width: number) => void;
}

const MIN_WIDTH = 320;
const MAX_WIDTH = 800;
const DEFAULT_WIDTH = 400;

export const AIChatSidePeek: React.FC<AIChatSidePeekProps> = ({ isOpen, onClose, onWidthChange }) => {
  const [panelWidth, setPanelWidth] = useState(DEFAULT_WIDTH);
  const [isResizing, setIsResizing] = useState(false);
  const panelRef = useRef<HTMLDivElement>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Chat store state
  const currentConversationId = useChatStore((state) => state.currentConversationId);
  const messagesByConversation = useChatStore((state) => state.messagesByConversation);
  const streaming = useChatStore((state) => state.streaming);
  const sendMessageAction = useChatStore((state) => state.sendMessage);

  // Get messages for current conversation
  const messages = useMemo(() => {
    if (!currentConversationId) return [];
    return messagesByConversation.get(currentConversationId) || [];
  }, [currentConversationId, messagesByConversation]);

  const isStreaming = streaming.isStreaming;
  const isThinking = !!streaming.thinking;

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

  // Handle when user sends a message
  const handleAIMessage = useCallback(async (message: string) => {
    await sendMessageAction({ content: message });
  }, [sendMessageAction]);

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Full Height Side Peek Panel */}
          <motion.div
            ref={panelRef}
            initial={{ x: 20, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: 20, opacity: 0 }}
            transition={{ duration: 0.2, ease: 'easeOut' }}
            style={{ width: panelWidth }}
            className="fixed top-0 bottom-0 right-0 z-50 flex flex-col border-l bg-popover border-border"
          >
            {/* Resize Handle */}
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

            {/* Controls */}
            <div className="flex items-center justify-end px-4 py-3 flex-shrink-0">
              <Tooltip content="Close" position="bottom">
                <button
                  onClick={onClose}
                  className="p-1 rounded transition-colors hover:bg-accent"
                >
                  <X className="w-4 h-4 text-muted-foreground" />
                </button>
              </Tooltip>
            </div>

            {/* Content */}
            <div className="flex-1 flex flex-col min-h-0">
              {messages.length > 0 ? (
                /* Messages View */
                <div className="h-full flex flex-col">
                  {/* Messages Area */}
                  <div className="flex-1 min-h-0 overflow-y-auto px-4 py-4 space-y-4">
                    {messages.map((msg: Message) => (
                      <div key={msg.message_id}>
                        {msg.role === 'user' ? (
                          <p className="text-sm font-normal tracking-tighter text-muted-foreground">
                            {msg.content}
                          </p>
                        ) : (
                          <p className="text-sm font-normal tracking-tighter whitespace-pre-wrap text-foreground">
                            {msg.content}
                          </p>
                        )}
                      </div>
                    ))}

                    {/* Thinking indicator */}
                    {isThinking && streaming.thinking?.text && (
                      <div className="flex items-center gap-2 text-muted-foreground">
                        <div className="flex gap-1">
                          <span className="w-1.5 h-1.5 bg-muted-foreground rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></span>
                          <span className="w-1.5 h-1.5 bg-muted-foreground rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></span>
                          <span className="w-1.5 h-1.5 bg-muted-foreground rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></span>
                        </div>
                        <span className="text-xs italic">{streaming.thinking.text}</span>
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
                        <span className="font-normal tracking-tighter">{tool.tool_name}</span>
                      </div>
                    ))}

                    {/* Artifacts */}
                    {streaming.artifacts.map((artifact) => (
                      <div key={artifact.artifact_id} className="flex items-center gap-2 p-2 rounded bg-card">
                        <FileText className="w-4 h-4 text-muted-foreground" />
                        <span className="text-sm font-normal tracking-tighter flex-1 text-foreground">
                          {artifact.title}
                        </span>
                        <ExternalLink className="w-3 h-3 text-muted-foreground" />
                      </div>
                    ))}

                    {/* Citations */}
                    {streaming.citations.citationMap.length > 0 && (
                      <div className="text-xs text-muted-foreground">
                        <span className="font-normal tracking-tighter">Sources: </span>
                        {streaming.citations.citationMap.map((c, i) => (
                          <span key={c.source_id}>
                            {c.title}{i < streaming.citations.citationMap.length - 1 ? ', ' : ''}
                          </span>
                        ))}
                      </div>
                    )}

                    <div ref={messagesEndRef} />
                  </div>

                  {/* Chat Input */}
                  <div className="flex-shrink-0 p-4">
                    <AnimatedAIChat
                      compact={true}
                      showFileUpload={true}
                      hideEmployeeSelector={true}
                      onMessage={handleAIMessage}
                      placeholder="Continue conversation..."
                      disabled={isStreaming}
                    />
                  </div>
                </div>
              ) : (
                /* Initial Chat Interface */
                <div className="h-full flex flex-col justify-end p-4">
                  <AnimatedAIChat
                    compact={true}
                    showFileUpload={true}
                    hideEmployeeSelector={true}
                    onMessage={handleAIMessage}
                    placeholder="Ask Cy anything..."
                  />
                </div>
              )}
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};
