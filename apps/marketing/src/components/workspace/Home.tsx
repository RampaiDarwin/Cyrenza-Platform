import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { AnimatedAIChat } from '@/components/ui/animated-ai-chat';
import TaskViewPanel from '@/components/ai-employee/TaskViewPanel';
import { useWorkspace } from '@/store/workspace';
import { useAIEmployeesStore } from '@/store/uiStore';
import CyrenzaLogo from '@/assets/cyrenza-logo.svg';

export const Home: React.FC = () => {
  const { showTaskView, activeTaskId, currentWorkspace, showSidePeek } = useWorkspace();
  const { employees } = useAIEmployeesStore();
  const [hasInitialized, setHasInitialized] = useState(true); // Start as true to avoid loading states
  const [showAIWorkPanel, setShowAIWorkPanel] = useState(false); // Local state to show AI work panel
  const [currentUserMessage, setCurrentUserMessage] = useState<string>(''); // Track current user input
  
  // Force initialization to true immediately to prevent any loading flickers
  useEffect(() => {
    setHasInitialized(true);
  }, []);

  // Handle when user sends a message - show AI work panel
  const handleAIMessage = (message: string) => {
    console.log('🤖 User sent message, showing AI work panel:', message);
    setCurrentUserMessage(message);
    setShowAIWorkPanel(true);
    
    // For testing - trigger a simulated task execution using the workspace store
    const { runTaskDirectly } = useWorkspace.getState();
    runTaskDirectly({
      id: `task-${Date.now()}`,
      title: 'AI Analysis Request',
      description: message,
      aiEmployee: 'cy-strategic-analyst',
      status: 'not-started',
      priority: 'high',
      source: 'chat',
      createdFromChat: true
    });
  };

  console.log('🔥 Home rendering:', {
    showTaskView,
    activeTaskId,
    currentWorkspace: !!currentWorkspace,
    employeesCount: employees.length,
    hasInitialized
  });
  
  return (
    <div className="h-full flex flex-col">
      {showAIWorkPanel ? (
        /* Dynamic Layout - Adjusts based on SidePeek state */
        <motion.div 
          className="h-full flex flex-col"
          layout
          transition={{ duration: 0.3, ease: "easeInOut" }}
        >
          {/* AI Work Panel - Dynamically sized based on SidePeek */}
          <div className={`flex-1 min-h-0 transition-all duration-300 ${
            showSidePeek 
              ? 'px-4' // Normal padding when SidePeek is open 
              : 'px-4' // Normal padding when SidePeek is closed
          }`}>
            <div className={`mx-auto h-full transition-all duration-300 ${
              showSidePeek 
                ? 'max-w-full' // Use available space when SidePeek is open
                : 'max-w-4xl' // Full width when SidePeek is closed
            }`}>
              {activeTaskId ? (
                <TaskViewPanel taskId={activeTaskId} userMessage={currentUserMessage} />
              ) : (
                <div className="flex items-center justify-center h-full text-gray-500">
                  <p>No active task. Start a conversation to create a task.</p>
                </div>
              )}
            </div>
          </div>
          
          {/* Chat Input - Always visible at bottom, also dynamically sized */}
          <div className={`flex-shrink-0 transition-all duration-300 ${
            showSidePeek 
              ? 'p-4' // Normal padding when SidePeek is open
              : 'p-4' // Normal padding when SidePeek is closed
          }`}>
            <div className={`mx-auto transition-all duration-300 ${
              showSidePeek 
                ? 'max-w-full' // Use available space when SidePeek is open
                : 'max-w-4xl' // Full width when SidePeek is closed
            }`}>
              <AnimatedAIChat 
                onMessage={handleAIMessage} 
                placeholder="Continue conversation or provide additional instructions..."
              />
            </div>
          </div>
        </motion.div>
      ) : (
        /* Initial Welcome View - Before any conversation starts */
        <div className="flex flex-col h-full justify-center items-center px-4 -mt-24">
          <motion.div 
            className={`w-full transition-all duration-300 ${
              showSidePeek ? 'max-w-full' : 'max-w-4xl'
            }`}
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5, delay: 0.1 }}
          >
            {/* Header and Chat as unified group */}
            <div className="text-center mb-8">
              <div className="flex items-center justify-center gap-1 mb-8">
                <img 
                  src={CyrenzaLogo} 
                  alt="Cyrenza" 
                  className="h-16 w-auto"
                />
              </div>
            </div>
            <AnimatedAIChat onMessage={handleAIMessage} />
          </motion.div>
        </div>
      )}
    </div>
  );
};
