import React, { useState, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X } from 'lucide-react';
import { AnimatedAIChat } from '@/components/ui/animated-ai-chat';
import TaskViewPanel from '@/components/ai-employee/TaskViewPanel';
import { useWorkspace, useThemeStore } from '@/stores';

interface AIChatSidePeekProps {
  isOpen: boolean;
  onClose: () => void;
  onFloatingChange?: (isFloating: boolean) => void;
}

const MIN_WIDTH = 320;
const MAX_WIDTH = 800;
const DEFAULT_WIDTH = 400;

export const AIChatSidePeek: React.FC<AIChatSidePeekProps> = ({ isOpen, onClose }) => {
  const { activeTaskId } = useWorkspace();
  const { resolvedTheme } = useThemeStore();
  const isDark = resolvedTheme === 'dark';
  const [showAIWorkPanel, setShowAIWorkPanel] = useState(false);
  const [currentUserMessage, setCurrentUserMessage] = useState<string>('');
  const [panelWidth, setPanelWidth] = useState(DEFAULT_WIDTH);
  const [isResizing, setIsResizing] = useState(false);
  const panelRef = useRef<HTMLDivElement>(null);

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
          {/* Full Height Side Peek Panel */}
          <motion.div
            ref={panelRef}
            initial={{ x: 20, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: 20, opacity: 0 }}
            transition={{ duration: 0.2, ease: 'easeOut' }}
            style={{ width: panelWidth }}
            className={`fixed top-0 bottom-0 right-0 z-50 flex flex-col border-l ${
              isDark 
                ? 'bg-[#121212] border-[#2a2a2a]' 
                : 'bg-white border-gray-200'
            }`}
          >
            {/* Resize Handle - wider hit area for easier grabbing, slim visual */}
            <div
              onMouseDown={handleMouseDown}
              className="absolute left-0 top-0 bottom-0 w-3 cursor-ew-resize z-10 group"
            >
              <div className={`absolute left-0 top-0 bottom-0 w-1 transition-colors ${
                isResizing 
                  ? isDark ? 'bg-gray-600' : 'bg-gray-300'
                  : isDark ? 'group-hover:bg-gray-600' : 'group-hover:bg-gray-300'
              }`} />
            </div>

            {/* Controls */}
            <div className="flex items-center justify-end px-4 py-3 flex-shrink-0">
              <div className="flex items-center gap-1">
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
