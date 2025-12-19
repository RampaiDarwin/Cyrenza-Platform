"use client";

import { useState, useRef, useEffect } from "react";
import { Send, Loader } from "lucide-react";
import { motion } from "framer-motion";
import { useWorkspace } from '@/store/workspace';
import { useAIEmployeesStore } from '@/store/uiStore';

interface InlineAIChatProps {
  onMessage?: (message: string) => void;
  placeholder?: string;
  className?: string;
  disabled?: boolean;
  autoFocus?: boolean;
}

export function InlineAIChat({ 
  onMessage,
  placeholder = "Ask AI...",
  className = "",
  disabled = false,
  autoFocus = false
}: InlineAIChatProps) {
  const [value, setValue] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  
  const { createTaskFromChat, navigateToTaskView } = useWorkspace();
  const { selectedEmployee, employees } = useAIEmployeesStore();
  const currentEmployee = selectedEmployee || employees[0];

  // Auto-focus on mount if requested
  useEffect(() => {
    if (autoFocus && inputRef.current) {
      inputRef.current.focus();
    }
  }, [autoFocus]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!value.trim() || isLoading || disabled) return;

    const message = value.trim();
    setValue("");

    // If onMessage callback is provided, use it instead of creating a task
    if (onMessage) {
      onMessage(message);
      return;
    }

    try {
      setIsLoading(true);
      
      // Create task from the chat message
      const taskId = await createTaskFromChat(
        message, 
        currentEmployee?.id,
        []
      );
      
      // Navigate to task view to show execution
      navigateToTaskView(taskId);
      
    } catch (error) {
      console.error('Failed to create task:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSubmit(e);
    }
  };

  return (
    <motion.form 
      onSubmit={handleSubmit}
      className={`flex items-center gap-2 ${className}`}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.2 }}
    >
      <div className="flex-1 relative">
        <input
          ref={inputRef}
          type="text"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
          disabled={disabled || isLoading}
          className="w-full px-3 py-1.5 text-sm bg-white border border-gray-200 rounded-full 
                     placeholder:text-gray-400 text-gray-900
                     focus:outline-none focus:ring-1 focus:ring-gray-300 focus:border-gray-300
                     disabled:bg-gray-50 disabled:cursor-not-allowed
                     transition-all duration-200"
        />
      </div>
      
      <motion.button
        type="submit"
        disabled={!value.trim() || isLoading || disabled}
        whileHover={{ scale: 1.02 }}
        whileTap={{ scale: 0.98 }}
        className="flex items-center justify-center w-8 h-8 rounded-full
                   bg-gray-900 text-white disabled:bg-gray-200 disabled:text-gray-400
                   transition-colors duration-200 flex-shrink-0"
      >
        {isLoading ? (
          <Loader className="w-4 h-4 animate-spin" />
        ) : (
          <Send className="w-4 h-4" />
        )}
      </motion.button>
    </motion.form>
  );
}

// Even more minimal version for tight spaces
interface MicroAIChatProps {
  onMessage?: (message: string) => void;
  placeholder?: string;
  className?: string;
}

export function MicroAIChat({ 
  onMessage,
  placeholder = "Ask...",
  className = ""
}: MicroAIChatProps) {
  const [value, setValue] = useState("");
  const [isExpanded, setIsExpanded] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!value.trim()) return;

    if (onMessage) {
      onMessage(value.trim());
    }
    setValue("");
    setIsExpanded(false);
  };

  if (!isExpanded) {
    return (
      <button
        onClick={() => setIsExpanded(true)}
        className={`flex items-center gap-1 px-2 py-1 text-xs text-gray-600 hover:text-gray-900 
                   bg-gray-100 hover:bg-gray-200 rounded-md transition-colors ${className}`}
      >
        <Send className="w-3 h-3" />
        Ask AI
      </button>
    );
  }

  return (
    <motion.form 
      onSubmit={handleSubmit}
      className={`flex items-center gap-1 ${className}`}
      initial={{ width: "auto", opacity: 0 }}
      animate={{ width: "auto", opacity: 1 }}
      transition={{ duration: 0.2 }}
    >
      <input
        type="text"
        value={value}
        onChange={(e) => setValue(e.target.value)}
        placeholder={placeholder}
        autoFocus
        onBlur={() => {
          if (!value.trim()) {
            setIsExpanded(false);
          }
        }}
        className="flex-1 px-2 py-1 text-xs bg-white border border-gray-200 rounded
                   placeholder:text-gray-400 text-gray-900 min-w-0
                   focus:outline-none focus:ring-1 focus:ring-gray-300"
        style={{ width: '120px' }}
      />
      <button
        type="submit"
        disabled={!value.trim()}
        className="flex items-center justify-center w-5 h-5 rounded
                   bg-gray-900 text-white disabled:bg-gray-200 disabled:text-gray-400
                   transition-colors flex-shrink-0"
      >
        <Send className="w-3 h-3" />
      </button>
    </motion.form>
  );
}
