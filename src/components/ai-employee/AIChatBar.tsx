import { useState, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Send, Mic, Paperclip, Square } from "lucide-react";

interface AIChatBarProps {
  onSendMessage?: (message: string) => void;
  onVoiceInput?: () => void;
  onFileAttach?: () => void;
  isListening?: boolean;
  disabled?: boolean;
  placeholder?: string;
}

export default function AIChatBar({
  onSendMessage,
  onVoiceInput,
  onFileAttach,
  isListening = false,
  disabled = false,
  placeholder = "Type your message to the AI employee..."
}: AIChatBarProps) {
  const [message, setMessage] = useState("");
  const [isFocused, setIsFocused] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Add support for reduced motion preference
  const prefersReducedMotion = 
    typeof window !== 'undefined' 
      ? window.matchMedia('(prefers-reduced-motion: reduce)').matches 
      : false;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (message.trim() && !disabled) {
      onSendMessage?.(message.trim());
      setMessage("");
      // Reset textarea height
      if (textareaRef.current) {
        textareaRef.current.style.height = "auto";
      }
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSubmit(e);
    }
  };

  const handleTextareaChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setMessage(e.target.value);
    
    // Auto-resize textarea
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
      textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 120)}px`;
    }
  };

  // Animation variants matching TaskViewPanel
  const containerVariants = {
    initial: { opacity: 0, y: 10 },
    animate: { 
      opacity: 1, 
      y: 0,
      transition: {
        duration: 0.3,
        ease: [0.2, 0.65, 0.3, 0.9] as const
      }
    }
  };

  const buttonVariants = {
    initial: { scale: 1 },
    hover: { 
      scale: prefersReducedMotion ? 1 : 1.05,
      transition: { duration: 0.2 }
    },
    tap: { 
      scale: prefersReducedMotion ? 1 : 0.95,
      transition: { duration: 0.1 }
    }
  };

  return (
    <div className="bg-white text-gray-900 p-2">
      <motion.div
        className="bg-white border-gray-200 rounded-lg border shadow overflow-hidden"
        variants={containerVariants}
        initial="initial"
        animate="animate"
        style={{
          borderColor: isFocused ? "rgba(59, 130, 246, 0.5)" : "rgba(229, 231, 235, 1)",
          boxShadow: isFocused 
            ? "0 1px 3px 0 rgb(0 0 0 / 0.1), 0 1px 2px -1px rgb(0 0 0 / 0.1), 0 0 0 3px rgba(59, 130, 246, 0.1)"
            : "0 1px 3px 0 rgb(0 0 0 / 0.1), 0 1px 2px -1px rgb(0 0 0 / 0.1)"
        }}
        transition={{
          borderColor: { duration: 0.2 },
          boxShadow: { duration: 0.2 }
        }}
      >
        <form onSubmit={handleSubmit} className="p-4">
          <div className="flex items-end space-x-3">
            {/* File Attach Button */}
            <motion.button
              type="button"
              onClick={onFileAttach}
              className="flex-shrink-0 p-2 text-gray-400 hover:text-gray-600 rounded-md hover:bg-gray-50 transition-colors"
              variants={buttonVariants}
              initial="initial"
              whileHover="hover"
              whileTap="tap"
              disabled={disabled}
            >
              <Paperclip className="h-5 w-5" />
            </motion.button>

            {/* Text Input */}
            <div className="flex-1 min-w-0">
              <textarea
                ref={textareaRef}
                value={message}
                onChange={handleTextareaChange}
                onKeyPress={handleKeyPress}
                onFocus={() => setIsFocused(true)}
                onBlur={() => setIsFocused(false)}
                placeholder={placeholder}
                disabled={disabled}
                rows={1}
                className="block w-full resize-none border-0 bg-transparent text-gray-900 placeholder-gray-400 focus:ring-0 text-sm leading-6 outline-none"
                style={{ 
                  minHeight: "24px",
                  maxHeight: "120px"
                }}
              />
            </div>

            {/* Voice Input Button */}
            <motion.button
              type="button"
              onClick={onVoiceInput}
              className={`flex-shrink-0 p-2 rounded-md transition-colors ${
                isListening 
                  ? "text-red-500 hover:text-red-600 bg-red-50" 
                  : "text-gray-400 hover:text-gray-600 hover:bg-gray-50"
              }`}
              variants={buttonVariants}
              initial="initial"
              whileHover="hover"
              whileTap="tap"
              disabled={disabled}
            >
              <AnimatePresence mode="wait">
                {isListening ? (
                  <motion.div
                    key="listening"
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ 
                      opacity: 1, 
                      scale: 1,
                      transition: { duration: 0.2 }
                    }}
                    exit={{ 
                      opacity: 0, 
                      scale: 0.8,
                      transition: { duration: 0.15 }
                    }}
                  >
                    <Square className="h-5 w-5" />
                  </motion.div>
                ) : (
                  <motion.div
                    key="mic"
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ 
                      opacity: 1, 
                      scale: 1,
                      transition: { duration: 0.2 }
                    }}
                    exit={{ 
                      opacity: 0, 
                      scale: 0.8,
                      transition: { duration: 0.15 }
                    }}
                  >
                    <Mic className="h-5 w-5" />
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.button>

            {/* Send Button */}
            <motion.button
              type="submit"
              disabled={!message.trim() || disabled}
              className={`flex-shrink-0 p-2 rounded-md transition-colors ${
                message.trim() && !disabled
                  ? "text-blue-600 hover:text-blue-700 bg-blue-50 hover:bg-blue-100"
                  : "text-gray-300 cursor-not-allowed"
              }`}
              variants={buttonVariants}
              initial="initial"
              whileHover={message.trim() && !disabled ? "hover" : "initial"}
              whileTap={message.trim() && !disabled ? "tap" : "initial"}
            >
              <Send className="h-5 w-5" />
            </motion.button>
          </div>
        </form>
      </motion.div>
    </div>
  );
}
