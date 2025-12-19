import React from 'react';
import { motion } from 'framer-motion';
import { AnimatedAIChat } from '@/components/ui/animated-ai-chat';

interface WorkspaceChatProps {
  onSendMessage?: (message: string) => void;
  isProcessing?: boolean;
}

export const WorkspaceChat: React.FC<WorkspaceChatProps> = ({
  onSendMessage,
  isProcessing = false
}) => {
  return (
    <motion.div
      className="w-full max-w-4xl mx-auto h-[600px] overscroll-none"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, ease: "easeInOut" }}
    >
      <div className="h-full bg-white border border-gray-200 rounded-lg shadow-sm overflow-hidden">
        <AnimatedAIChat 
          onMessage={onSendMessage}
          placeholder={
            isProcessing 
              ? "AI is processing your request..." 
              : "Message Cyrenza AI..."
          }
        />
      </div>
    </motion.div>
  );
};

export default WorkspaceChat;
