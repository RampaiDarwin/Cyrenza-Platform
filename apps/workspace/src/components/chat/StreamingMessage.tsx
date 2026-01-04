/**
 * StreamingMessage Component
 * 
 * Displays AI messages as they stream in with:
 * - Token-by-token text rendering
 * - Animated typing cursor
 * - Thinking indicator
 * - Tool call visualization
 * - Source citations
 * - Artifact references
 */

import React, { useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Loader2, 
  Brain, 
  Wrench, 
  CheckCircle2, 
  FileText, 
  Link2,
  ChevronDown,
  ChevronRight
} from 'lucide-react';
import type { 
  ChatMessage, 
  ToolCall, 
  SourceReference, 
  ArtifactReference 
} from '@/hooks/useChatStream';

// ============================================================================
// Types
// ============================================================================

interface StreamingMessageProps {
  message: ChatMessage;
  isThinking?: boolean;
  currentThought?: string | null;
  showSources?: boolean;
  showToolCalls?: boolean;
  className?: string;
}

// ============================================================================
// Sub-Components
// ============================================================================

/**
 * Animated typing cursor
 */
const TypingCursor: React.FC = () => (
  <motion.span
    className="inline-block w-0.5 h-4 bg-gray-800 ml-0.5"
    animate={{ opacity: [1, 0] }}
    transition={{ duration: 0.5, repeat: Infinity, repeatType: 'reverse' }}
  />
);

/**
 * Thinking indicator with animated brain icon
 */
const ThinkingIndicator: React.FC<{ thought?: string | null }> = ({ thought }) => (
  <motion.div
    initial={{ opacity: 0, y: -5 }}
    animate={{ opacity: 1, y: 0 }}
    exit={{ opacity: 0, y: -5 }}
    className="flex items-center gap-2 text-xs text-gray-500 mb-2 px-3 py-1.5 bg-gray-50 rounded-lg"
  >
    <motion.div
      animate={{ rotate: [0, 10, -10, 0] }}
      transition={{ duration: 2, repeat: Infinity }}
    >
      <Brain className="h-3.5 w-3.5" />
    </motion.div>
    <span className="font-medium">Thinking</span>
    {thought && (
      <span className="text-gray-400 truncate max-w-[200px]">
        — {thought}
      </span>
    )}
  </motion.div>
);

/**
 * Tool call indicator showing active tools
 */
