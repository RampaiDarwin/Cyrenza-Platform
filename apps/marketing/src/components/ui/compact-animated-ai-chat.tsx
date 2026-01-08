"use client";

import React, { useState, useRef, useCallback, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Send, 
  Paperclip, 
  Command, 
  Sparkles, 
  Image, 
  Monitor, 
  Loader,
  X
} from 'lucide-react';
import { cn } from '@/lib/utils';

interface UseAutoResizeTextareaProps {
  minHeight: number;
  maxHeight?: number;
}

function useAutoResizeTextarea({ minHeight, maxHeight }: UseAutoResizeTextareaProps) {
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const adjustHeight = useCallback(
    (reset?: boolean) => {
      const textarea = textareaRef.current;
      if (!textarea) return;

      if (reset) {
        textarea.style.height = `${minHeight}px`;
        return;
      }

      textarea.style.height = `${minHeight}px`;
      const newHeight = Math.max(
        minHeight,
        Math.min(textarea.scrollHeight, maxHeight ?? Number.POSITIVE_INFINITY)
      );

      textarea.style.height = `${newHeight}px`;
    },
    [minHeight, maxHeight]
  );

  useEffect(() => {
    const textarea = textareaRef.current;
    if (textarea) {
      textarea.style.height = `${minHeight}px`;
    }
  }, [minHeight]);

  return { textareaRef, adjustHeight };
}

interface CommandSuggestion {
  icon: React.ReactNode;
  label: string;
  prefix: string;
}

