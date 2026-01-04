/**
 * Chat Components Barrel Export
 * 
 * Components for the AI chat interface with streaming support
 */

export { StreamingMessage } from './StreamingMessage';
export { ToolCallIndicator, ToolCallBadge } from './ToolCallIndicator';
export { ChatContainer } from './ChatContainer';

// Re-export hook for convenience
export { useChatStream } from '@/hooks/useChatStream';
export type {
  ChatMessage,
  ToolCall,
  SourceReference,
  ArtifactReference,
  ChatContext,
  UseChatStreamOptions,
  UseChatStreamReturn,
} from '@/hooks/useChatStream';
