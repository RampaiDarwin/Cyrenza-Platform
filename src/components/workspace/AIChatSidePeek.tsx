import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronsRight, Minimize2, Maximize2 } from 'lucide-react';
import { AnimatedAIChat } from '@/components/ui/animated-ai-chat';
import TaskViewPanel from '@/components/ai-employee/TaskViewPanel';
import { useWorkspace } from '@/store/workspace';

interface AIChatSidePeekProps {
  isOpen: boolean;
  onClose: () => void;
  onFloatingChange?: (isFloating: boolean) => void;
}

export const AIChatSidePeek: React.FC<AIChatSidePeekProps> = ({ isOpen, onClose, onFloatingChange }) => {
  const { 
    activeTaskId, 
    currentRoute, 
    currentProject, 
    currentWorkflowName 
  } = useWorkspace();
  const [showAIWorkPanel, setShowAIWorkPanel] = useState(false);
  const [currentUserMessage, setCurrentUserMessage] = useState<string>('');
  const [isFloating, setIsFloating] = useState(false);

  // Notify parent when floating state changes
  const handleFloatingToggle = () => {
    const newFloatingState = !isFloating;
    setIsFloating(newFloatingState);
    onFloatingChange?.(newFloatingState);
  };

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
          {/* Side Peek Panel */}
          <motion.div
            initial={isFloating ? { scale: 0.95, opacity: 0 } : { x: '100%' }}
            animate={isFloating ? { scale: 1, opacity: 1 } : { x: 0 }}
            exit={isFloating ? { scale: 0.95, opacity: 0 } : { x: '100%' }}
            transition={{ type: 'spring', damping: 30, stiffness: 300 }}
            className={
              isFloating
                ? "fixed right-6 bottom-6 w-[400px] h-[500px] bg-white border border-gray-200 rounded-xl shadow-2xl z-50 flex flex-col"
                : "fixed right-0 top-0 h-full w-[30vw] bg-white border-l border-gray-200 shadow-2xl z-50 flex flex-col"
            }
            drag={isFloating}
            dragConstraints={{ left: 0, right: 0, top: 0, bottom: 0 }}
            dragElastic={0.1}
          >
            {/* Header */}
            <div className="flex items-center justify-between px-4 py-3 flex-shrink-0">
              <h3 className="text-body font-normal tracking-tighter text-gray-900">
                {getAdaptiveTitle()}
              </h3>
              <div className="flex items-center gap-1">
                <button
                  onClick={handleFloatingToggle}
                  className="p-1 hover:bg-gray-100 rounded transition-colors"
                  title={isFloating ? "Dock to side" : "Float window"}
                >
                  {isFloating ? (
                    <Maximize2 className="w-4 h-4 text-gray-500" />
                  ) : (
                    <Minimize2 className="w-4 h-4 text-gray-500" />
                  )}
                </button>
                <button
                  onClick={onClose}
                  className="p-1 hover:bg-gray-100 rounded transition-colors"
                  title="Close"
                >
                  <ChevronsRight className="w-4 h-4 text-gray-500" />
                </button>
              </div>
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
                      <div className="flex items-center justify-center h-full text-gray-500">
                        <p className="text-body-small">No active task. Start a conversation to create a task.</p>
                      </div>
                    )}
                  </div>

                  {/* Chat Input - Always visible at bottom */}
                  <div className="flex-shrink-0 p-4">
                    <AnimatedAIChat
                      compact={true}
                      showFileUpload={true}
                      hideEmployeeSelector={true}
                      hideCommands={true}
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
                    hideCommands={true}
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
