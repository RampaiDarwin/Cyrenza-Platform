import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { AnimatedAIChat } from '@/components/ui/animated-ai-chat';
import TaskViewPanel from '@/components/ai-employee/TaskViewPanel';
import { useWorkspace } from '@/store/workspace';
import { useAIEmployeesStore } from '@/store/uiStore';
import { useAuthStore } from '@/store';
import CyrenzaLogo from '@/assets/cyrenza-logo.svg';

export const WorkspaceHome: React.FC = () => {
  const { showTaskView, activeTaskId, currentWorkspace, navigateToTaskView } = useWorkspace();
  const { employees } = useAIEmployeesStore();
  const { user } = useAuthStore();
  const [hasInitialized, setHasInitialized] = useState(true); // Start as true to avoid loading states
  const [showAIWorkPanel, setShowAIWorkPanel] = useState(false); // Local state to show AI work panel
  const [currentUserMessage, setCurrentUserMessage] = useState<string>(''); // Track current user input
  
  // Dynamic welcome message with variety - Always greetings, never "goodnight"
  // Use useState with function initializer to set greeting only once on mount
  const [welcomeMessage] = useState(() => {
    const hour = new Date().getHours();
    const userName = user?.name?.split(' ')[0] || 'there'; // Get first name or fallback
    
    // Array of greeting variations for each time period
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
    
    // Select random greeting based on time of day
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
    
    // Return random greeting from the appropriate array
    return greetings[Math.floor(Math.random() * greetings.length)];
  });
  
  // Force initialization to true immediately to prevent any loading flickers
  useEffect(() => {
    setHasInitialized(true);
  }, []);

  // Handle when user sends a message - create task and show AI work panel
  const handleAIMessage = async (message: string) => {
    if (!message.trim()) return;
    
    setCurrentUserMessage(message);
    setShowAIWorkPanel(true);
    
    // Create a task for this message
    const taskId = `task-${Date.now()}`;
    
    // Navigate to task view - this will create the task if it doesn't exist
    navigateToTaskView(taskId);
  };

  console.log('🔥 WorkspaceQuickTask rendering:', {
    showTaskView,
    activeTaskId,
    currentWorkspace: !!currentWorkspace,
    employeesCount: employees.length,
    hasInitialized
  });
  
  // Skip loading state - render content immediately
  // if (!hasInitialized && (!currentWorkspace || employees.length === 0)) {
  //   return (
  //     <div className="h-full flex items-center justify-center">
  //       <div className="text-center">
  //         <DotLoader 
  //           frames={[
  //             [24], // Center
  //             [17, 25, 23, 31], // Diamond
  //             [10, 16, 18, 30, 32, 38], // Larger diamond
  //             [3, 11, 9, 37, 39, 45], // Full diamond
  //           ]}
  //           isPlaying={true}
  //           duration={250}
  //           className="mx-auto mb-3"
  //           dotClassName="bg-gray-300 [&.active]:bg-gray-700 h-2 w-2"
  //         />
  //         <p className="text-gray-500 text-sm font-normal tracking-tighter">Loading...</p>
  //       </div>
  //     </div>
  //   );
  // }

  return (
    <div className="h-full flex flex-col overflow-hidden">
      {showAIWorkPanel ? (
        /* Unified Conversation/Work Interface - Chat + AI Work Panel Together */
        <div className="h-full flex flex-col">
          {/* AI Work Panel - Shows what AI is doing (scrollable area) */}
          <div className="flex-1 overflow-y-auto px-4 pb-4">
            <div className="max-w-2xl mx-auto py-4">
              {activeTaskId ? (
                <TaskViewPanel taskId={activeTaskId} userMessage={currentUserMessage} />
              ) : (
                <div className="flex items-center justify-center min-h-[400px] text-gray-500">
                  <p>No active task. Start a conversation to create a task.</p>
                </div>
              )}
            </div>
          </div>
          
          {/* Chat Input - Always visible at bottom during work (sticky bottom) */}
          <div className="flex-shrink-0 border-t border-gray-200 bg-white shadow-lg">
            <div className="max-w-2xl mx-auto p-4">
              <AnimatedAIChat 
                onMessage={handleAIMessage} 
                placeholder="Continue conversation or provide additional instructions..."
              />
            </div>
          </div>
        </div>
      ) : (
        /* Initial Welcome View - Before any conversation starts */
        <div className="flex flex-col h-full justify-center items-center px-4 -mt-24">
          <motion.div 
            className="w-full max-w-2xl"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5, delay: 0.1 }}
          >
            {/* Header with Logo and Welcome Message */}
            <div className="text-center mb-8">
              <div className="flex items-center justify-center gap-1 mb-6">
                <img 
                  src={CyrenzaLogo} 
                  alt="Cyrenza" 
                  className="h-16 w-auto"
                />
              </div>
              
              {/* Dynamic Welcome Message */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.2 }}
                className="mb-6"
              >
                <h1 className="heading-secondary text-black">
                  {welcomeMessage}
                </h1>
              </motion.div>
            </div>
            <AnimatedAIChat onMessage={handleAIMessage} />
          </motion.div>
        </div>
      )}
    </div>
  );
};
