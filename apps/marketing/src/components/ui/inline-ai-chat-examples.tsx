import { InlineAIChat, MicroAIChat } from '@/components/ui/inline-ai-chat';

// Example usage of the minimal AI chat components

export function InlineAIChatExamples() {
  const handleMessage = (message: string) => {
    console.log('AI Chat message:', message);
    // Handle the message - could send to API, create task, etc.
  };

  return (
    <div className="space-y-8 p-6 max-w-2xl">
      <div>
        <h3 className="text-lg font-semibold mb-4">Inline AI Chat Examples</h3>
        
        {/* Standard inline chat */}
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Standard Inline AI Chat
            </label>
            <InlineAIChat 
              onMessage={handleMessage}
              placeholder="Ask AI anything..."
              className="max-w-md"
            />
          </div>

          {/* Compact inline chat */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Auto-focus Inline Chat
            </label>
            <InlineAIChat 
              onMessage={handleMessage}
              placeholder="Quick question..."
              className="max-w-sm"
              autoFocus
            />
          </div>

          {/* Micro chat - expands on click */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Micro AI Chat (Expandable)
            </label>
            <MicroAIChat 
              onMessage={handleMessage}
              placeholder="Ask..."
            />
          </div>
        </div>
      </div>

      {/* Usage in different contexts */}
      <div className="space-y-4">
        <h4 className="font-medium text-gray-900">Usage Examples</h4>
        
        {/* In a card */}
        <div className="bg-white border border-gray-200 rounded-lg p-4">
          <div className="flex items-center justify-between mb-3">
            <h5 className="font-medium">Project Analysis</h5>
            <MicroAIChat onMessage={handleMessage} />
          </div>
          <p className="text-sm text-gray-600">
            This project needs strategic review and market analysis...
          </p>
        </div>

        {/* In a toolbar */}
        <div className="bg-gray-50 border border-gray-200 rounded-lg p-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <button className="px-3 py-1 text-sm bg-white border border-gray-200 rounded hover:bg-gray-50">
                Edit
              </button>
              <button className="px-3 py-1 text-sm bg-white border border-gray-200 rounded hover:bg-gray-50">
                Share
              </button>
            </div>
            <InlineAIChat 
              onMessage={handleMessage}
              placeholder="AI assistance..."
              className="max-w-xs"
            />
          </div>
        </div>

        {/* Inline in text */}
        <div className="bg-white border border-gray-200 rounded-lg p-4">
          <p className="text-sm text-gray-700 mb-2">
            Need help with analysis? 
            <span className="ml-2">
              <MicroAIChat onMessage={handleMessage} />
            </span>
          </p>
        </div>
      </div>
    </div>
  );
}

// Hook for easy integration
export function useInlineAI() {
  const handleAIMessage = async (message: string) => {
    // This would typically integrate with your AI service
    console.log('Processing AI request:', message);
    
    // Example: Create task, send to API, etc.
    // await createTask(message);
    // await sendToAI(message);
    
    return { success: true, response: 'Task created successfully' };
  };

  return { handleAIMessage };
}
