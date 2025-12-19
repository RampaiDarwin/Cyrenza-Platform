import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { AnimatedAIChat } from '@/components/ui/animated-ai-chat';
import TaskViewPanel from '@/components/ai-employee/TaskViewPanel';
import { useWorkspace } from '@/store/workspace';
import { useAIEmployeesStore } from '@/store/uiStore';
import { useAuthStore } from '@/store';
import { useThemeStore } from '@/store/theme';
import { chatAPI } from '@/services';

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  taskId?: string;
  executionId?: string;
  timestamp: Date;
}

export const Home: React.FC = () => {
  const { currentWorkspace, navigateToTaskView } = useWorkspace();
  const { selectedEmployee } = useAIEmployeesStore();
  const { user } = useAuthStore();
  const { resolvedTheme } = useThemeStore();
  const isDark = resolvedTheme === 'dark';
  const [conversationHistory, setConversationHistory] = useState<ChatMessage[]>([]);
  const [conversationId, setConversationId] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [showAIWorkPanel, setShowAIWorkPanel] = useState(false);
  
  // Dynamic welcome message with variety - Always greetings, never "goodnight"
  const [welcomeMessage] = useState(() => {
    const hour = new Date().getHours();
    const userName = user?.name?.split(' ')[0] || 'there';
    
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
    
    return greetings[Math.floor(Math.random() * greetings.length)];
  });
  
  // Handle when user sends a message - add to conversation and call backend
  const handleAIMessage = async (message: string) => {
    console.log('💬 User sent message:', message);
    
    // Show AI work panel immediately
    setShowAIWorkPanel(true);
    
    // Add user message to conversation (optimistically)
    const tempUserMessage: ChatMessage = {
      id: `temp-user-${Date.now()}`,
      role: 'user',
      content: message,
      timestamp: new Date()
    };
    
    setConversationHistory(prev => [...prev, tempUserMessage]);
    setIsProcessing(true);
    
    try {
      // ✅ REAL BACKEND CALL: Chat API (NOT unified service pattern)
      // POST /api/v1/chat/send
      const response = await chatAPI.sendMessage({
        message,
        conversation_id: conversationId || undefined,
        context: {
          workspace_id: currentWorkspace?.id || 'default_workspace',
        }
      });
      
      console.log('✅ Chat API response:', response);
      
      // Update conversation ID if this was first message
      if (!conversationId && response.data.conversation_id) {
        setConversationId(response.data.conversation_id);
      }
      
      // Replace temp user message with real one from backend
      setConversationHistory(prev => {
        const withoutTemp = prev.filter(m => m.id !== tempUserMessage.id);
        
        const realUserMessage: ChatMessage = {
          id: response.data.user_message.id,
          role: 'user',
          content: response.data.user_message.content,
          timestamp: new Date(response.data.user_message.timestamp)
        };
        
        const aiMessage: ChatMessage = {
          id: response.data.ai_response.id,
          role: 'assistant',
          content: response.data.ai_response.content,
          taskId: response.data.task_created?.task_id,
          executionId: response.data.task_created?.execution_id,
          timestamp: new Date(response.data.ai_response.timestamp)
        };
        
        return [...withoutTemp, realUserMessage, aiMessage];
      });
      
      // If AI created a task, navigate to task view with REAL execution_id
      if (response.data.task_created?.execution_id) {
        console.log('[CHAT] Task created with execution_id:', response.data.task_created.execution_id);
        navigateToTaskView(response.data.task_created.execution_id);
      }
      
    } catch (error) {
      console.error('[CHAT] Failed to send message:', error);
      
      // Remove optimistic message and add error message
      setConversationHistory(prev => {
        const withoutTemp = prev.filter(m => m.id !== tempUserMessage.id);
        
        const errorMessage: ChatMessage = {
          id: `error-${Date.now()}`,
          role: 'assistant',
          content: 'Sorry, I encountered an error processing your request. Please try again.',
          timestamp: new Date()
        };
        
        return [...withoutTemp, errorMessage];
      });
      
      setShowAIWorkPanel(false);
    } finally {
      setIsProcessing(false);
    }
  };

  console.log('🏠 Home rendering:', {
    conversationCount: conversationHistory.length,
    currentWorkspace: !!currentWorkspace,
    selectedEmployee: selectedEmployee?.name,
    showAIWorkPanel
  });
  
  return (
    <div className={`h-full flex flex-col overflow-hidden overscroll-none transition-colors duration-200 ${isDark ? 'bg-[#121212]' : 'bg-white'}`}>
      {showAIWorkPanel ? (
        /* Unified Conversation/Work Interface - Chat + AI Work Panel Together */
        <div className="h-full flex flex-col">
          {/* AI Work Panel - Shows what AI is doing (scrollable area) */}
          <div className="flex-1 overflow-y-auto px-4 pb-4 overscroll-none">
            <div className="max-w-2xl mx-auto py-4">
              {conversationHistory.length > 0 && conversationHistory[conversationHistory.length - 1].executionId ? (
                <TaskViewPanel 
                  taskId={conversationHistory[conversationHistory.length - 1].executionId!} 
                  userMessage={conversationHistory[conversationHistory.length - 1].content}
                />
              ) : (
                <div className="flex items-center justify-center min-h-[400px] text-gray-500">
                  {isProcessing ? (
                    <div className="flex flex-col items-center gap-3">
                      <div className="flex gap-1">
                        <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></span>
                        <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></span>
                        <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></span>
                      </div>
                      <p className="text-body-small">Processing your request...</p>
                    </div>
                  ) : (
                    <p className="text-body-small">Waiting for AI response...</p>
                  )}
                </div>
              )}
            </div>
          </div>
          
          {/* Chat Input - Always visible at bottom during work (sticky bottom) */}
          <div className={`flex-shrink-0 transition-colors duration-200 ${isDark ? 'bg-[#121212]' : 'bg-white'}`}>
            <div className="max-w-3xl mx-auto p-4">
              <AnimatedAIChat 
                onMessage={handleAIMessage} 
                placeholder="Continue conversation or provide additional instructions..."
                disabled={isProcessing}
              />
            </div>
          </div>
        </div>
      ) : (
        /* Initial Welcome View - Before any conversation starts */
        <div className="flex flex-col h-full justify-center items-center px-4 -mt-24">
          <motion.div 
            className="w-full max-w-3xl"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5, delay: 0.1 }}
          >
            {/* Header with Welcome Message */}
            <div className="text-center mb-8">
              {/* Dynamic Welcome Message */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.2 }}
                className="mb-6"
              >
                <h1 className={`heading-secondary ${isDark ? 'text-gray-100' : 'text-black'}`}>
                  {welcomeMessage}
                </h1>
              </motion.div>
            </div>
            <AnimatedAIChat 
              onMessage={handleAIMessage}
              disabled={isProcessing}
            />
          </motion.div>
        </div>
      )}
    </div>
  );
};
