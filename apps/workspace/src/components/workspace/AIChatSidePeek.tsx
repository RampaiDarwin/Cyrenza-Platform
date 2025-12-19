import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X } from 'lucide-react';
import { AnimatedAIChat } from '@/components/ui/animated-ai-chat';
import TaskViewPanel from '@/components/ai-employee/TaskViewPanel';
import { useWorkspace } from '@/store/workspace';
import { useThemeStore } from '@/store/theme';

interface AIChatSidePeekProps {
  isOpen: boolean;
  onClose: () => void;
  onFloatingChange?: (isFloating: boolean) => void;
}

export const AIChatSidePeek: React.FC<AIChatSidePeekProps> = ({ isOpen, onClose }) => {
  const { 
    activeTaskId, 
    currentRoute, 
    currentProject, 
    currentWorkflowName 
  } = useWorkspace();
  const { resolvedTheme } = useThemeStore();
  const isDark = resolvedTheme === 'dark';
  const [showAIWorkPanel, setShowAIWorkPanel] = useState(false);
  const [currentUserMessage, setCurrentUserMessage] = useState<string>('');

  // Get adaptive header title based on current workspace context
  const getAdaptiveTitle = () => {
    if (currentRoute === 'home') {
      return 'Home';
    } else if (currentRoute === 'projects') {
      if (currentProject) {
        return currentProject.name || 'Project';
      }
      return 'Projects';
    } else if (currentRoute === 'builder') {
      if (currentWorkflowName && currentWorkflowName.trim()) {
        return currentWorkflowName;
      }
      return 'Builder';
    } else if (currentRoute === 'resources') {
      return 'Wiki';
    } else if (currentRoute === 'insights') {
      return 'Insights';
    }
    return 'Workspace';
  };

  // Handle when user sends a message - show AI work panel
  const handleAIMessage = (message: string) => {
    console.log('🤖 User sent message in SidePeek, showing AI work panel:', message);
    setCurrentUserMessage(message);
    setShowAIWorkPanel(true);
  };

  // Reset state when closed
  React.useEffect(() => {
    if (!isOpen) {
      setShowAIWorkPanel(false);
      setCurrentUserMessage('');
    }
  }, [isOpen]);

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Floating Side Peek Panel */}
          <motion.div
            initial={{ scale: 0.95, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.95, opacity: 0 }}
            transition={{ type: 'spring', damping: 30, stiffness: 300 }}
            className={`fixed right-6 bottom-6 w-[480px] h-[480px] rounded-xl shadow-2xl z-50 flex flex-col ${
              isDark 
                ? 'bg-[#1a1a1a] border border-[#2a2a2a]' 
                : 'bg-white border border-gray-200'
            }`}
          >
            {/* Header */}
            <div className={`flex items-center justify-between px-4 py-3 flex-shrink-0 border-b ${
              isDark ? 'border-[#2a2a2a]' : 'border-gray-100'
            }`}>
              <h3 className={`text-sm font-normal tracking-tighter ${
                isDark ? 'text-white' : 'text-gray-900'
              }`}>
                {getAdaptiveTitle()}
              </h3>
              <button
                onClick={onClose}
                className={`p-1 rounded transition-colors ${
                  isDark ? 'hover:bg-[#3a3a3a]' : 'hover:bg-gray-100'
                }`}
                title="Close"
              >
                <X className={`w-4 h-4 ${isDark ? 'text-gray-400' : 'text-gray-500'}`} />
              </button>
            </div>

            {/* Content */}
            <div className="flex-1 flex flex-col min-h-0">
              {showAIWorkPanel ? (
                /* Conversation + Work Interface */
                <div className="h-full flex flex-col">
                  {/* AI Work Panel - Shows what AI is doing */}
                  <div className="flex-1 min-h-0 overflow-y-auto px-4 py-4">
                    {activeTaskId ? (
                      <TaskViewPanel taskId={activeTaskId} userMessage={currentUserMessage} />
                    ) : (
                      <div className={`flex items-center justify-center h-full ${
                        isDark ? 'text-gray-400' : 'text-gray-500'
                      }`}>
                        <p className="text-sm font-normal tracking-tighter">No active task. Start a conversation to create a task.</p>
                      </div>
                    )}
                  </div>

                  {/* Chat Input - Always visible at bottom */}
                  <div className="flex-shrink-0 p-4">
                    <AnimatedAIChat
                      compact={true}
                      showFileUpload={true}
                      hideEmployeeSelector={true}
                      onMessage={handleAIMessage}
                      placeholder="Continue conversation..."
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
