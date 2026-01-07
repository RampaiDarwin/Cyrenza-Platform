import React, { useState, useEffect, useRef, useMemo } from 'react';
import { PenLine, Check, X, Copy } from 'lucide-react';
import { AnimatedAIChat } from '@/components/ui/animated-ai-chat';
import { useWorkspace, useAIEmployeesStore, useAuthStore, useThemeStore } from '@/stores';
import { useChatStream, ChatMessage } from '@/hooks/useChatStream';

// All 80 agent gradient images
const agentGradients = [
  // Gradient.v2 (46 gradients)
  '/gradients/Gradient.v2/Alive.jpg',
  '/gradients/Gradient.v2/Azur%20Lane.jpg',
  '/gradients/Gradient.v2/Blue%20Raspberry.jpg',
  '/gradients/Gradient.v2/Blue%20Skies.jpg',
  '/gradients/Gradient.v2/Burning%20Orange.jpg',
  '/gradients/Gradient.v2/Chitty%20Chitty%20Bang%20Bang.jpg',
  '/gradients/Gradient.v2/Cinnamint.jpg',
  '/gradients/Gradient.v2/Citrus%20Peel.jpg',
  '/gradients/Gradient.v2/Coal.jpg',
  '/gradients/Gradient.v2/Compare%20Now.jpg',
  '/gradients/Gradient.v2/Crimson%20Tide.jpg',
  '/gradients/Gradient.v2/Crystal%20Clear.jpg',
  '/gradients/Gradient.v2/Delicate.jpg',
  '/gradients/Gradient.v2/Dull.jpg',
  '/gradients/Gradient.v2/Evening%20Night.jpg',
  '/gradients/Gradient.v2/Flare.jpg',
  '/gradients/Gradient.v2/Kye%20Meh.jpg',
  '/gradients/Gradient.v2/Kyoo%20Tah.jpg',
  '/gradients/Gradient.v2/Lawrencium.jpg',
  '/gradients/Gradient.v2/Lithium.jpg',
  '/gradients/Gradient.v2/Margo.jpg',
  '/gradients/Gradient.v2/Metapolis.jpg',
  '/gradients/Gradient.v2/Mini.jpg',
  '/gradients/Gradient.v2/Ohhappiness.jpg',
  '/gradients/Gradient.v2/Orca.jpg',
  '/gradients/Gradient.v2/Pacific%20Dream.jpg',
  '/gradients/Gradient.v2/Purplepine.jpg',
  '/gradients/Gradient.v2/Quepal.jpg',
  '/gradients/Gradient.v2/Relaxing%20red.jpg',
  '/gradients/Gradient.v2/Sand%20to%20Blue.jpg',
  '/gradients/Gradient.v2/Scooter.jpg',
  '/gradients/Gradient.v2/Shifty.jpg',
  '/gradients/Gradient.v2/Sin%20City%20Red.jpg',
  '/gradients/Gradient.v2/Slight%20Ocean%20View.jpg',
  '/gradients/Gradient.v2/Socialive.jpg',
  '/gradients/Gradient.v2/Subu.jpg',
  '/gradients/Gradient.v2/Sulphur.jpg',
  '/gradients/Gradient.v2/Summer%20Dog.jpg',
  '/gradients/Gradient.v2/Sunkist.jpg',
  '/gradients/Gradient.v2/Telegram.jpg',
  '/gradients/Gradient.v2/Terminal.jpg',
  '/gradients/Gradient.v2/The%20Blue%20Lagoon.jpg',
  '/gradients/Gradient.v2/Venice.jpg',
  '/gradients/Gradient.v2/Very%20Blue.jpg',
  '/gradients/Gradient.v2/Visions%20of%20Grandeur.jpg',
  '/gradients/Gradient.v2/Witching%20Hour.jpg',
  // Desktop gradients (12)
  '/gradients/003-desktop.jpg',
  '/gradients/004-desktop.jpg',
  '/gradients/006-desktop.jpg',
  '/gradients/010-desktop.jpg',
  '/gradients/024-desktop.jpg',
  '/gradients/029-desktop.jpg',
  '/gradients/030-desktop.jpg',
  '/gradients/047-desktop.jpg',
  '/gradients/058-desktop.jpg',
  '/gradients/061-desktop.jpg',
  '/gradients/071-desktop.jpg',
  '/gradients/097-desktop.jpg',
  // Japanese solid (22)
  '/gradients/japanese-solid/A.png',
  '/gradients/japanese-solid/B.png',
  '/gradients/japanese-solid/C.png',
  '/gradients/japanese-solid/D.png',
  '/gradients/japanese-solid/E.png',
  '/gradients/japanese-solid/F.png',
  '/gradients/japanese-solid/G.png',
  '/gradients/japanese-solid/H.png',
  '/gradients/japanese-solid/I.png',
  '/gradients/japanese-solid/J.png',
  '/gradients/japanese-solid/K.png',
  '/gradients/japanese-solid/L.png',
  '/gradients/japanese-solid/M.png',
  '/gradients/japanese-solid/N.png',
  '/gradients/japanese-solid/O.png',
  '/gradients/japanese-solid/P.png',
  '/gradients/japanese-solid/Q.png',
  '/gradients/japanese-solid/R.png',
  '/gradients/japanese-solid/S.png',
  '/gradients/japanese-solid/T.png',
  '/gradients/japanese-solid/U.png',
  '/gradients/japanese-solid/V.png',
];

