import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Send, Paperclip, Mic, ChevronUp, ChevronDown, AlertCircle, Eye, X } from 'lucide-react';
import { useAIEmployeesStore } from '@/store';
import { useTaskManagement } from '@/store/taskManagement';
import type { AIEmployee } from '@/types';
import { InlineDropdown } from '@/components/ui/InlineDropdown';

interface AIChatBarProps {
  onSendMessage?: (message: string, selectedEmployee?: AIEmployee) => void;
  placeholder?: string;
  className?: string;
  isExpanded?: boolean;
  onExpandToggle?: () => void;
  taskCreated?: boolean;
  disabled?: boolean;
}

const AIChatBar: React.FC<AIChatBarProps> = ({
  onSendMessage,
  placeholder = "Ask your AI employee to help with tasks...",
  className = "",
  isExpanded = false,
  onExpandToggle,
  taskCreated = false,
  disabled = false,
}) => {
  const [message, setMessage] = useState('');
  const [isRecording, setIsRecording] = useState(false);
  const [dismissedOversight, setDismissedOversight] = useState(false);
  const [dismissedProgress, setDismissedProgress] = useState(false);
  const [oversightCountdown, setOversightCountdown] = useState(5);
  const [progressCountdown, setProgressCountdown] = useState(4);
  const [attachedFiles, setAttachedFiles] = useState<File[]>([]);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const { employees, selectedEmployee, selectEmployee } = useAIEmployeesStore();
  const { tasks } = useTaskManagement();
  const currentEmployee = selectedEmployee || (employees.length > 0 ? employees[0] : null); // Default to first employee if available

  // Early return if no employees are available
  if (!currentEmployee) {
    return (
      <div className={`bg-white border border-gray-200 rounded-lg shadow-sm ${className}`}>
        <div className="p-4 text-center text-gray-500">
          <p>No AI employees available. Please add employees to get started.</p>
        </div>
      </div>
    );
  }

  // Check if any tasks need human oversight
  const tasksNeedingOversight = tasks.filter(task => 
    task.status === 'failed' || task.status === 'need-help'
  );

  // Check if any tasks are in progress (available for chat)
  const tasksInProgress = tasks.filter(task => task.status === 'in-progress');

  const hasOversightNeeded = tasksNeedingOversight.length > 0;
  const hasTasksInProgress = tasksInProgress.length > 0;

  // Auto-dismiss notifications with countdown
  useEffect(() => {
    if (hasOversightNeeded && !dismissedOversight) {
      setOversightCountdown(5);
      const interval = setInterval(() => {
        setOversightCountdown(prev => {
          if (prev <= 1) {
            setDismissedOversight(true);
            return 5;
          }
          return prev - 1;
        });
      }, 1000);
      return () => clearInterval(interval);
    }
  }, [hasOversightNeeded, dismissedOversight]);

  useEffect(() => {
    if (hasTasksInProgress && !dismissedProgress) {
      setProgressCountdown(4);
      const interval = setInterval(() => {
        setProgressCountdown(prev => {
          if (prev <= 1) {
            setDismissedProgress(true);
            return 4;
          }
          return prev - 1;
        });
      }, 1000);
      return () => clearInterval(interval);
    }
  }, [hasTasksInProgress, dismissedProgress]);

  // Reset dismissed state when conditions change
  useEffect(() => {
    if (!hasOversightNeeded) {
      setDismissedOversight(false);
    }
  }, [hasOversightNeeded]);

  useEffect(() => {
    if (!hasTasksInProgress) {
      setDismissedProgress(false);
    }
  }, [hasTasksInProgress]);

  // Convert employees to dropdown options
  const employeeOptions = employees.map(employee => ({
    value: employee.id,
    label: employee.name,
    icon: <div className={`h-2 w-2 rounded-full ${
      employee.status === 'available' ? 'bg-green-500' :
      employee.status === 'offline' ? 'bg-gray-400' : 'bg-yellow-500'
    }`} />
  }));

  // Auto-resize textarea
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = '40px';
      textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 100)}px`;
    }
  }, [message]);

  // Focus the appropriate input based on expanded state
  useEffect(() => {
    if (isExpanded && textareaRef.current) {
      textareaRef.current.focus();
    } else if (!isExpanded && inputRef.current) {
      inputRef.current.focus();
    }
  }, [isExpanded]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (message.trim() && !disabled) {
      onSendMessage?.(message.trim(), currentEmployee);
      setMessage('');
      setAttachedFiles([]);
    }
  };

  const handleFileAttachment = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files) {
      setAttachedFiles(prev => [...prev, ...Array.from(files)]);
    }
  };

  const removeAttachedFile = (index: number) => {
    setAttachedFiles(prev => prev.filter((_, i) => i !== index));
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      if (e.shiftKey) {
        // Allow new line with Shift+Enter
        return;
      } else {
        // Submit with Enter
        e.preventDefault();
        handleSubmit(e);
      }
    }
  };

  const chatBarVariants = {
    minimized: {
      height: "auto",
      opacity: 1,
      y: 0,
      transition: {
        duration: 0.3,
        ease: [0.4, 0.0, 0.2, 1] as const
      }
    },
    expanded: {
      height: "auto",
      opacity: 1,
      y: 0,
      transition: {
        duration: 0.3,
        ease: [0.4, 0.0, 0.2, 1] as const
      }
    }
  };

  const containerVariants = {
    minimized: {
      opacity: 1,
      scale: 1,
      transition: { duration: 0.2 }
    },
    expanded: {
      opacity: 1,
      scale: 1,
      transition: { duration: 0.2 }
    }
  };

  return (
    <motion.div
      className={`w-full max-w-3xl mx-auto ${className}`}
      variants={chatBarVariants}
      initial="minimized"
      animate={isExpanded ? "expanded" : "minimized"}
    >
      <motion.div
        className="bg-white border border-gray-200 rounded-2xl shadow-lg overflow-hidden"
        variants={containerVariants}
      >
        {/* Oversight notification banner */}
        <AnimatePresence>
          {hasOversightNeeded && !dismissedOversight && (
            <motion.div 
              className="bg-amber-50 border-b border-amber-200 px-4 py-3"
              initial={{ opacity: 0, height: 0, y: -20 }}
              animate={{ opacity: 1, height: "auto", y: 0 }}
              exit={{ opacity: 0, height: 0, y: -20 }}
              transition={{ duration: 0.3, ease: "easeInOut" }}
            >
              <div className="flex items-center space-x-2 text-amber-800">
                <AlertCircle className="h-4 w-4 text-amber-600" />
                <div className="flex-1">
                  <p className="text-label">
                    {tasksNeedingOversight.length} task{tasksNeedingOversight.length > 1 ? 's' : ''} need{tasksNeedingOversight.length === 1 ? 's' : ''} your attention
                  </p>
                  <p className="text-caption text-amber-700 mt-0.5">
                    Review failed tasks or provide guidance for stuck AI employees
                  </p>
                </div>
                <div className="flex items-center space-x-2">
                  <span className="text-badge text-amber-600 bg-amber-100 px-2 py-1 rounded-full">
                    {oversightCountdown}s
                  </span>
                  <button 
                    className="text-amber-600 hover:text-amber-800 transition-colors"
                    onClick={() => setDismissedOversight(true)}
                    title="Dismiss notification"
                  >
                    <Eye className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Active Tasks Notification */}
        <AnimatePresence>
          {hasTasksInProgress && !hasOversightNeeded && !dismissedProgress && (
            <motion.div 
              className="bg-muted border-b border-border px-4 py-3"
              initial={{ opacity: 0, height: 0, y: -20 }}
              animate={{ opacity: 1, height: "auto", y: 0 }}
              exit={{ opacity: 0, height: 0, y: -20 }}
              transition={{ duration: 0.3, ease: "easeInOut" }}
            >
              <div className="flex items-center space-x-2 text-foreground">
                <div className="h-2 w-2 bg-primary rounded-full animate-pulse" />
                <div className="flex-1">
                  <p className="text-label">
                    {tasksInProgress.length} AI employee{tasksInProgress.length > 1 ? 's' : ''} actively working
                  </p>
                  <p className="text-caption text-muted-foreground mt-0.5">
                    Click the chat icon next to any in-progress task to communicate
                  </p>
                </div>
                <div className="flex items-center space-x-2">
                  <span className="text-badge text-primary bg-secondary px-2 py-1 rounded-full">
                    {progressCountdown}s
                  </span>
                  <button 
                    className="text-muted-foreground hover:text-primary transition-colors"
                    onClick={() => setDismissedProgress(true)}
                    title="Dismiss notification"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Header with expand/collapse button - only show if task has been created */}
        {taskCreated && (
          <div className="flex items-center justify-between px-4 py-3 border-b border-gray-100 bg-gray-50/50">
            <div className="flex items-center space-x-3">
              <div className={`h-2 w-2 rounded-full animate-pulse ${
                currentEmployee.status === 'available' ? 'bg-green-500' :
                currentEmployee.status === 'offline' ? 'bg-gray-400' : 'bg-yellow-500'
              }`} />
              <div className="flex flex-col">
                <span className="text-label text-gray-900">{currentEmployee.name}</span>
                <span className="text-caption text-gray-600">{currentEmployee.role}</span>
              </div>
              <span className={`text-xs px-2 py-1 rounded-full ${
                currentEmployee.status === 'available' ? 'bg-green-100 text-green-700' :
                currentEmployee.status === 'offline' ? 'bg-gray-100 text-gray-700' : 'bg-yellow-100 text-yellow-700'
              }`}>
                {currentEmployee.status}
              </span>
            </div>
            <button
              onClick={onExpandToggle}
              className="p-1.5 hover:bg-gray-100 rounded-lg transition-colors group"
            >
              {isExpanded ? (
                <ChevronDown className="h-4 w-4 text-gray-500 group-hover:text-gray-700" />
              ) : (
                <ChevronUp className="h-4 w-4 text-gray-500 group-hover:text-gray-700" />
              )}
            </button>
          </div>
        )}

        {isExpanded ? (
          // Full expanded form
          <form onSubmit={handleSubmit} className="p-3">
            {/* AI Employee Selector - Top Row */}
            <div className="mb-2">
              <InlineDropdown
                options={employeeOptions}
                value={currentEmployee.id}
                onChange={(employeeId) => {
                  const employee = employees.find(e => e.id === employeeId);
                  if (employee) {
                    selectEmployee(employee);
                  }
                }}
                placeholder="Select AI Employee"
                className="w-full"
              />
            </div>

            {/* Input Row */}
            <div className="flex items-end space-x-2">
              {/* Attachment button */}
              <div className="flex space-x-1">
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="p-1.5 text-gray-400 hover:text-gray-600 hover:bg-gray-50 rounded-lg transition-all duration-200"
                  title="Attach file"
                >
                  <Paperclip className="h-4 w-4" />
                </button>
                <input
                  ref={fileInputRef}
                  type="file"
                  multiple
                  onChange={handleFileAttachment}
                  className="hidden"
                  accept=".pdf,.doc,.docx,.txt,.xls,.xlsx,.ppt,.pptx,.jpg,.jpeg,.png"
                />
              </div>

              {/* Message input container */}
              <div className="flex-1 relative">
                <div className="relative">
                  <textarea
                    ref={textareaRef}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    onKeyDown={handleKeyDown}
                    placeholder={placeholder}
                    disabled={disabled}
                    className={`w-full min-h-[36px] max-h-[80px] px-3 py-2 text-sm bg-gray-50 border-0 rounded-lg resize-none focus:outline-none focus:bg-white placeholder-gray-500 transition-all duration-200 ${
                      disabled ? 'bg-gray-100 text-gray-500 cursor-not-allowed' : ''
                    }`}
                    rows={1}
                  />
                  
                  {/* Character count indicator */}
                  {message.length > 0 && (
                    <div className="absolute bottom-1.5 right-3 text-xs text-gray-400">
                      {message.length}/2000
                    </div>
                  )}
                </div>
              </div>

              {/* Action buttons */}
              <div className="flex items-end space-x-1">
                {/* Voice button */}
                <button
                  type="button"
                  className={`p-1.5 rounded-lg transition-all duration-200 ${
                    isRecording
                      ? 'text-red-500 bg-red-50 hover:bg-red-100'
                      : 'text-gray-400 hover:text-gray-600 hover:bg-gray-50'
                  }`}
                  onClick={() => setIsRecording(!isRecording)}
                  title="Voice message"
                >
                  <Mic className="h-4 w-4" />
                </button>

                {/* Send button */}
                <button
                  type="submit"
                  disabled={!message.trim() || disabled}
                  className={`p-1.5 rounded-lg transition-all duration-200 transform ${
                    message.trim() && !disabled
                      ? 'text-white bg-gray-600 hover:bg-[#3a3a3a] hover:scale-105 shadow-md hover:shadow-lg'
                      : 'text-gray-400 bg-gray-100 cursor-not-allowed'
                  }`}
                  title="Send message"
                >
                  <Send className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Attached Files Display */}
            {attachedFiles.length > 0 && (
              <div className="mt-3 space-y-2">
                <div className="text-xs font-medium text-gray-600">
                  Attached Files ({attachedFiles.length})
                </div>
                <div className="flex flex-wrap gap-2">
                  {attachedFiles.map((file, index) => (
                    <div
                      key={`${file.name}-${index}`}
                      className="flex items-center gap-2 bg-gray-100 rounded-lg px-3 py-1.5 text-xs"
                    >
                      <span className="truncate max-w-32">{file.name}</span>
                      <button
                        type="button"
                        onClick={() => removeAttachedFile(index)}
                        className="text-gray-400 hover:text-red-500 transition-colors"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Helper text */}
            {!taskCreated && (
              <div className="mt-2 text-center">
                <p className="text-xs text-gray-500">
                  Press <kbd className="px-1.5 py-0.5 bg-gray-100 rounded text-xs">Enter</kbd> to send, 
                  <kbd className="px-1.5 py-0.5 bg-gray-100 rounded text-xs ml-1">Shift + Enter</kbd> for new line
                </p>
              </div>
            )}
          </form>
        ) : (
          // Minimized version - compact single row with input
          <form onSubmit={handleSubmit} className="p-3">
            <div className="flex items-center space-x-3">
              <div className={`h-2 w-2 rounded-full flex-shrink-0 ${
                currentEmployee.status === 'available' ? 'bg-green-500' :
                currentEmployee.status === 'offline' ? 'bg-gray-400' : 'bg-yellow-500'
              }`} />
              
              {/* Compact input field */}
              <div className="flex-1 relative">
                <input
                  ref={inputRef}
                  type="text"
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      handleSubmit(e);
                    }
                  }}
                  placeholder={`Message ${currentEmployee.name}...`}
                  disabled={disabled}
                  className={`w-full px-3 py-2 text-sm bg-gray-50 border-0 rounded-lg focus:outline-none focus:bg-white placeholder-gray-500 transition-all duration-200 ${
                    disabled ? 'bg-gray-100 text-gray-500 cursor-not-allowed' : ''
                  }`}
                />
              </div>

              {/* Send button */}
              <button
                type="submit"
                disabled={!message.trim() || disabled}
                className={`p-2 rounded-lg transition-all duration-200 transform flex-shrink-0 ${
                  message.trim() && !disabled
                    ? 'text-white bg-gray-600 hover:bg-[#3a3a3a] hover:scale-105 shadow-md hover:shadow-lg'
                    : 'text-gray-400 bg-gray-100 cursor-not-allowed'
                }`}
                title="Send message"
              >
                <Send className="h-4 w-4" />
              </button>

              {/* Expand button */}
              <button
                type="button"
                onClick={() => onExpandToggle?.()}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors group flex-shrink-0"
                title="Expand chat"
              >
                <ChevronUp className="h-4 w-4 text-gray-400 group-hover:text-gray-600" />
              </button>
            </div>
          </form>
        )}
      </motion.div>
    </motion.div>
  );
};

export default AIChatBar;
