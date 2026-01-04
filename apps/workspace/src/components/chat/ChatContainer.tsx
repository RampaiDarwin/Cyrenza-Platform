/**
 * ChatContainer Component
 * 
 * A complete chat interface that uses the streaming API.
 * Can be embedded in TaskViewPanel or used standalone.
 * 
 * Features:
 * - Real-time token streaming
 * - Thinking indicators
 * - Tool call visualization
 * - Source citations
 * - Artifact references
 * - Conversation history
 */

import React, { useRef, useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Send, 
  Loader2, 
  StopCircle, 
  Trash2, 
  MessageSquare,
  AlertCircle,
  User
} from 'lucide-react';
import { useChatStream, type ChatMessage } from '@/hooks/useChatStream';
import { StreamingMessage } from './StreamingMessage';
import { ToolCallIndicator } from './ToolCallIndicator';
import cyrenzaLogo from '@/assets/cyrenza-logo.svg';

// ============================================================================
// Types
// ============================================================================

interface ChatContainerProps {
  conversationId?: string;
  agentId?: string;
  model?: string;
  placeholder?: string;
  className?: string;
  showHeader?: boolean;
  onConversationStart?: (conversationId: string) => void;
  onArtifactCreated?: (artifact: { artifactId: string; title: string }) => void;
  context?: {
    sourceIds?: string[];
    artifactIds?: string[];
    vaultFileIds?: string[];
  };
}

// ============================================================================
// Sub-Components
// ============================================================================

/**
 * Message bubble component
 */