// Greeting variations - randomly selected on each session (using "we" for multiple agents)
const greetingVariations = [
  // With name
  (name?: string) => name ? `Hello, ${name}` : 'Hello',
  (name?: string) => name ? `Hey, ${name}` : 'Hey there',
  (name?: string) => name ? `Hi, ${name}` : 'Hi',
  (name?: string) => name ? `Welcome back, ${name}` : 'Welcome back',
  (name?: string) => name ? `Good to see you, ${name}` : 'Good to see you',
  (name?: string) => name ? `What's on your mind, ${name}?` : "What's on your mind?",
  // Questions and prompts (using "we")
  (_name?: string) => 'What can we help with?',
  (_name?: string) => 'What are we working on?',
  (_name?: string) => 'Ready when you are',
  (_name?: string) => 'How can we assist?',
  (_name?: string) => "Let's get started",
  (_name?: string) => 'What do you need?',
  (_name?: string) => 'We are ready',
  (_name?: string) => 'What can we do for you?',
  (_name?: string) => 'How can we help today?',
  (_name?: string) => "What's the task?",
  (_name?: string) => 'We are listening',
  (_name?: string) => 'What would you like to work on?',
  (_name?: string) => 'Tell us what you need',
  (_name?: string) => 'We are here to help',
];

// Animated avatar that crossfades between gradient images
const AnimatedAgentAvatar: React.FC = () => {
  const [currentIndex, setCurrentIndex] = useState(() => 
    Math.floor(Math.random() * agentGradients.length)
  );
  const [prevIndex, setPrevIndex] = useState<number | null>(null);

  useEffect(() => {
    const interval = setInterval(() => {
      setPrevIndex(currentIndex);
      setCurrentIndex((prev) => (prev + 1) % agentGradients.length);
    }, 3000);
    return () => clearInterval(interval);
  }, [currentIndex]);

  // Only render current and previous images for performance
  const indicesToRender = prevIndex !== null ? [prevIndex, currentIndex] : [currentIndex];

  return (
    <div className="w-8 h-8 rounded-full overflow-hidden relative flex-shrink-0 bg-gray-200">
      {indicesToRender.map((index) => (
        <img
          key={agentGradients[index]}
          src={agentGradients[index]}
          alt=""
          className="absolute inset-0 w-full h-full object-cover"
          style={{ 
            opacity: index === currentIndex ? 1 : 0,
            transition: 'opacity 1.2s cubic-bezier(0.4, 0, 0.2, 1)'
          }}
        />
      ))}
    </div>
  );
};

