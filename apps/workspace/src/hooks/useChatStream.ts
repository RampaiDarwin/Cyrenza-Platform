/**
 * useChatStream Hook
 * 
 * Custom React hook for handling streaming chat interactions with the backend.
 * Manages message state, streaming tokens, thinking indicators, and tool calls.
 * 
 * Based on the SSE streaming contract:
 * - start: Conversation initialized
 * - token: Streamed content tokens
 * - thinking: AI reasoning steps
 * - tool_call_start: Tool invocation begins
 * - tool_call_end: Tool invocation completes
 * - artifact_created: New artifact generated
 * - provenance: Source citations
 * - done: Stream complete
 * - error: Error occurred
 */

import { useState, useCallback, useRef } from 'react';
import { chatService } from '@/services/chat.service';

// ============================================================================
// Types
// ============================================================================

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  timestamp: Date;
  isStreaming?: boolean;
  sources?: SourceReference[];
  artifacts?: ArtifactReference[];
  toolCalls?: ToolCall[];
  thinking?: string[];
  tokensUsed?: number;
}

export interface SourceReference {
  sourceId: string;
  title: string;
  url?: string;
  snippet?: string;
}

export interface ArtifactReference {
  artifactId: string;
  title: string;
  type?: string;
}

export interface ToolCall {
  id: string;
  tool: string;
  args: Record<string, unknown>;
  result?: Record<string, unknown>;
  status: 'pending' | 'running' | 'completed' | 'failed';
  startedAt?: Date;
  completedAt?: Date;
}

export interface ChatContext {
  sourceIds?: string[];
  artifactIds?: string[];
  vaultFileIds?: string[];
}

export interface UseChatStreamOptions {
  conversationId?: string;
  agentId?: string;
  model?: string;
  context?: ChatContext;
  onMessageStart?: (conversationId: string) => void;
  onMessageComplete?: (message: ChatMessage) => void;
  onError?: (error: Error) => void;
  onArtifactCreated?: (artifact: ArtifactReference) => void;
}

export interface UseChatStreamReturn {
  // State
  messages: ChatMessage[];
  isStreaming: boolean;
  isThinking: boolean;
  currentThought: string | null;
  activeToolCalls: ToolCall[];
  conversationId: string | null;
  error: Error | null;
  
  // Actions
  sendMessage: (content: string) => Promise<void>;
  resendMessage: (messageId: string, newContent: string) => Promise<void>;
  stopStreaming: () => void;
  clearMessages: () => void;
  setConversationId: (id: string | null) => void;
  loadConversation: (id: string) => Promise<void>;
  
  // Computed
  lastMessage: ChatMessage | null;
  streamingContent: string;
}

// ============================================================================
// Hook Implementation
// ============================================================================

