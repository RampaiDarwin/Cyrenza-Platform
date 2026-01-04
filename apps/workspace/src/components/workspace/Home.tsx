import React, { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { PenLine, Check, X, Copy } from 'lucide-react';
import { AnimatedAIChat } from '@/components/ui/animated-ai-chat';
import { useWorkspace, useAIEmployeesStore, useAuthStore, useThemeStore } from '@/stores';
import { useChatStream, ChatMessage } from '@/hooks/useChatStream';

export const Home: React.FC = () => {
  const { currentWorkspace } = useWorkspace();
  const { selectedEmployee } = useAIEmployeesStore();
  const { user } = useAuthStore();
  const { resolvedTheme } = useThemeStore();
  const isDark = resolvedTheme === 'dark';
  const messagesEndRef = useRef<HTMLDivElement>(null);
  
  // State for editing user prompts
  const [editingMessageId, setEditingMessageId] = useState<string | null>(null);
  const [editedContent, setEditedContent] = useState<string>('');
  const editTextareaRef = useRef<HTMLTextAreaElement>(null);
  
  // Use the streaming chat hook
  const {
    messages,
    isStreaming,
    isThinking,
    currentThought,
    sendMessage,
    resendMessage,
    lastMessage,
  } = useChatStream({
    agentId: selectedEmployee?.id,
    context: {
      sourceIds: currentWorkspace?.id ? [currentWorkspace.id] : undefined,
    },
  });
  
  // Focus textarea and auto-size when editing starts
  useEffect(() => {
    if (editingMessageId && editTextareaRef.current) {
      const textarea = editTextareaRef.current;
      textarea.focus();
      textarea.setSelectionRange(editedContent.length, editedContent.length);
      // Auto-size to fit content
      textarea.style.height = 'auto';
      textarea.style.height = textarea.scrollHeight + 'px';
    }
  }, [editingMessageId, editedContent.length]);
  
  // Handle starting edit mode
  const handleStartEdit = (msg: ChatMessage) => {
    setEditingMessageId(msg.id);
    setEditedContent(msg.content);
  };
  
  // Handle canceling edit
  const handleCancelEdit = () => {
    setEditingMessageId(null);
    setEditedContent('');
  };
  
  // Handle submitting edited prompt - replaces original and resends
  const handleSubmitEdit = async () => {
    if (!editedContent.trim() || isStreaming || !editingMessageId) return;
    
    // Resend the refined message (replaces original and all messages after it)
    await resendMessage(editingMessageId, editedContent.trim());
    
    // Clear edit state
    setEditingMessageId(null);
    setEditedContent('');
  };
  
  // Dynamic welcome message with variety - Always greetings, never "goodnight"
  const [welcomeMessage] = useState(() => {
    const hour = new Date().getHours();
    const userName = user?.name?.split(' ')[0] || 'there';
    
    const morningGreetings = [
      `Good morning, ${userName}`,
      `Morning, ${userName}`,
      `Hello, ${userName}`,
      `Hey there, ${userName}`,
      `Welcome back, ${userName}`
    ];
    
    const afternoonGreetings = [
      `Good afternoon, ${userName}`,
      `Afternoon, ${userName}`,
      `Hello, ${userName}`,
      `Hey, ${userName}`,
      `Welcome, ${userName}`
    ];
    
    const eveningGreetings = [
      `Good evening, ${userName}`,
      `Evening, ${userName}`,
      `Hello, ${userName}`,
      `Hey, ${userName}`,
      `Welcome back, ${userName}`
    ];
    
    const lateGreetings = [
      `Hello, ${userName}`,
      `Hey there, ${userName}`,
      `Welcome, ${userName}`,
      `Hi, ${userName}`,
      `Greetings, ${userName}`
    ];
    
    let greetings;
    if (hour < 12) {
      greetings = morningGreetings;
    } else if (hour < 17) {
      greetings = afternoonGreetings;
    } else if (hour < 21) {
      greetings = eveningGreetings;
    } else {
      greetings = lateGreetings;
    }
    
    return greetings[Math.floor(Math.random() * greetings.length)];
  });
  
  // Auto-scroll to bottom when new messages arrive
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, lastMessage?.content]);
  
  // Handle when user sends a message
  const handleAIMessage = async (message: string) => {
    console.log('💬 User sent message:', message);
    await sendMessage(message);
  };

  // Check if we have an active conversation
  const hasConversation = messages.length > 0;

  console.log('🏠 Home rendering:', {
    messageCount: messages.length,
    currentWorkspace: !!currentWorkspace,
    selectedEmployee: selectedEmployee?.name,
    isStreaming,
    isThinking,
  });
  
  return (
    <div className={`h-full flex flex-col overflow-hidden overscroll-none transition-colors duration-200 ${isDark ? 'bg-[#121212]' : 'bg-white'}`}>
      {hasConversation ? (
        /* Conversation View - Chat messages + input */
        <div className="h-full flex flex-col">
          {/* Messages Area (scrollable) */}
          <div className="flex-1 overflow-y-auto px-4 pb-4 overscroll-none">
            <div className="max-w-2xl mx-auto py-4 space-y-6">
              {messages.map((msg: ChatMessage) => (
                <div key={msg.id}>
                  {msg.role === 'user' ? (
                    /* User message - with avatar */
                    <div className="flex items-start gap-3">
                      {/* User Avatar */}
                      <div className={`flex-shrink-0 w-7 h-7 rounded-full flex items-center justify-center text-xs font-medium ${
                        isDark ? 'bg-[#2a2a2a] text-gray-300' : 'bg-gray-200 text-gray-600'
                      }`}>
                        {user?.name?.charAt(0)?.toUpperCase() || 'U'}
                      </div>
                      <div className="flex-1 min-w-0">
                        {editingMessageId === msg.id ? (
                          /* Editing mode - no bubble, borderless, auto-height */
                          <div className="space-y-2">
                            <textarea
                              ref={editTextareaRef}
                              value={editedContent}
                              onChange={(e) => {
                                setEditedContent(e.target.value);
                                // Auto-resize textarea
                                e.target.style.height = 'auto';
                                e.target.style.height = e.target.scrollHeight + 'px';
                              }}
                              className={`w-full text-sm font-normal tracking-tighter leading-relaxed resize-none bg-transparent border-none outline-none overflow-hidden ${
                                isDark ? 'text-gray-100' : 'text-gray-900'
                              }`}
                              style={{ minHeight: '1.5em' }}
                              onKeyDown={(e) => {
                                if (e.key === 'Enter' && !e.shiftKey) {
                                  e.preventDefault();
                                  handleSubmitEdit();
                                }
                                if (e.key === 'Escape') {
                                  handleCancelEdit();
                                }
                              }}
                            />
                            <div className="flex items-center gap-2">
                              <button
                                onClick={handleSubmitEdit}
                                disabled={!editedContent.trim() || isStreaming}
                                className={`flex items-center gap-1 text-xs font-normal tracking-tighter transition-colors ${
                                  isDark
                                    ? 'text-gray-400 hover:text-gray-200 disabled:opacity-50'
                                    : 'text-gray-500 hover:text-gray-700 disabled:opacity-50'
                                }`}
                              >
                                <Check className="w-3 h-3" />
                                Submit
                              </button>
                              <button
                                onClick={handleCancelEdit}
                                className={`flex items-center gap-1 text-xs font-normal tracking-tighter transition-colors ${
                                  isDark
                                    ? 'text-gray-400 hover:text-gray-200'
                                    : 'text-gray-500 hover:text-gray-700'
                                }`}
                              >
                                <X className="w-3 h-3" />
                                Cancel
                              </button>
                            </div>
                          </div>
                        ) : (
                          /* Display mode */
                          <>
                            <p className={`text-sm font-normal tracking-tighter leading-relaxed whitespace-pre-wrap ${
                              isDark ? 'text-gray-100' : 'text-gray-900'
                            }`}>
                              {msg.content}
                            </p>
                            {/* Action options */}
                            <div className="mt-2 flex items-center gap-3">
                              {/* Copy option */}
                              <button
                                className={`flex items-center gap-1.5 text-xs font-normal tracking-tighter transition-colors ${
                                  isDark 
                                    ? 'text-gray-500 hover:text-gray-300' 
                                    : 'text-gray-400 hover:text-gray-600'
                                }`}
                                onClick={() => {
                                  navigator.clipboard.writeText(msg.content);
                                }}
                              >
                                <Copy className="w-3 h-3" />
                                Copy
                              </button>
                              {/* Refine Instructions option */}
                              <button
                                className={`flex items-center gap-1.5 text-xs font-normal tracking-tighter transition-colors ${
                                  isDark 
                                    ? 'text-gray-500 hover:text-gray-300' 
                                    : 'text-gray-400 hover:text-gray-600'
                                }`}
                                onClick={() => handleStartEdit(msg)}
                                disabled={isStreaming}
                              >
                                <PenLine className="w-3 h-3" />
                                Refine Instructions
                              </button>
                            </div>
                          </>
                        )}
                      </div>
                    </div>
                  ) : (
                    /* Assistant message - full width, no bubble */
                    <div className="w-full">
                      <p className={`text-sm font-normal tracking-tighter leading-relaxed whitespace-pre-wrap ${
                        isDark ? 'text-gray-100' : 'text-gray-900'
                      }`}>
                        {msg.content}
                      </p>
                      {/* Show sources if available */}
                      {msg.sources && msg.sources.length > 0 && (
                        <div className="mt-3 pt-3 border-t border-gray-200 dark:border-gray-700">
                          <p className="text-caption text-gray-500 mb-1.5">Sources:</p>
                          <div className="flex flex-wrap gap-1.5">
                            {msg.sources.map((source) => (
                              <span 
                                key={source.sourceId}
                                className={`text-caption px-2 py-1 rounded ${
                                  isDark ? 'bg-gray-800 text-gray-300' : 'bg-gray-100 text-gray-600'
                                }`}
                              >
                                {source.title}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              ))}
              
              {/* Thinking indicator */}
              {isThinking && currentThought && (
                <div className={`${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
                  <div className="flex items-center gap-2">
                    <div className="flex gap-1">
                      <span className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></span>
                      <span className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></span>
                      <span className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></span>
                    </div>
                    <span className="text-caption italic">{currentThought}</span>
                  </div>
                </div>
              )}
              
              <div ref={messagesEndRef} />
            </div>
          </div>
          
          {/* Chat Input - sticky bottom */}
          <div className={`flex-shrink-0 transition-colors duration-200 ${isDark ? 'bg-[#121212]' : 'bg-white'}`}>
            <div className="max-w-3xl mx-auto p-4">
              <AnimatedAIChat 
                onMessage={handleAIMessage} 
                placeholder="Continue conversation..."
                disabled={isStreaming}
                isStreaming={isStreaming}
                isThinking={isThinking}
                currentThought={currentThought}
                menuOpensUp
              />
            </div>
          </div>
        </div>
      ) : (
        /* Initial Welcome View - Before any conversation starts */
        <div className="flex flex-col h-full justify-center items-center px-4 -mt-24">
          <motion.div 
            className="w-full max-w-3xl"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5, delay: 0.1 }}
          >
            {/* Header with Welcome Message */}
            <div className="text-center mb-8">
              {/* Dynamic Welcome Message */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.2 }}
                className="mb-6"
              >
                <h1 className={`heading-secondary ${isDark ? 'text-gray-100' : 'text-black'}`}>
                  {welcomeMessage}
                </h1>
              </motion.div>
            </div>
            <AnimatedAIChat 
              onMessage={handleAIMessage}
              disabled={isStreaming}
              isStreaming={isStreaming}
              isThinking={isThinking}
              currentThought={currentThought}
            />
          </motion.div>
        </div>
      )}
    </div>
  );
};