export const Session: React.FC = () => {
  const { currentWorkspace } = useWorkspace();
  const { selectedEmployee } = useAIEmployeesStore();
  const { user } = useAuthStore();
  const { resolvedTheme } = useThemeStore();
  const isDark = resolvedTheme === 'dark';
  const messagesEndRef = useRef<HTMLDivElement>(null);
  
  // Random greeting - selected once per session/mount
  const greeting = useMemo(() => {
    const randomIndex = Math.floor(Math.random() * greetingVariations.length);
    const firstName = user?.name?.split(' ')[0];
    return greetingVariations[randomIndex](firstName);
  }, [user?.name]);
  
  // State for editing user prompts
  const [editingMessageId, setEditingMessageId] = useState<string | null>(null);
  const [editedContent, setEditedContent] = useState<string>('');
  const editTextareaRef = useRef<HTMLTextAreaElement>(null);
  
  // Use the streaming chat hook
  const {
    messages,
    isStreaming,
    isThinking,
    currentThought,
    sendMessage,
    resendMessage,
    lastMessage,
  } = useChatStream({
    agentId: selectedEmployee?.id,
    context: {
      sourceIds: currentWorkspace?.id ? [currentWorkspace.id] : undefined,
    },
  });
  
  // Focus textarea and auto-size when editing starts
  useEffect(() => {
    if (editingMessageId && editTextareaRef.current) {
      const textarea = editTextareaRef.current;
      textarea.focus();
      textarea.setSelectionRange(editedContent.length, editedContent.length);
      // Auto-size to fit content
      textarea.style.height = 'auto';
      textarea.style.height = textarea.scrollHeight + 'px';
    }
  }, [editingMessageId, editedContent.length]);
  
  // Handle starting edit mode
  const handleStartEdit = (msg: ChatMessage) => {
    setEditingMessageId(msg.id);
    setEditedContent(msg.content);
  };
  
  // Handle canceling edit
  const handleCancelEdit = () => {
    setEditingMessageId(null);
    setEditedContent('');
  };
  
  // Handle submitting edited prompt - replaces original and resends
  const handleSubmitEdit = async () => {
    if (!editedContent.trim() || isStreaming || !editingMessageId) return;
    
    // Resend the refined message (replaces original and all messages after it)
    await resendMessage(editingMessageId, editedContent.trim());
    
    // Clear edit state
    setEditingMessageId(null);
    setEditedContent('');
  };
  
  // Auto-scroll to bottom when new messages arrive
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, lastMessage?.content]);
  
  // Handle when user sends a message
  const handleAIMessage = async (message: string) => {
    console.log('💬 User sent message:', message);
    await sendMessage(message);
  };

  // Check if we have an active conversation
  const hasConversation = messages.length > 0;

  console.log('🏠 Home rendering:', {
    messageCount: messages.length,
    currentWorkspace: !!currentWorkspace,
    selectedEmployee: selectedEmployee?.name,
    isStreaming,
    isThinking,
  });
  
  return (
    <div className={`h-full flex flex-col overflow-hidden overscroll-none transition-colors duration-200 ${isDark ? 'bg-[#121212]' : 'bg-white'}`}>
      {hasConversation ? (
        /* Conversation View - Chat messages + input */
        <div className="h-full flex flex-col">
          {/* Messages Area (scrollable) */}
          <div className="flex-1 overflow-y-auto px-4 pb-4 overscroll-none">
            <div className="max-w-2xl mx-auto py-4 space-y-6">
              {messages.map((msg: ChatMessage) => (
                <div key={msg.id}>
                  {msg.role === 'user' ? (
                    /* User message - with avatar */
                    <div className="flex items-start gap-3">
                      {/* User Avatar */}
                      <div className={`flex-shrink-0 w-7 h-7 rounded-full flex items-center justify-center text-xs font-medium ${
                        isDark ? 'bg-[#2a2a2a] text-gray-300' : 'bg-gray-200 text-gray-600'
                      }`}>
                        {user?.name?.charAt(0)?.toUpperCase() || 'U'}
                      </div>
                      <div className="flex-1 min-w-0">
                        {editingMessageId === msg.id ? (
                          /* Editing mode - no bubble, borderless, auto-height */
                          <div className="space-y-2">
                            <textarea
                              ref={editTextareaRef}
                              value={editedContent}
                              onChange={(e) => {
                                setEditedContent(e.target.value);
                                // Auto-resize textarea
                                e.target.style.height = 'auto';
                                e.target.style.height = e.target.scrollHeight + 'px';
                              }}
                              className={`w-full text-sm font-normal tracking-tighter leading-relaxed resize-none bg-transparent border-none outline-none overflow-hidden ${
                                isDark ? 'text-gray-100' : 'text-gray-900'
                              }`}
                              style={{ minHeight: '1.5em' }}
                              onKeyDown={(e) => {
                                if (e.key === 'Enter' && !e.shiftKey) {
                                  e.preventDefault();
                                  handleSubmitEdit();
                                }
                                if (e.key === 'Escape') {
                                  handleCancelEdit();
                                }
                              }}
                            />
                            <div className="flex items-center gap-2">
                              <button
                                onClick={handleSubmitEdit}
                                disabled={!editedContent.trim() || isStreaming}
                                className={`flex items-center gap-1 text-xs font-normal tracking-tighter transition-colors ${
                                  isDark
                                    ? 'text-gray-400 hover:text-gray-200 disabled:opacity-50'
                                    : 'text-gray-500 hover:text-gray-700 disabled:opacity-50'
                                }`}
                              >
                                <Check className="w-3 h-3" />
                                Submit
                              </button>
                              <button
                                onClick={handleCancelEdit}
                                className={`flex items-center gap-1 text-xs font-normal tracking-tighter transition-colors ${
                                  isDark
                                    ? 'text-gray-400 hover:text-gray-200'
                                    : 'text-gray-500 hover:text-gray-700'
                                }`}
                              >
                                <X className="w-3 h-3" />
                                Cancel
                              </button>
                            </div>
                          </div>
                        ) : (
                          /* Display mode */
                          <>
                            <p className={`text-sm font-normal tracking-tighter leading-relaxed whitespace-pre-wrap ${
                              isDark ? 'text-gray-100' : 'text-gray-900'
                            }`}>
                              {msg.content}
                            </p>
                            {/* Action options */}
                            <div className="mt-2 flex items-center gap-3">
                              {/* Copy option */}
                              <button
                                className={`flex items-center gap-1.5 text-xs font-normal tracking-tighter transition-colors ${
                                  isDark 
                                    ? 'text-gray-500 hover:text-gray-300' 
                                    : 'text-gray-400 hover:text-gray-600'
                                }`}
                                onClick={() => {
                                  navigator.clipboard.writeText(msg.content);
                                }}
                              >
                                <Copy className="w-3 h-3" />
                                Copy
                              </button>
                              {/* Refine Instructions option */}
                              <button
                                className={`flex items-center gap-1.5 text-xs font-normal tracking-tighter transition-colors ${
                                  isDark 
                                    ? 'text-gray-500 hover:text-gray-300' 
                                    : 'text-gray-400 hover:text-gray-600'
                                }`}
                                onClick={() => handleStartEdit(msg)}
                                disabled={isStreaming}
                              >
                                <PenLine className="w-3 h-3" />
                                Refine Instructions
                              </button>
                            </div>
                          </>
                        )}
                      </div>
                    </div>
                  ) : (
                    /* Assistant message - full width, no bubble */
                    <div className="w-full">
                      <p className={`text-sm font-normal tracking-tighter leading-relaxed whitespace-pre-wrap ${
                        isDark ? 'text-gray-100' : 'text-gray-900'
                      }`}>
                        {msg.content}
                      </p>
                      {/* Show sources if available */}
                      {msg.sources && msg.sources.length > 0 && (
                        <div className="mt-3 pt-3 border-t border-gray-200 dark:border-gray-700">
                          <p className="text-caption text-gray-500 mb-1.5">Sources:</p>
                          <div className="flex flex-wrap gap-1.5">
                            {msg.sources.map((source) => (
                              <span 
                                key={source.sourceId}
                                className={`text-caption px-2 py-1 rounded ${
                                  isDark ? 'bg-gray-800 text-gray-300' : 'bg-gray-100 text-gray-600'
                                }`}
                              >
                                {source.title}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              ))}
              
              {/* Thinking indicator */}
              {isThinking && currentThought && (
                <div className={`${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
                  <div className="flex items-center gap-2">
                    <div className="flex gap-1">
                      <span className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></span>
                      <span className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></span>
                      <span className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></span>
                    </div>
                    <span className="text-caption italic">{currentThought}</span>
                  </div>
                </div>
              )}
              
              <div ref={messagesEndRef} />
            </div>
          </div>
          
          {/* Chat Input - sticky bottom */}
          <div className={`flex-shrink-0 transition-colors duration-200 ${isDark ? 'bg-[#121212]' : 'bg-white'}`}>
            <div className="max-w-3xl mx-auto p-4">
              <AnimatedAIChat 
                onMessage={handleAIMessage} 
                placeholder="Continue conversation..."
                disabled={isStreaming}
                isStreaming={isStreaming}
                isThinking={isThinking}
                currentThought={currentThought}
                menuOpensUp
              />
            </div>
          </div>
        </div>
      ) : (
        /* Initial Welcome View - Before any conversation starts */
        <div className="flex flex-col h-full justify-center items-center px-4 -mt-24">
          <div className="w-full max-w-3xl">
            {/* Greeting with animated avatar */}
            <div className="flex items-center justify-center gap-4 mb-8 select-none pointer-events-none">
              <AnimatedAgentAvatar />
              <h1 
                className={`text-4xl md:text-5xl font-normal tracking-tighter leading-tight italic ${isDark ? 'text-gray-300' : 'text-gray-500'}`}
                style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
              >
                {greeting}
              </h1>
            </div>
            <AnimatedAIChat 
              onMessage={handleAIMessage}
              disabled={isStreaming}
              isStreaming={isStreaming}
              isThinking={isThinking}
              currentThought={currentThought}
            />
          </div>
        </div>
      )}
    </div>
  );
};