export function useChatStream(options: UseChatStreamOptions = {}): UseChatStreamReturn {
  const {
    conversationId: initialConversationId,
    agentId,
    model,
    context,
    onMessageStart,
    onMessageComplete,
    onError,
    onArtifactCreated,
  } = options;

  // State
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isStreaming, setIsStreaming] = useState(false);
  const [isThinking, setIsThinking] = useState(false);
  const [currentThought, setCurrentThought] = useState<string | null>(null);
  const [activeToolCalls, setActiveToolCalls] = useState<ToolCall[]>([]);
  const [conversationId, setConversationId] = useState<string | null>(
    initialConversationId || null
  );
  const [error, setError] = useState<Error | null>(null);
  
  // Refs for streaming state (to avoid stale closures)
  const streamingContentRef = useRef<string>('');
  const currentMessageIdRef = useRef<string | null>(null);
  const abortControllerRef = useRef<AbortController | null>(null);
  const thoughtsRef = useRef<string[]>([]);
  const artifactsRef = useRef<ArtifactReference[]>([]);
  const sourcesRef = useRef<SourceReference[]>([]);
  const toolCallsRef = useRef<ToolCall[]>([]);

  // Generate unique message ID
  const generateMessageId = useCallback(() => {
    return `msg_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;
  }, []);

  // Update the streaming message in the messages array
  const updateStreamingMessage = useCallback((content: string) => {
    if (!currentMessageIdRef.current) return;
    
    setMessages(prev => 
      prev.map(msg => 
        msg.id === currentMessageIdRef.current
          ? { 
              ...msg, 
              content,
              thinking: thoughtsRef.current.length > 0 ? [...thoughtsRef.current] : undefined,
              toolCalls: toolCallsRef.current.length > 0 ? [...toolCallsRef.current] : undefined,
              artifacts: artifactsRef.current.length > 0 ? [...artifactsRef.current] : undefined,
              sources: sourcesRef.current.length > 0 ? [...sourcesRef.current] : undefined,
            }
          : msg
      )
    );
  }, []);

  // Send a message with streaming
  const sendMessage = useCallback(async (content: string) => {
    if (!content.trim() || isStreaming) return;

    setError(null);
    setIsStreaming(true);
    setIsThinking(false);
    setCurrentThought(null);
    setActiveToolCalls([]);

    // Reset refs
    streamingContentRef.current = '';
    thoughtsRef.current = [];
    artifactsRef.current = [];
    sourcesRef.current = [];
    toolCallsRef.current = [];

    // Create abort controller
    abortControllerRef.current = new AbortController();

    // Add user message
    const userMessageId = generateMessageId();
    const userMessage: ChatMessage = {
      id: userMessageId,
      role: 'user',
      content,
      timestamp: new Date(),
    };

    // Add assistant placeholder message
    const assistantMessageId = generateMessageId();
    currentMessageIdRef.current = assistantMessageId;
    const assistantMessage: ChatMessage = {
      id: assistantMessageId,
      role: 'assistant',
      content: '',
      timestamp: new Date(),
      isStreaming: true,
    };

    setMessages(prev => [...prev, userMessage, assistantMessage]);

    try {
      await chatService.streamMessage(
        {
          message: content,
          conversationId: conversationId || undefined,
          agentId,
          model,
          context,
        },
        {
          onStart: (data) => {
            if (data.conversation_id) {
              setConversationId(data.conversation_id);
              onMessageStart?.(data.conversation_id);
            }
          },
          
          onToken: (token) => {
            streamingContentRef.current += token;
            updateStreamingMessage(streamingContentRef.current);
          },
          
          onThinking: (thought) => {
            setIsThinking(true);
            setCurrentThought(thought);
            thoughtsRef.current.push(thought);
          },
          
          onToolCallStart: (data) => {
            const toolCall: ToolCall = {
              id: `tool_${Date.now()}`,
              tool: data.tool,
              args: data.args as Record<string, unknown>,
              status: 'running',
              startedAt: new Date(),
            };
            toolCallsRef.current.push(toolCall);
            setActiveToolCalls([...toolCallsRef.current]);
          },
          
          onToolCallEnd: (data) => {
            const index = toolCallsRef.current.findIndex(tc => tc.tool === data.tool && tc.status === 'running');
            if (index !== -1) {
              toolCallsRef.current[index] = {
                ...toolCallsRef.current[index],
                result: data.result as Record<string, unknown>,
                status: 'completed',
                completedAt: new Date(),
              };
              setActiveToolCalls([...toolCallsRef.current]);
            }
          },
          
          onArtifactCreated: (data) => {
            const artifact: ArtifactReference = {
              artifactId: data.artifact_id,
              title: data.title,
            };
            artifactsRef.current.push(artifact);
            onArtifactCreated?.(artifact);
          },
          
          onProvenance: (data) => {
            if (Array.isArray(data.sources)) {
              sourcesRef.current = data.sources.map((s) => {
                const source = s as Record<string, unknown>;
                return {
                  sourceId: String(source.source_id || ''),
                  title: String(source.title || ''),
                  url: source.url ? String(source.url) : undefined,
                  snippet: source.snippet ? String(source.snippet) : undefined,
                };
              });
            }
          },
          
          onDone: (data) => {
            setIsStreaming(false);
            setIsThinking(false);
            setCurrentThought(null);
            setActiveToolCalls([]);
            
            // Finalize the message
            setMessages(prev => 
              prev.map(msg => 
                msg.id === currentMessageIdRef.current
                  ? { 
                      ...msg, 
                      isStreaming: false,
                      tokensUsed: data.tokens_used,
                      thinking: thoughtsRef.current.length > 0 ? [...thoughtsRef.current] : undefined,
                      toolCalls: toolCallsRef.current.length > 0 ? [...toolCallsRef.current] : undefined,
                      artifacts: artifactsRef.current.length > 0 ? [...artifactsRef.current] : undefined,
                      sources: sourcesRef.current.length > 0 ? [...sourcesRef.current] : undefined,
                    }
                  : msg
              )
            );
            
            // Get finalized message for callback
            const finalMessage = messages.find(m => m.id === currentMessageIdRef.current);
            if (finalMessage) {
              onMessageComplete?.({ ...finalMessage, isStreaming: false });
            }
            
            currentMessageIdRef.current = null;
          },
          
          onError: (err) => {
            setError(err);
            setIsStreaming(false);
            setIsThinking(false);
            setCurrentThought(null);
            setActiveToolCalls([]);
            
            // Mark message as failed
            setMessages(prev => 
              prev.map(msg => 
                msg.id === currentMessageIdRef.current
                  ? { 
                      ...msg, 
                      isStreaming: false,
                      content: msg.content || 'An error occurred while processing your message.',
                    }
                  : msg
              )
            );
            
            onError?.(err);
            currentMessageIdRef.current = null;
          },
        }
      );
    } catch (err) {
      const error = err instanceof Error ? err : new Error('Unknown error');
      setError(error);
      setIsStreaming(false);
      setIsThinking(false);
      onError?.(error);
    }
  }, [
    isStreaming,
    conversationId,
    agentId,
    model,
    context,
    generateMessageId,
    updateStreamingMessage,
    onMessageStart,
    onMessageComplete,
    onError,
    onArtifactCreated,
    messages,
  ]);

  // Stop the current streaming operation
  const stopStreaming = useCallback(() => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      abortControllerRef.current = null;
    }
    
    setIsStreaming(false);
    setIsThinking(false);
    setCurrentThought(null);
    setActiveToolCalls([]);
    
    // Finalize any streaming message
    if (currentMessageIdRef.current) {
      setMessages(prev => 
        prev.map(msg => 
          msg.id === currentMessageIdRef.current
            ? { ...msg, isStreaming: false }
            : msg
        )
      );
      currentMessageIdRef.current = null;
    }
  }, []);

  // Clear all messages
  const clearMessages = useCallback(() => {
    stopStreaming();
    setMessages([]);
    setConversationId(null);
    setError(null);
  }, [stopStreaming]);

  // Resend a message with new content (for refining prompts)
  // This removes the original message and all messages after it, then sends the new content
  const resendMessage = useCallback(async (messageId: string, newContent: string) => {
    if (!newContent.trim() || isStreaming) return;

    // Find the index of the message to replace
    const messageIndex = messages.findIndex(msg => msg.id === messageId);
    if (messageIndex === -1) return;

    // Remove this message and all messages after it
    setMessages(prev => prev.slice(0, messageIndex));

    // Send the new content (this will add the new user message and stream the response)
    await sendMessage(newContent);
  }, [messages, isStreaming, sendMessage]);

  // Load an existing conversation
  const loadConversation = useCallback(async (id: string) => {
    try {
      const conversation = await chatService.getConversation(id);
      
      setConversationId(conversation.conversation_id);
      setMessages(
        conversation.messages.map((msg, index) => ({
          id: `${conversation.conversation_id}_${index}`,
          role: msg.role,
          content: msg.content,
          timestamp: new Date(msg.timestamp),
        }))
      );
      setError(null);
    } catch (err) {
      const error = err instanceof Error ? err : new Error('Failed to load conversation');
      setError(error);
      onError?.(error);
    }
  }, [onError]);

  // Computed values
  const lastMessage = messages.length > 0 ? messages[messages.length - 1] : null;
  const streamingContent = streamingContentRef.current;

  return {
    // State
    messages,
    isStreaming,
    isThinking,
    currentThought,
    activeToolCalls,
    conversationId,
    error,
    
    // Actions
    sendMessage,
    resendMessage,
    stopStreaming,
    clearMessages,
    setConversationId,
    loadConversation,
    
    // Computed
    lastMessage,
    streamingContent,
  };
}

export default useChatStream;
