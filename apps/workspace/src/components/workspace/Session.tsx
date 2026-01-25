import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import { PenLine, Check, X, Copy } from 'lucide-react';
import { AnimatedAIChat } from '@/components/ui/chat/chat-input';
import { StreamingText } from '@/components/ui/feedback/streaming-text';
import { RichText } from '@/components/ui/feedback/rich-text';
import { ReasoningPanel } from '@/components/ui/chat/reasoning-panel';
import { RichTextInput } from '@/components/ui/primitives/rich-text-input';
import { useWorkspacesStore, useAgentsStore, useAuthStore, useUIStore, useChatStore } from '@/stores';
import type { Message } from '@/stores/chat/types';
import { getAgentGradient, getAgentGradientByIndustry, defaultAgentGradient } from '@/data/agentGradients';

// Greeting variations - personalized greetings
const greetingVariations = [
  (name?: string) => name ? `Hello, ${name}` : 'Hello',
  (name?: string) => name ? `Hey, ${name}` : 'Hey there',
  (name?: string) => name ? `Hi, ${name}` : 'Hi',
  (name?: string) => name ? `Welcome back, ${name}` : 'Welcome back',
  (name?: string) => name ? `Good to see you, ${name}` : 'Good to see you',
];

// Question variations - what we ask after greeting
const questionVariations = [
  'What can we help with?',
  'What are we working on?',
  'How can we assist?',
  'What do you need?',
  'What can we do for you?',
  'How can we help today?',
  "What's the task?",
  'What would you like to work on?',
  'Tell us what you need',
];

// Static agent avatar - shows the specific gradient for each agent
interface AgentAvatarProps {
  agentName?: string;
  agentType?: string;
  className?: string;
}

const AgentAvatar: React.FC<AgentAvatarProps> = ({ 
  agentName, 
  agentType, 
  className = 'w-7 h-7' 
}) => {
  
  // Get the gradient for this specific agent
  const gradient = useMemo(() => {
    if (agentName) {
      return getAgentGradient(agentName);
    }
    if (agentType) {
      return getAgentGradientByIndustry(agentType);
    }
    return defaultAgentGradient;
  }, [agentName, agentType]);

  return (
    <div 
      className={`rounded-full overflow-hidden relative flex-shrink-0 ${className} bg-background shadow-[inset_0_0_0_1px_rgb(var(--border)/0.5)]`}
    >
      <img
        src={gradient}
        alt=""
        className="w-full h-full object-cover rounded-full"
      />
    </div>
  );
};

