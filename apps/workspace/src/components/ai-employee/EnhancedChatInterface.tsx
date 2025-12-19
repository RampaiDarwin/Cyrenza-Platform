import React, { useState, useRef, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Send, User, Paperclip, Mic, X } from 'lucide-react';
import { useAIEmployeesStore } from '@/store';
import { Button } from '@/components/ui/button';
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle 
} from '@/components/ui/Dialog';
import cyrenzaLogo from '@/assets/cyrenza-logo.svg';
import type { AIEmployee } from '@/types';

interface ChatMessage {
  id: string;
  content: string;
  type: 'user' | 'ai';
  timestamp: Date;
  employee?: AIEmployee;
}

interface EnhancedChatInterfaceProps {
  onSendMessage?: (message: string, selectedEmployee?: AIEmployee) => void;
  placeholder?: string;
  className?: string;
  disabled?: boolean;
  messages?: ChatMessage[];
  fixedHeight?: boolean;
}

const EnhancedChatInterface: React.FC<EnhancedChatInterfaceProps> = ({
  onSendMessage,
  placeholder = "Ask your AI employee to help with tasks...",
  className = "",
  disabled = false,
  messages = [],
  fixedHeight = false,
}) => {
  const [message, setMessage] = useState('');
  const [isRecording, setIsRecording] = useState(false);
  const [isFileUploadOpen, setIsFileUploadOpen] = useState(false);
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const { employees } = useAIEmployeesStore();
  const currentEmployee = employees.length > 0 ? employees[0] : null;

  // Auto-scroll to bottom when new messages arrive
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // Auto-resize textarea
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = '44px';
      textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 120)}px`;
    }
  }, [message]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (message.trim() && !disabled && currentEmployee) {
      onSendMessage?.(message.trim(), currentEmployee);
      setMessage('');
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      if (e.shiftKey) {
        return; // Allow new line with Shift+Enter
      } else {
        e.preventDefault();
        handleSubmit(e);
      }
    }
  };

  const handleFileUpload = () => {
    setIsFileUploadOpen(true);
  };

  const handleFileSelect = (files: File[]) => {
    setSelectedFiles(files);
    setIsFileUploadOpen(false);
    // TODO: Process uploaded files and add to message context
    console.log('Files selected:', files);
  };

  const handleRemoveFile = (index: number) => {
    setSelectedFiles(prev => prev.filter((_, i) => i !== index));
  };

  // User Avatar Component - Rounded gradient square
  const UserAvatar = () => (
    <div className="flex-shrink-0 w-8 h-8 rounded-lg user-avatar-gradient flex items-center justify-center shadow-sm">
      <User className="h-4 w-4 text-white" />
    </div>
  );

  // AI Assistant Avatar - Notion-like with Cyrenza logo and subtle animation
  const AIAvatar = () => (
    <div 
      className="flex-shrink-0 w-8 h-8 rounded-lg bg-gray-100 border border-gray-200 flex items-center justify-center shadow-sm ai-avatar-animation"
    >
      <img 
        src={cyrenzaLogo} 
        alt="Cyrenza AI" 
        className="h-5 w-5 opacity-80"
      />
    </div>
  );

  // AI Employee Toggle Switch
  const AIEmployeeToggle = () => (
    <div className="flex items-center space-x-2 px-3 py-2 bg-gray-50 rounded-lg border border-gray-200">
      <AIAvatar />
      <div className="flex-1">
        <div className="flex items-center space-x-2">
          <span className="text-sm font-medium text-gray-900">
            {currentEmployee?.name || 'No AI Employee'}
          </span>
          <div className={`w-2 h-2 rounded-full ${
            currentEmployee?.status === 'available' ? 'bg-green-500' :
            currentEmployee?.status === 'offline' ? 'bg-gray-400' : 'bg-yellow-500'
          }`} />
        </div>
        <span className="text-xs text-gray-500">{currentEmployee?.role}</span>
      </div>
    </div>
  );

  if (!currentEmployee) {
    return (
      <div className={`bg-white border border-gray-200 rounded-xl shadow-sm p-4 ${className}`}>
        <div className="text-center text-gray-500">
          <p className="text-sm">No AI employees available. Please add employees to get started.</p>
        </div>
      </div>
    );
  }

  return (
    <motion.div
      className={`bg-white border border-gray-200 rounded-xl shadow-sm overflow-hidden chat-interface ${className}`}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
    >
      {/* Messages Area */}
      {messages.length > 0 && (
        <div className={`${fixedHeight ? 'h-80' : 'max-h-80'} overflow-y-auto p-4 space-y-4`}>
          {messages.map((msg) => (
            <div key={msg.id} className={`flex ${msg.type === 'user' ? 'justify-end' : 'justify-start'}`}>
              <div className={`flex ${msg.type === 'user' ? 'flex-row-reverse' : 'flex-row'} space-x-3 max-w-[80%]`}>
                {msg.type === 'user' ? <UserAvatar /> : <AIAvatar />}
                <div className={`${msg.type === 'user' ? 'ml-3' : 'mr-3'}`}>
                  <div className={`px-4 py-2 rounded-2xl ${
                    msg.type === 'user' 
                      ? 'chat-message-user' 
                      : 'chat-message-ai'
                  }`}>
                    <p className="text-sm leading-relaxed">{msg.content}</p>
                  </div>
                  <p className="text-xs text-gray-500 mt-1 px-1">
                    {msg.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </p>
                </div>
              </div>
            </div>
          ))}
          <div ref={messagesEndRef} />
        </div>
      )}

      {/* Input Area */}
      <div className="border-t border-gray-100 p-4">
        {/* AI Employee Toggle */}
        <div className="mb-3">
          <AIEmployeeToggle />
        </div>

        {/* Input Form */}
        <form onSubmit={handleSubmit} className="space-y-3">
          <div className="flex items-end space-x-3">
            {/* Attachment Button */}
            <button
              type="button"
              onClick={handleFileUpload}
              className="flex-shrink-0 p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
              title="Attach file"
            >
              <Paperclip className="h-4 w-4" />
            </button>

            {/* Message Input */}
            <div className="flex-1 relative">
              <textarea
                ref={textareaRef}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder={placeholder}
                disabled={disabled}
                className={`w-full min-h-[44px] max-h-[120px] px-4 py-3 text-sm bg-gray-50 border border-gray-200 rounded-xl resize-none focus:outline-none focus:ring-2 focus:ring-gray-300 focus:border-transparent transition-all duration-200 ${
                  disabled ? 'bg-gray-100 text-gray-500 cursor-not-allowed' : 'hover:border-gray-300'
                }`}
                rows={1}
              />
              
              {/* Character count indicator */}
              {message.length > 0 && (
                <div className="absolute bottom-2 right-3 text-xs text-gray-400">
                  {message.length}/2000
                </div>
              )}
            </div>

            {/* Voice Button */}
            <button
              type="button"
              className={`flex-shrink-0 p-2 rounded-lg transition-all duration-200 ${
                isRecording
                  ? 'text-red-500 bg-red-50 hover:bg-red-100'
                  : 'text-gray-400 hover:text-gray-600 hover:bg-gray-100'
              }`}
              onClick={() => setIsRecording(!isRecording)}
              title="Voice message"
            >
              <Mic className="h-4 w-4" />
            </button>

            {/* Send Button */}
            <motion.button
              type="submit"
              disabled={!message.trim() || disabled}
              className={`flex-shrink-0 p-2 rounded-lg transition-all duration-200 ${
                message.trim() && !disabled
                  ? 'text-white bg-gray-600 hover:bg-[#3a3a3a] shadow-md hover:shadow-lg'
                  : 'text-gray-400 bg-gray-100 cursor-not-allowed'
              }`}
              whileHover={message.trim() && !disabled ? { scale: 1.05 } : {}}
              whileTap={message.trim() && !disabled ? { scale: 0.95 } : {}}
              title="Send message"
            >
              <Send className="h-4 w-4" />
            </motion.button>
          </div>

          {/* Helper text */}
          <div className="text-center">
            <p className="text-xs text-gray-500">
              Press <kbd className="px-1.5 py-0.5 bg-gray-100 rounded text-xs">Enter</kbd> to send, 
              <kbd className="px-1.5 py-0.5 bg-gray-100 rounded text-xs ml-1">Shift + Enter</kbd> for new line
            </p>
          </div>
        </form>
      </div>

      {/* File Upload Modal */}
      <Dialog open={isFileUploadOpen} onOpenChange={setIsFileUploadOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Upload Files</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div 
              className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center hover:border-gray-400 transition-colors cursor-pointer"
              onClick={() => fileInputRef.current?.click()}
            >
              <Paperclip className="h-8 w-8 mx-auto text-gray-400 mb-2" />
              <p className="text-sm text-gray-600">
                Click to upload files or drag and drop
              </p>
              <p className="text-xs text-gray-500 mt-1">
                PDF, DOC, TXT, Images up to 10MB each
              </p>
            </div>
            
            <input
              ref={fileInputRef}
              type="file"
              multiple
              className="hidden"
              accept=".pdf,.doc,.docx,.txt,.png,.jpg,.jpeg,.gif"
              onChange={(e) => {
                const files = Array.from(e.target.files || []);
                handleFileSelect(files);
              }}
            />

            {selectedFiles.length > 0 && (
              <div className="space-y-2">
                <h4 className="text-sm font-medium">Selected Files:</h4>
                {selectedFiles.map((file, index) => (
                  <div key={index} className="flex items-center justify-between p-2 bg-gray-50 rounded">
                    <span className="text-sm text-gray-700">{file.name}</span>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleRemoveFile(index)}
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </motion.div>
  );
};

export default EnhancedChatInterface;