const MessageBubble: React.FC<{
  message: ChatMessage;
  isThinking?: boolean;
  currentThought?: string | null;
}> = ({ message, isThinking, currentThought }) => {
  const isUser = message.role === 'user';
  
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className={`flex gap-3 ${isUser ? 'flex-row-reverse' : 'flex-row'}`}
    >
      {/* Avatar */}
      <div className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center ${
        isUser 
          ? 'bg-gradient-to-br from-gray-700 to-gray-900' 
          : 'bg-white border border-gray-200'
      }`}>
        {isUser ? (
          <User className="w-4 h-4 text-white" />
        ) : (
          <img src={cyrenzaLogo} alt="Cyrenza" className="w-5 h-5" />
        )}
      </div>
      
      {/* Message Content */}
      <div className={`flex-1 max-w-[80%] ${isUser ? 'text-right' : 'text-left'}`}>
        <div className={`inline-block px-4 py-3 rounded-2xl ${
          isUser 
            ? 'bg-gray-900 text-white rounded-tr-md' 
            : 'bg-gray-100 text-gray-800 rounded-tl-md'
        }`}>
          {isUser ? (
            <p className="text-sm whitespace-pre-wrap">{message.content}</p>
          ) : (
            <StreamingMessage
              message={message}
              isThinking={isThinking}
              currentThought={currentThought}
            />
          )}
        </div>
        
        {/* Timestamp */}
        <p className={`text-xs text-gray-400 mt-1 ${isUser ? 'mr-1' : 'ml-1'}`}>
          {message.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
        </p>
      </div>
    </motion.div>
  );
};

/**
 * Empty state
 */
const EmptyState: React.FC = () => (
  <div className="flex flex-col items-center justify-center h-full text-center p-8">
    <div className="w-16 h-16 rounded-2xl bg-gray-100 flex items-center justify-center mb-4">
      <MessageSquare className="w-8 h-8 text-gray-400" />
    </div>
    <h3 className="text-lg font-medium text-gray-900 mb-2">Start a conversation</h3>
    <p className="text-sm text-gray-500 max-w-sm">
      Ask a question or give a task to your AI employee. They'll help you with analysis, research, and more.
    </p>
  </div>
);

/**
 * Error display
 */
const ErrorDisplay: React.FC<{ error: Error; onDismiss: () => void }> = ({ error, onDismiss }) => (
  <motion.div
    initial={{ opacity: 0, y: -10 }}
    animate={{ opacity: 1, y: 0 }}
    exit={{ opacity: 0, y: -10 }}
    className="mx-4 mb-4 p-3 bg-red-50 border border-red-200 rounded-lg flex items-start gap-3"
  >
    <AlertCircle className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" />
    <div className="flex-1">
      <p className="text-sm font-medium text-red-800">Something went wrong</p>
      <p className="text-xs text-red-600 mt-0.5">{error.message}</p>
    </div>
    <button
      onClick={onDismiss}
      className="text-red-500 hover:text-red-700 text-xs underline"
    >
      Dismiss
    </button>
  </motion.div>
);

// ============================================================================
// Main Component
// ============================================================================

export const ChatContainer: React.FC<ChatContainerProps> = ({
  conversationId: initialConversationId,
  agentId,
  model,
  placeholder = 'Ask anything...',
  className = '',
  showHeader = false,
  onConversationStart,
  onArtifactCreated,
  context,
}) => {
  const [inputValue, setInputValue] = useState('');
  const [showError, setShowError] = useState(true);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  // Initialize chat stream hook
  const {
    messages,
    isStreaming,
    isThinking,
    currentThought,
    activeToolCalls,
    conversationId,
    error,
    sendMessage,
    stopStreaming,
    clearMessages,
  } = useChatStream({
    conversationId: initialConversationId,
    agentId,
    model,
    context,
    onMessageStart: onConversationStart,
    onArtifactCreated,
    onError: () => setShowError(true),
  });

  // Auto-scroll to bottom on new messages
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isStreaming]);

  // Auto-resize textarea
  useEffect(() => {
    if (inputRef.current) {
      inputRef.current.style.height = 'auto';
      inputRef.current.style.height = `${Math.min(inputRef.current.scrollHeight, 150)}px`;
    }
  }, [inputValue]);

  // Handle send message
  const handleSend = () => {
    if (!inputValue.trim() || isStreaming) return;
    
    sendMessage(inputValue.trim());
    setInputValue('');
    setShowError(false);
    
    // Reset textarea height
    if (inputRef.current) {
      inputRef.current.style.height = 'auto';
    }
  };

  // Handle keyboard submit
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className={`flex flex-col h-full bg-white rounded-2xl border border-gray-100 overflow-hidden ${className}`}>
      {/* Header */}
      {showHeader && (
        <div className="flex items-center justify-between px-4 py-3 border-b border-gray-100">
          <div className="flex items-center gap-2">
            <img src={cyrenzaLogo} alt="Cyrenza" className="w-6 h-6" />
            <span className="text-sm font-medium text-gray-900">Cyrenza AI</span>
            {conversationId && (
              <span className="text-xs text-gray-400">
                {conversationId.slice(0, 8)}...
              </span>
            )}
          </div>
          
          <button
            onClick={clearMessages}
            disabled={isStreaming || messages.length === 0}
            className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            title="Clear conversation"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Messages Area */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.length === 0 ? (
          <EmptyState />
        ) : (
          <>
            {messages.map((message, index) => (
              <MessageBubble
                key={message.id}
                message={message}
                isThinking={isThinking && index === messages.length - 1 && message.role === 'assistant'}
                currentThought={index === messages.length - 1 ? currentThought : null}
              />
            ))}
          </>
        )}
        
        <div ref={messagesEndRef} />
      </div>

      {/* Active Tool Calls */}
      <AnimatePresence>
        {activeToolCalls.length > 0 && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="px-4 pb-2"
          >
            <ToolCallIndicator toolCalls={activeToolCalls} compact />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Error Display */}
      <AnimatePresence>
        {error && showError && (
          <ErrorDisplay error={error} onDismiss={() => setShowError(false)} />
        )}
      </AnimatePresence>

      {/* Input Area */}
      <div className="border-t border-gray-100 p-4">
        <div className="flex items-end gap-2">
          <div className="flex-1 relative">
            <textarea
              ref={inputRef}
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder={isStreaming ? 'Waiting for response...' : placeholder}
              disabled={isStreaming}
              rows={1}
              className="w-full px-4 py-3 text-sm bg-gray-50 border border-gray-200 rounded-xl resize-none focus:outline-none focus:ring-2 focus:ring-gray-300 focus:border-transparent transition-all disabled:bg-gray-100 disabled:text-gray-500 disabled:cursor-not-allowed font-normal tracking-tighter"
              style={{ minHeight: '48px', maxHeight: '150px' }}
            />
          </div>
          
          {isStreaming ? (
            <button
              onClick={stopStreaming}
              className="flex-shrink-0 p-3 bg-red-500 hover:bg-red-600 text-white rounded-xl transition-colors"
              title="Stop generating"
            >
              <StopCircle className="w-5 h-5" />
            </button>
          ) : (
            <button
              onClick={handleSend}
              disabled={!inputValue.trim()}
              className="flex-shrink-0 p-3 bg-gray-900 hover:bg-gray-800 text-white rounded-xl transition-colors disabled:bg-gray-300 disabled:cursor-not-allowed"
              title="Send message"
            >
              {isStreaming ? (
                <Loader2 className="w-5 h-5 animate-spin" />
              ) : (
                <Send className="w-5 h-5" />
              )}
            </button>
          )}
        </div>
        
        {/* Character count */}
        {inputValue.length > 0 && (
          <div className="flex justify-end mt-1">
            <span className={`text-xs ${inputValue.length > 4000 ? 'text-red-500' : 'text-gray-400'}`}>
              {inputValue.length}/4000
            </span>
          </div>
        )}
      </div>
    </div>
  );
};

export default ChatContainer;