export const Session: React.FC = () => {
  const currentWorkspaceId = useWorkspacesStore((state) => state.currentWorkspaceId);
  const currentWorkspace = useWorkspacesStore((state) => 
    currentWorkspaceId ? state.workspaces.get(currentWorkspaceId) : null
  );
  const selectedAgentId = useAgentsStore((state) => state.selectedAgentId);
  const selectedAgent = useAgentsStore((state) => 
    selectedAgentId ? state.agents.get(selectedAgentId) : null
  );
  const { user } = useAuthStore();
  const openCitationPanel = useUIStore((state) => state.openCitationPanel);
  const openDocPanel = useUIStore((state) => state.openDocPanel);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  
  // Random greeting and question - selected once per session/mount
  const { greeting, question } = useMemo(() => {
    const greetingIndex = Math.floor(Math.random() * greetingVariations.length);
    const questionIndex = Math.floor(Math.random() * questionVariations.length);
    const firstName = user?.name?.split(' ')[0];
    return {
      greeting: greetingVariations[greetingIndex](firstName),
      question: questionVariations[questionIndex]
    };
  }, [user?.name]);
  
  // State for editing user prompts
  const [editingMessageId, setEditingMessageId] = useState<string | null>(null);
  const [editedContent, setEditedContent] = useState<string>('');
  const editInputRef = useRef<HTMLDivElement>(null);
  
  // Use the chat store for messages and streaming
  const currentConversationId = useChatStore((state) => state.currentConversationId);
  const messagesByConversation = useChatStore((state) => state.messagesByConversation);
  const streaming = useChatStore((state) => state.streaming);
  const sendMessageAction = useChatStore((state) => state.sendMessage);
  const editMessage = useChatStore((state) => state.editMessage);
  
  // Get messages for current conversation
  const messages = useMemo(() => {
    if (!currentConversationId) return [];
    return messagesByConversation.get(currentConversationId) || [];
  }, [currentConversationId, messagesByConversation]);
  
  // Streaming state
  const isStreaming = streaming.isStreaming;
  const isThinking = !!streaming.thinking;
  const currentThought = streaming.thinking;
  const thinkingStage = streaming.thinkingStage;
  const toolCalls = streaming.toolCalls;
  const artifacts = streaming.artifacts;
  const citations = streaming.citations;
  const agentRouting = streaming.agentRouting;
  const plan = streaming.plan;
  const lastMessage = messages.length > 0 ? messages[messages.length - 1] : null;
  
  // Focus input when editing starts
  useEffect(() => {
    if (editingMessageId && editInputRef.current) {
      const input = editInputRef.current;
      input.focus();
      // Move cursor to end
      const selection = window.getSelection();
      const range = document.createRange();
      range.selectNodeContents(input);
      range.collapse(false);
      selection?.removeAllRanges();
      selection?.addRange(range);
    }
  }, [editingMessageId]);
  
  // Handle starting edit mode
  const handleStartEdit = (msg: Message) => {
    setEditingMessageId(msg.message_id);
    setEditedContent(msg.content);
  };
  
  // Handle canceling edit
  const handleCancelEdit = () => {
    setEditingMessageId(null);
    setEditedContent('');
  };
  
  // Handle submitting edited prompt - replaces original and resends
  const handleSubmitEdit = useCallback(async () => {
    if (!editedContent.trim() || isStreaming || !editingMessageId) return;
    
    // Edit the message and resend
    await editMessage(editingMessageId, editedContent.trim());
    
    // Clear edit state
    setEditingMessageId(null);
    setEditedContent('');
  }, [editedContent, isStreaming, editingMessageId, editMessage]);
  
  // Auto-scroll to bottom when new messages arrive
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, lastMessage?.content]);
  
  // Handle when user sends a message
  const handleAIMessage = useCallback(async (message: string) => {
    console.log('💬 User sent message:', message);
    await sendMessageAction({
      content: message,
      agent_id: selectedAgent?.agent_id,
      context: currentWorkspace?.workspace_id ? {
        source_ids: [currentWorkspace.workspace_id],
      } : undefined,
    });
  }, [sendMessageAction, selectedAgent?.agent_id, currentWorkspace?.workspace_id]);

  // Check if we have an active conversation
  const hasConversation = messages.length > 0;

  console.log('🏠 Session rendering:', {
    messageCount: messages.length,
    currentWorkspace: !!currentWorkspace,
    selectedAgent: selectedAgent?.name,
    isStreaming,
    isThinking,
  });
  
  return (
    <div className="h-full flex flex-col overflow-hidden overscroll-none transition-colors duration-200 bg-background">
      {hasConversation ? (
        /* Conversation View - Chat messages + input */
        <div className="h-full flex flex-col relative">
          {/* Top gradient fade */}
          <div className="absolute top-0 left-0 right-0 h-8 z-10 pointer-events-none bg-gradient-to-b from-background via-background/50 to-transparent" />
          
          {/* Messages Area (scrollable) - extends behind gradients */}
          <div className="flex-1 overflow-y-auto px-4 overscroll-none">
            <div className="max-w-2xl mx-auto pt-10 pb-32 space-y-6">
              {messages.map((msg: Message) => (
                <div key={msg.message_id}>
                  {msg.role === 'user' ? (
                    /* User message - with avatar */
                    <>
                    <div className="flex items-start gap-3">
                      {/* User Avatar */}
                      <div className="flex-shrink-0 w-7 h-7 rounded-full flex items-center justify-center text-xs font-medium bg-muted text-foreground">
                        {user?.name?.charAt(0)?.toUpperCase() || 'U'}
                      </div>
                      <div className="flex-1 min-w-0">
                        {editingMessageId === msg.message_id ? (
                          /* Editing mode - no bubble, borderless, auto-height */
                          <div className="space-y-2">
                            <RichTextInput
                              ref={editInputRef}
                              value={editedContent}
                              onChange={(newValue) => {
                                setEditedContent(newValue);
                              }}
                              className="w-full text-body-small font-normal tracking-tighter leading-relaxed bg-transparent border-none text-foreground"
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
                              showRing={false}
                            />
                            <div className="flex items-center gap-2">
                              <button
                                onClick={handleSubmitEdit}
                                disabled={!editedContent.trim() || isStreaming}
                                className="flex items-center gap-1 text-xs font-normal tracking-tighter transition-colors text-muted-foreground hover:text-foreground disabled:opacity-50"
                              >
                                <Check className="w-3 h-3" />
                                Submit
                              </button>
                              <button
                                onClick={handleCancelEdit}
                                className="flex items-center gap-1 text-xs font-normal tracking-tighter transition-colors text-muted-foreground hover:text-foreground"
                              >
                                <X className="w-3 h-3" />
                                Cancel
                              </button>
                            </div>
                          </div>
                        ) : (
                          /* Display mode */
                          <>
                            <p className="text-body-small font-normal tracking-tighter leading-relaxed whitespace-pre-wrap text-foreground">
                              <RichText>{msg.content}</RichText>
                            </p>
                            {/* Action options */}
                            <div className="mt-2 flex items-center gap-3">
                              {/* Copy option */}
                              <button
                                className="flex items-center gap-1.5 text-xs font-normal tracking-tighter transition-colors text-muted-foreground hover:text-foreground"
                                onClick={() => {
                                  navigator.clipboard.writeText(msg.content);
                                }}
                              >
                                <Copy className="w-3 h-3" />
                                Copy
                              </button>
                              {/* Refine Instructions option */}
                              <button
                                className="flex items-center gap-1.5 text-xs font-normal tracking-tighter transition-colors text-muted-foreground hover:text-foreground"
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
                    {/* Separator line after user message */}
                    <div className="mt-4 border-b border-border" />
                  </>
                  ) : (
                    /* Assistant message - with agent avatar */
                    <div className="flex items-start gap-3 w-full">
                      {/* Agent avatar - specific to this agent */}
                      <div className="flex-shrink-0">
                        <AgentAvatar 
                          agentName={msg.metadata?.agent_name}
                          agentType={agentRouting?.selectedAgent?.agent_type}
                          className="w-7 h-7" 
                        />
                      </div>
                      {/* Message content */}
                      <div className="flex-1 min-w-0">
                        <p className="text-body-small font-normal tracking-tighter leading-relaxed text-foreground">
                          <StreamingText 
                            content={msg.content}
                            isStreaming={isStreaming && msg.status === 'streaming'}
                            charsPerSecond={45}
                          />
                        </p>
                      {/* Show sources if available */}
                      {msg.metadata?.sources && msg.metadata.sources.length > 0 && (
                        <div className="mt-3 pt-3 border-t border-gray-200 dark:border-gray-700">
                          <p className="text-caption text-gray-500 mb-1.5">Sources:</p>
                          <div className="flex flex-wrap gap-1.5">
                            {msg.metadata.sources.map((source) => (
                              <span 
                                key={source.source_id}
                                className="text-caption px-2 py-1 rounded bg-muted text-foreground"
                              >
                                {source.title}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}
                      </div>
                    </div>
                  )}
                </div>
              ))}
              
              {/* Reasoning Panel - shows plan and thinking */}
              {(plan || (isThinking && isStreaming)) && (
                <div className="animate-fade-in">
                  <div className="flex items-start gap-3">
                    {/* Agent avatar */}
                    <div className="flex-shrink-0 opacity-60">
                      <AgentAvatar 
                        agentName={agentRouting?.selectedAgent?.agent_name}
                        agentType={agentRouting?.selectedAgent?.agent_type}
                        className="w-7 h-7" 
                      />
                    </div>
                    {/* Reasoning panel */}
                    <div className="flex-1 min-w-0">
                      <ReasoningPanel
                        plan={plan}
                        thinking={currentThought}
                        thinkingStage={thinkingStage}
                        isStreaming={isStreaming}
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* Agent selected - subtle with avatar (only when no plan) */}
              {agentRouting?.selectedAgent && !agentRouting.isRouting && isStreaming && !isThinking && !plan && (
                <div className="flex items-center gap-3 animate-fade-in">
                  <AgentAvatar 
                    agentName={agentRouting.selectedAgent.agent_name}
                    agentType={agentRouting.selectedAgent.agent_type}
                    className="w-7 h-7" 
                  />
                  <span className="text-xs font-normal tracking-tighter text-muted-foreground">
                    {agentRouting.selectedAgent.agent_name}
                  </span>
                </div>
              )}

              {/* Tool calls - minimal inline */}
              {toolCalls.length > 0 && (
                <div className="flex items-center gap-2 flex-wrap">
                  {toolCalls.map((tool) => (
                    <span
                      key={tool.tool_id}
                      className="inline-flex items-center gap-1 text-xs font-normal tracking-tighter text-muted-foreground"
                    >
                      {tool.status === 'running' ? (
                        <span className="w-1.5 h-1.5 rounded-full bg-current animate-pulse" />
                      ) : tool.status === 'completed' ? (
                        <span className="w-1.5 h-1.5 rounded-full bg-green-500/60" />
                      ) : (
                        <span className="w-1.5 h-1.5 rounded-full bg-red-500/60" />
                      )}
                      {tool.tool_name}
                    </span>
                  ))}
                </div>
              )}

              {/* Artifacts - minimal inline links */}
              {artifacts.length > 0 && (
                <div className="flex items-center gap-2 flex-wrap">
                  {artifacts.map((artifact) => (
                    <button
                      key={artifact.artifact_id}
                      onClick={() => openDocPanel(artifact)}
                      className="inline-flex items-center gap-1.5 text-xs font-normal tracking-tighter px-2 py-1 rounded transition-colors bg-muted text-muted-foreground hover:text-foreground"
                    >
                      <span className="w-1.5 h-1.5 rounded-sm bg-current opacity-50" />
                      {artifact.title || artifact.type}
                    </button>
                  ))}
                </div>
              )}

              {/* Citations - show source references */}
              {citations.length > 0 && (
                <div className="flex flex-wrap gap-2 pt-2 border-t border-border">
                  {citations.map((citation, idx) => (
                    <span
                      key={`${citation.source_id}-${idx}`}
                      className="text-xs font-normal tracking-tighter px-2 py-1 rounded cursor-pointer transition-colors bg-muted text-muted-foreground hover:bg-muted/80"
                      title={citation.text}
                      onClick={() => openCitationPanel(citation)}
                    >
                      {citation.source_title}{citation.page ? ` (p.${citation.page})` : ''}
                    </span>
                  ))}
                </div>
              )}
              
              <div ref={messagesEndRef} />
            </div>
          </div>
          
          {/* Chat Input - fixed at bottom with peek-through effect */}
          <div className="absolute bottom-0 left-0 right-0 pointer-events-none">
            <div className="pointer-events-auto">
              {/* Gradient overlay behind padding */}
              <div className="absolute inset-0 bg-gradient-to-t from-background/80 via-background/30 to-transparent" />
              <div className="relative max-w-3xl mx-auto px-4 py-4">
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
        </div>
      ) : (
        /* Initial Welcome View - Before any conversation starts */
        <div className="flex flex-col h-full justify-center items-center px-4 -mt-24">
          <div className="w-full max-w-3xl">
            {/* Greeting and Question - aligned with chat input */}
            <div className="flex items-start gap-3 mb-4 select-none pointer-events-none pl-1">
              <AgentAvatar className="w-7 h-7" />
              <div className="flex flex-col">
                <span className="text-sm font-normal tracking-tighter text-muted-foreground">
                  {greeting}
                </span>
                <span className="text-base font-normal tracking-tighter text-foreground">
                  {question}
                </span>
              </div>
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
