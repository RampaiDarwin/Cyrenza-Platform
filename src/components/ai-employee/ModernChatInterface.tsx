import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Copy, RefreshCw, MoreVertical, Paperclip, ArrowUp } from 'lucide-react';
import { useAIEmployeesStore } from '@/store';
import { Button } from '@/components/ui/button';
import type { AIEmployee } from '@/types';

interface ChatMessage {
  id: string;
  content: string;
  type: 'user' | 'ai';
  timestamp: Date;
  employee?: AIEmployee;
  isTyping?: boolean;
}

interface ModernChatInterfaceProps {
  onSendMessage?: (message: string, selectedEmployee?: AIEmployee) => void;
  placeholder?: string;
  className?: string;
  disabled?: boolean;
  messages?: ChatMessage[];
  isProcessing?: boolean;
}

const ModernChatInterface: React.FC<ModernChatInterfaceProps> = ({
  onSendMessage,
  placeholder = "Message Cyrenza AI...",
  className = "",
  disabled = false,
  messages = [],
  isProcessing = false,
}) => {
  const [message, setMessage] = useState('');
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  
  const { employees } = useAIEmployeesStore();
  const currentEmployee = employees.length > 0 ? employees[0] : null;

  // Auto-scroll to bottom when new messages arrive
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // Auto-resize textarea
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = '24px';
      const scrollHeight = textareaRef.current.scrollHeight;
      textareaRef.current.style.height = `${Math.min(scrollHeight, 200)}px`;
    }
  }, [message]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (message.trim() && !disabled && !isProcessing) {
      onSendMessage?.(message.trim(), currentEmployee || undefined);
      setMessage('');
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit(e);
    }
  };

  // Typing Indicator Component - ChatGPT style
  const TypingIndicator = () => (
    <div className="flex justify-start">
      <div className="flex items-center">
        <div className="flex space-x-1">
          {[0, 1, 2].map((i) => (
            <motion.div
              key={i}
              className="w-2 h-2 bg-gray-500 rounded-full"
              animate={{ opacity: [0.4, 1, 0.4] }}
              transition={{
                duration: 1.4,
                repeat: Infinity,
                delay: i * 0.2,
              }}
            />
          ))}
        </div>
      </div>
    </div>
  );

  // Message Component - ChatGPT/Claude style
  const MessageBlock = ({ msg }: { msg: ChatMessage }) => {
    const [showActions, setShowActions] = useState(false);

    return (
      <div 
        className={`w-full py-8 bg-white group`}
        onMouseEnter={() => setShowActions(true)}
        onMouseLeave={() => setShowActions(false)}
      >
        <div className="max-w-4xl mx-auto px-6">
          {msg.type === 'user' ? (
            // User message - right aligned with more spacing
            <div className="flex justify-end">
              <div className="flex items-start max-w-2xl">
                <div className="flex-1 text-right">
                  <div className="prose prose-sm max-w-none text-right">
                    <p className="text-gray-900 font-normal tracking-tighter leading-relaxed whitespace-pre-wrap m-0">
                      {msg.content}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            // AI message - left aligned with more spacing
            <div className="flex justify-start">
              <div className="flex items-start max-w-3xl">
                <div className="flex-1">
                  <div className="prose prose-sm max-w-none">
                    <p className="text-gray-900 font-normal tracking-tighter leading-relaxed whitespace-pre-wrap m-0">
                      {msg.content}
                    </p>
                  </div>
                  
                  {/* Message Actions - Only show for AI messages */}
                  <AnimatePresence>
                    {showActions && (
                      <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: 10 }}
                        className="flex items-center space-x-2 mt-4"
                      >
                        <Button
                          variant="ghost"
                          size="sm"
                          className="h-8 px-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100"
                          onClick={() => navigator.clipboard.writeText(msg.content)}
                        >
                          <Copy className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          className="h-8 px-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100"
                        >
                          <RefreshCw className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          className="h-8 px-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100"
                        >
                          <MoreVertical className="h-4 w-4" />
                        </Button>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    );
  };

  return (
    <div className={`min-h-screen bg-white flex flex-col ${className}`}>
      {/* Messages Area - Full width, no container */}
      <div className="flex-1 overflow-y-auto">
        {messages.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full min-h-[60vh] text-gray-500">
            <div className="max-w-md text-center">
              <h1 className="text-3xl font-normal tracking-tighter text-gray-900 mb-4">
                How can I help you today?
              </h1>
              <p className="text-gray-600 text-lg">
                Ask me anything about your business, data analysis, or task automation.
              </p>
            </div>
          </div>
        ) : (
          <div>
            {messages.map((msg) => (
              <MessageBlock key={msg.id} msg={msg} />
            ))}
            
            {/* Typing Indicator */}
            {isProcessing && (
              <div className="w-full bg-white py-8">
                <div className="max-w-4xl mx-auto px-6">
                  <TypingIndicator />
                </div>
              </div>
            )}
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input Area - Fixed at bottom, matching workspace style */}
      <div className="border-t border-gray-200 bg-white">
        <div className="max-w-4xl mx-auto px-6 py-6">
          <form onSubmit={handleSubmit} className="relative">
            <div className="relative bg-white border border-gray-200 rounded-2xl shadow-sm focus-within:border-gray-300 focus-within:shadow-md transition-all overflow-hidden">
              
              <div className="border-t border-gray-200 flex items-center justify-between gap-4 p-4">
                <div className="flex items-center gap-3">
                  {/* Attachment Button */}
                  <button
                    type="button"
                    className="p-2 text-gray-700 hover:text-gray-900 bg-white hover:bg-gray-50 border border-gray-200 rounded-lg transition-colors"
                    title="Attach file"
                  >
                    <Paperclip className="w-4 h-4" />
                  </button>
                </div>
                
                <div className="flex items-center gap-3">
                  {/* Send Button */}
                  <button
                    type="submit"
                    disabled={!message.trim() || disabled || isProcessing}
                    className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-all ${
                      message.trim() && !disabled && !isProcessing
                        ? "bg-gray-900 text-white shadow-sm"
                        : "bg-gray-100 text-gray-400 cursor-not-allowed"
                    }`}
                  >
                    {isProcessing ? (
                      <div className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
                    ) : (
                      <ArrowUp className="w-4 h-4" />
                    )}
                    <span className="font-normal tracking-tighter">
                      {isProcessing ? "Processing..." : "Send"}
                    </span>
                  </button>
                </div>
              </div>

              <div className="p-3">
                <div className="flex items-center gap-3">
                  <textarea
                    ref={textareaRef}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    onKeyDown={handleKeyDown}
                    placeholder={placeholder}
                    disabled={disabled || isProcessing}
                    className={`w-full px-4 py-3 resize-none bg-transparent border-none text-gray-900 focus:outline-none placeholder:text-gray-400 min-h-[60px] ${
                      (disabled || isProcessing) ? "cursor-not-allowed opacity-75" : ""
                    }`}
                    style={{ overflow: "hidden" }}
                  />
                </div>
              </div>
            </div>

            {/* Helper text */}
            <div className="text-center mt-2">
              <p className="text-xs text-gray-500">
                Cyrenza AI can make mistakes. Consider checking important information.
              </p>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default ModernChatInterface;