const ToolCallItem: React.FC<{ toolCall: ToolCall }> = ({ toolCall }) => {
  const [isExpanded, setIsExpanded] = React.useState(false);
  
  const statusIcon = {
    pending: <Loader2 className="h-3 w-3 animate-spin text-gray-400" />,
    running: <Loader2 className="h-3 w-3 animate-spin text-blue-500" />,
    completed: <CheckCircle2 className="h-3 w-3 text-green-500" />,
    failed: <Wrench className="h-3 w-3 text-red-500" />,
  };

  const statusColor = {
    pending: 'bg-gray-50 border-gray-200',
    running: 'bg-blue-50 border-blue-200',
    completed: 'bg-green-50 border-green-200',
    failed: 'bg-red-50 border-red-200',
  };

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      className={`text-xs border rounded-lg overflow-hidden ${statusColor[toolCall.status]}`}
    >
      <button
        onClick={() => setIsExpanded(!isExpanded)}
        className="w-full flex items-center gap-2 px-2.5 py-1.5 hover:bg-black/5 transition-colors"
      >
        {statusIcon[toolCall.status]}
        <span className="font-medium text-gray-700">{formatToolName(toolCall.tool)}</span>
        {isExpanded ? (
          <ChevronDown className="h-3 w-3 text-gray-400 ml-auto" />
        ) : (
          <ChevronRight className="h-3 w-3 text-gray-400 ml-auto" />
        )}
      </button>
      
      <AnimatePresence>
        {isExpanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="border-t border-inherit"
          >
            <div className="px-2.5 py-2 space-y-1">
              {Object.keys(toolCall.args).length > 0 && (
                <div>
                  <span className="text-gray-500">Args:</span>
                  <pre className="text-[10px] bg-white/50 rounded px-1.5 py-1 mt-0.5 overflow-x-auto">
                    {JSON.stringify(toolCall.args, null, 2)}
                  </pre>
                </div>
              )}
              {toolCall.result && (
                <div>
                  <span className="text-gray-500">Result:</span>
                  <pre className="text-[10px] bg-white/50 rounded px-1.5 py-1 mt-0.5 overflow-x-auto max-h-20">
                    {JSON.stringify(toolCall.result, null, 2)}
                  </pre>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};

/**
 * Source citation pill
 */
const SourcePill: React.FC<{ source: SourceReference }> = ({ source }) => (
  <a
    href={source.url}
    target="_blank"
    rel="noopener noreferrer"
    className="inline-flex items-center gap-1 px-2 py-0.5 text-xs bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-full transition-colors"
    title={source.snippet}
  >
    <Link2 className="h-3 w-3" />
    <span className="truncate max-w-[120px]">{source.title}</span>
  </a>
);

/**
 * Artifact reference card
 */
const ArtifactCard: React.FC<{ artifact: ArtifactReference }> = ({ artifact }) => (
  <motion.div
    initial={{ opacity: 0, y: 5 }}
    animate={{ opacity: 1, y: 0 }}
    className="inline-flex items-center gap-2 px-2.5 py-1.5 text-xs bg-purple-50 border border-purple-200 text-purple-700 rounded-lg"
  >
    <FileText className="h-3.5 w-3.5" />
    <span className="font-medium">{artifact.title}</span>
  </motion.div>
);

// ============================================================================
// Helpers
// ============================================================================

function formatToolName(tool: string): string {
  return tool
    .replace(/_/g, ' ')
    .replace(/([A-Z])/g, ' $1')
    .toLowerCase()
    .replace(/^\w/, c => c.toUpperCase())
    .trim();
}

// ============================================================================
// Main Component
// ============================================================================

export const StreamingMessage: React.FC<StreamingMessageProps> = ({
  message,
  isThinking = false,
  currentThought = null,
  showSources = true,
  showToolCalls = true,
  className = '',
}) => {
  const contentRef = useRef<HTMLDivElement>(null);
  
  // Auto-scroll content into view as it streams
  useEffect(() => {
    if (message.isStreaming && contentRef.current) {
      contentRef.current.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  }, [message.content, message.isStreaming]);

  const hasToolCalls = message.toolCalls && message.toolCalls.length > 0;
  const hasSources = message.sources && message.sources.length > 0;
  const hasArtifacts = message.artifacts && message.artifacts.length > 0;

  return (
    <div className={`space-y-2 ${className}`} ref={contentRef}>
      {/* Thinking indicator */}
      <AnimatePresence>
        {isThinking && message.isStreaming && (
          <ThinkingIndicator thought={currentThought} />
        )}
      </AnimatePresence>

      {/* Tool calls */}
      {showToolCalls && hasToolCalls && (
        <div className="flex flex-wrap gap-1.5 mb-2">
          {message.toolCalls!.map((toolCall) => (
            <ToolCallItem key={toolCall.id} toolCall={toolCall} />
          ))}
        </div>
      )}

      {/* Message content */}
      <div className="text-sm text-gray-800 leading-relaxed whitespace-pre-wrap">
        {message.content}
        {message.isStreaming && <TypingCursor />}
      </div>

      {/* Artifacts */}
      {hasArtifacts && (
        <div className="flex flex-wrap gap-2 mt-3">
          {message.artifacts!.map((artifact) => (
            <ArtifactCard key={artifact.artifactId} artifact={artifact} />
          ))}
        </div>
      )}

      {/* Sources */}
      {showSources && hasSources && (
        <div className="flex flex-wrap gap-1.5 mt-3 pt-2 border-t border-gray-100">
          <span className="text-xs text-gray-500 mr-1">Sources:</span>
          {message.sources!.map((source) => (
            <SourcePill key={source.sourceId} source={source} />
          ))}
        </div>
      )}

      {/* Token usage (debug info - can be hidden in production) */}
      {!message.isStreaming && message.tokensUsed && (
        <div className="text-[10px] text-gray-400 mt-1">
          {message.tokensUsed.toLocaleString()} tokens
        </div>
      )}
    </div>
  );
};

export default StreamingMessage;