export const CompactAnimatedAIChat: React.FC = () => {
  const [value, setValue] = useState('');
  const [attachments, setAttachments] = useState<string[]>([]);
  const [isTyping, setIsTyping] = useState(false);
  const [showCommandPalette, setShowCommandPalette] = useState(false);
  const [activeSuggestion, setActiveSuggestion] = useState<number>(-1);
  
  const { textareaRef, adjustHeight } = useAutoResizeTextarea({
    minHeight: 40,
    maxHeight: 120,
  });

  const commandSuggestions: CommandSuggestion[] = [
    { 
      icon: <Sparkles className="w-4 h-4" />, 
      label: "Analyze", 
      prefix: "/analyze" 
    },
    { 
      icon: <Image className="w-4 h-4" />, 
      label: "Generate", 
      prefix: "/generate" 
    },
    { 
      icon: <Monitor className="w-4 h-4" />, 
      label: "Create Task", 
      prefix: "/task" 
    },
  ];

  useEffect(() => {
    if (value.startsWith('/') && !value.includes(' ')) {
      setShowCommandPalette(true);
      const matchingSuggestionIndex = commandSuggestions.findIndex(
        (cmd) => cmd.prefix.startsWith(value)
      );
      if (matchingSuggestionIndex >= 0) {
        setActiveSuggestion(matchingSuggestionIndex);
      } else {
        setActiveSuggestion(-1);
      }
    } else {
      setShowCommandPalette(false);
    }
  }, [value]);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (showCommandPalette) {
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        setActiveSuggestion(prev => 
          prev < commandSuggestions.length - 1 ? prev + 1 : 0
        );
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setActiveSuggestion(prev => 
          prev > 0 ? prev - 1 : commandSuggestions.length - 1
        );
      } else if (e.key === 'Tab' || e.key === 'Enter') {
        e.preventDefault();
        if (activeSuggestion >= 0) {
          const selectedCommand = commandSuggestions[activeSuggestion];
          setValue(selectedCommand.prefix + ' ');
          setShowCommandPalette(false);
        }
      } else if (e.key === 'Escape') {
        e.preventDefault();
        setShowCommandPalette(false);
      }
    } else if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      if (value.trim()) {
        handleSendMessage();
      }
    }
  };

  const handleSendMessage = () => {
    if (value.trim()) {
      setIsTyping(true);
      setTimeout(() => {
        setIsTyping(false);
        setValue("");
        adjustHeight(true);
      }, 2000);
    }
  };

  const handleAttachFile = () => {
    const mockFileName = `document-${Math.floor(Math.random() * 100)}.pdf`;
    setAttachments(prev => [...prev, mockFileName]);
  };

  const removeAttachment = (index: number) => {
    setAttachments(prev => prev.filter((_, i) => i !== index));
  };

  const selectCommandSuggestion = (index: number) => {
    const selectedCommand = commandSuggestions[index];
    setValue(selectedCommand.prefix + ' ');
    setShowCommandPalette(false);
  };

  return (
    <div className="relative">
      {/* Background Glow Effect */}
      <motion.div 
        className="absolute -inset-1 bg-gradient-to-r from-violet-500/5 via-indigo-500/5 to-fuchsia-500/5 rounded-lg blur-lg"
        animate={{
          opacity: [0.3, 0.6, 0.3],
        }}
        transition={{
          duration: 4,
          repeat: Infinity,
          ease: "easeInOut",
        }}
      />
      
      <motion.div 
        className="relative bg-gradient-to-br from-gray-50 to-white rounded-lg border border-gray-200 shadow-sm overflow-hidden"
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
      >
        {/* Header */}
        <div className="flex items-center gap-3 p-4 border-b border-gray-100 bg-gradient-to-r from-gray-50 to-white">
          <motion.div
            animate={{ rotate: [0, 5, -5, 0] }}
            transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
            className="w-5 h-5 bg-gradient-to-r from-purple-500 to-blue-500 rounded-full flex items-center justify-center"
          >
            <Sparkles className="w-3 h-3 text-white" />
          </motion.div>
          <div>
            <h1 className="text-base font-semibold text-gray-900">
              Hello, How can Cy help you today?
            </h1>
            <motion.p 
              className="text-xs text-gray-600"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.2 }}
            >
              Ask me to create tasks, analyze data, or help with your work
            </motion.p>
          </div>
        </div>

        {/* Command Palette */}
        <AnimatePresence>
          {showCommandPalette && (
            <motion.div 
              className="absolute left-4 right-4 bottom-full mb-2 bg-white rounded-lg shadow-lg border border-gray-200 z-50 overflow-hidden"
              initial={{ opacity: 0, y: 5 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 5 }}
              transition={{ duration: 0.15 }}
            >
              {commandSuggestions.map((suggestion, index) => (
                <motion.div
                  key={suggestion.prefix}
                  className={cn(
                    "flex items-center gap-3 px-3 py-2 text-sm transition-colors cursor-pointer",
                    activeSuggestion === index 
                      ? "bg-gray-100 text-gray-900" 
                      : "text-gray-700 hover:bg-gray-50"
                  )}
                  onClick={() => selectCommandSuggestion(index)}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: index * 0.03 }}
                >
                  <div className="text-gray-500">
                    {suggestion.icon}
                  </div>
                  <div className="font-medium">{suggestion.label}</div>
                  <div className="text-gray-400 text-xs ml-auto">
                    {suggestion.prefix}
                  </div>
                </motion.div>
              ))}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Input Area */}
        <div className="p-4">
          <div className="relative">
            <textarea
              ref={textareaRef}
              value={value}
              onChange={(e) => {
                setValue(e.target.value);
                adjustHeight();
              }}
              onKeyDown={handleKeyDown}
              placeholder="Ask Cy to create a task, analyze data, or help with your work..."
              className="w-full px-3 py-2 pr-12 border border-gray-200 rounded-md focus:ring-2 focus:ring-gray-900 focus:border-transparent transition-colors text-sm resize-none"
              style={{ overflow: "hidden" }}
            />
            
            <motion.button
              onClick={handleSendMessage}
              disabled={isTyping || !value.trim()}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className={cn(
                "absolute right-2 top-1/2 -translate-y-1/2 p-1.5 rounded-md transition-all",
                value.trim()
                  ? "bg-gray-900 text-white hover:bg-gray-800"
                  : "bg-gray-100 text-gray-400 cursor-not-allowed"
              )}
            >
              {isTyping ? (
                <Loader className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Send className="w-3.5 h-3.5" />
              )}
            </motion.button>
          </div>

          {/* Attachments */}
          <AnimatePresence>
            {attachments.length > 0 && (
              <motion.div 
                className="mt-3 flex gap-2 flex-wrap"
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
              >
                {attachments.map((file, index) => (
                  <motion.div
                    key={index}
                    className="flex items-center gap-2 text-xs bg-gray-100 py-1.5 px-3 rounded-lg text-gray-700"
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.9 }}
                  >
                    <span>{file}</span>
                    <button 
                      onClick={() => removeAttachment(index)}
                      className="text-gray-400 hover:text-gray-600 transition-colors"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </motion.div>
                ))}
              </motion.div>
            )}
          </AnimatePresence>

          {/* Action Buttons */}
          <div className="flex items-center justify-between mt-3 pt-3 border-t border-gray-100">
            <div className="flex items-center gap-2">
              <motion.button
                type="button"
                onClick={handleAttachFile}
                whileTap={{ scale: 0.94 }}
                className="p-2 text-gray-700 hover:text-gray-900 bg-white hover:bg-gray-50 border border-gray-200 rounded-md transition-colors"
                title="Attach file"
              >
                <Paperclip className="w-4 h-4 stroke-current fill-none" />
              </motion.button>
              <motion.button
                type="button"
                onClick={() => setShowCommandPalette(prev => !prev)}
                whileTap={{ scale: 0.94 }}
                className={cn(
                  "p-2 border border-gray-200 rounded-md transition-colors",
                  showCommandPalette 
                    ? "bg-gray-200 text-gray-900" 
                    : "bg-white text-gray-700 hover:text-gray-900 hover:bg-gray-50"
                )}
                title="Commands"
              >
                <Command className="w-4 h-4 stroke-current fill-none" />
              </motion.button>
            </div>

            {/* Typing Indicator */}
            <AnimatePresence>
              {isTyping && (
                <motion.div 
                  className="flex items-center gap-2 text-sm text-gray-600"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 20 }}
                >
                  <span>Cy is thinking</span>
                  <div className="flex items-center gap-1">
                    {[1, 2, 3].map((dot) => (
                      <motion.div
                        key={dot}
                        className="w-1 h-1 bg-gray-400 rounded-full"
                        animate={{ 
                          opacity: [0.3, 1, 0.3],
                          scale: [0.8, 1.2, 0.8]
                        }}
                        transition={{
                          duration: 1,
                          repeat: Infinity,
                          delay: dot * 0.15,
                          ease: "easeInOut",
                        }}
                      />
                    ))}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </motion.div>
    </div>
  );
};
