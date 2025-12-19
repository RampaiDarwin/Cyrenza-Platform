import { useEffect, useState } from 'react';
import { InlineAIChat } from './inline-ai-chat';
import { useWorkspace } from '@/store/workspace';

export function GlobalKeyboardHandler() {
  const [showInlineAI, setShowInlineAI] = useState(false);
  const { createTaskFromChat } = useWorkspace();

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Cmd+P (Mac) or Ctrl+P (Windows/Linux)
      if ((e.metaKey || e.ctrlKey) && e.key === 'p') {
        e.preventDefault();
        setShowInlineAI(true);
      }

      // Escape to close
      if (e.key === 'Escape' && showInlineAI) {
        e.preventDefault();
        setShowInlineAI(false);
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [showInlineAI]);

  const handleAIMessage = async (message: string) => {
    try {
      // Create task from AI message
      await createTaskFromChat(message, 'strategic-advisor');
      
      // Close the inline AI chat
      setShowInlineAI(false);
    } catch (error) {
      console.error('Failed to create task from AI message:', error);
    }
  };

  if (!showInlineAI) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center">
      <div className="bg-white shadow-xl border border-gray-200 p-6 w-full max-w-lg mx-4">
        <div className="mb-4">
          <h3 className="text-lg font-semibold text-gray-900 mb-2">
            Quick AI Assistant
          </h3>
          <p className="text-sm text-gray-600">
            Ask your AI assistant anything or create a task
          </p>
        </div>
        
        <InlineAIChat 
          onMessage={handleAIMessage}
          placeholder="What can I help you with?"
          className="w-full"
          autoFocus
        />
        
        <div className="mt-4 flex items-center justify-between text-xs text-gray-500">
          <div className="flex items-center space-x-4">
            <span>⌘P to open</span>
            <span>Esc to close</span>
          </div>
          <span>Powered by AI</span>
        </div>
      </div>
    </div>
  );
}
