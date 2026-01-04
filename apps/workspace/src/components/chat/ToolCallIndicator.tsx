/**
 * ToolCallIndicator Component
 * 
 * A standalone indicator component that shows when AI is actively using tools.
 * Can be placed above the chat input or in a sidebar to show real-time tool activity.
 */

import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Search, 
  FileSearch, 
  Database, 
  Globe, 
  Calculator, 
  Code, 
  Loader2,
  CheckCircle2,
  XCircle,
  Zap
} from 'lucide-react';
import type { ToolCall } from '@/hooks/useChatStream';

// ============================================================================
// Types
// ============================================================================

interface ToolCallIndicatorProps {
  toolCalls: ToolCall[];
  className?: string;
  compact?: boolean;
}

// ============================================================================
// Tool Icon Mapping
// ============================================================================

const toolIcons: Record<string, React.ElementType> = {
  search: Search,
  search_vault: FileSearch,
  search_sources: Globe,
  query_database: Database,
  calculate: Calculator,
  execute_code: Code,
  analyze: Zap,
  default: Loader2,
};

function getToolIcon(toolName: string): React.ElementType {
  const normalizedName = toolName.toLowerCase();
  
  for (const [key, icon] of Object.entries(toolIcons)) {
    if (normalizedName.includes(key)) {
      return icon;
    }
  }
  
  return toolIcons.default;
}

function formatToolDisplayName(tool: string): string {
  const displayNames: Record<string, string> = {
    search_vault: 'Searching vault',
    search_sources: 'Searching sources',
    query_database: 'Querying database',
    execute_code: 'Running code',
    analyze: 'Analyzing',
    calculate: 'Calculating',
    search: 'Searching',
  };
  
  const normalizedName = tool.toLowerCase();
  
  for (const [key, name] of Object.entries(displayNames)) {
    if (normalizedName.includes(key)) {
      return name;
    }
  }
  
  // Fallback: format the tool name nicely
  return tool
    .replace(/_/g, ' ')
    .replace(/([A-Z])/g, ' $1')
    .toLowerCase()
    .replace(/^\w/, c => c.toUpperCase())
    .trim();
}

// ============================================================================
// Sub-Components
// ============================================================================

const ToolCallPill: React.FC<{ toolCall: ToolCall; compact?: boolean }> = ({ 
  toolCall, 
  compact = false 
}) => {
  const Icon = getToolIcon(toolCall.tool);
  const displayName = formatToolDisplayName(toolCall.tool);
  
  const statusStyles = {
    pending: 'bg-gray-50 border-gray-200 text-gray-600',
    running: 'bg-gray-50 border-gray-300 text-gray-700',
    completed: 'bg-gray-50 border-gray-200 text-gray-500',
    failed: 'bg-red-50 border-red-200 text-red-600',
  };

  const StatusIcon = {
    pending: () => <Loader2 className="h-3 w-3 animate-spin" />,
    running: () => <Loader2 className="h-3 w-3 animate-spin" />,
    completed: () => <CheckCircle2 className="h-3 w-3 text-green-500" />,
    failed: () => <XCircle className="h-3 w-3 text-red-500" />,
  };

  const CurrentStatusIcon = StatusIcon[toolCall.status];

  if (compact) {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.8 }}
        className={`inline-flex items-center gap-1.5 px-2 py-1 text-xs border rounded-full ${statusStyles[toolCall.status]}`}
      >
        {toolCall.status === 'running' ? (
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
          >
            <Icon className="h-3 w-3" />
          </motion.div>
        ) : (
          <Icon className="h-3 w-3" />
        )}
        <span className="font-medium">{displayName}</span>
        <CurrentStatusIcon />
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, x: -10 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 10 }}
      className={`flex items-center gap-2 px-3 py-2 text-xs border rounded-lg ${statusStyles[toolCall.status]}`}
    >
      <div className="flex items-center gap-2 flex-1">
        {toolCall.status === 'running' ? (
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
          >
            <Icon className="h-4 w-4" />
          </motion.div>
        ) : (
          <Icon className="h-4 w-4" />
        )}
        <span className="font-medium">{displayName}</span>
      </div>
      <CurrentStatusIcon />
    </motion.div>
  );
};

// ============================================================================
// Main Component
// ============================================================================

export const ToolCallIndicator: React.FC<ToolCallIndicatorProps> = ({
  toolCalls,
  className = '',
  compact = false,
}) => {
  const activeToolCalls = toolCalls.filter(tc => tc.status === 'running' || tc.status === 'pending');
  const recentCompletedCalls = toolCalls
    .filter(tc => tc.status === 'completed' || tc.status === 'failed')
    .slice(-3); // Show last 3 completed calls

  if (toolCalls.length === 0) {
    return null;
  }

  return (
    <div className={`${className}`}>
      <AnimatePresence mode="popLayout">
        {compact ? (
          // Compact inline view
          <div className="flex flex-wrap gap-1.5">
            {activeToolCalls.map((toolCall) => (
              <ToolCallPill 
                key={toolCall.id} 
                toolCall={toolCall} 
                compact 
              />
            ))}
            {recentCompletedCalls.map((toolCall) => (
              <ToolCallPill 
                key={toolCall.id} 
                toolCall={toolCall} 
                compact 
              />
            ))}
          </div>
        ) : (
          // Full stacked view
          <div className="space-y-1.5">
            {activeToolCalls.map((toolCall) => (
              <ToolCallPill 
                key={toolCall.id} 
                toolCall={toolCall} 
              />
            ))}
            {recentCompletedCalls.length > 0 && activeToolCalls.length > 0 && (
              <div className="h-px bg-gray-100 my-2" />
            )}
            {recentCompletedCalls.map((toolCall) => (
              <ToolCallPill 
                key={toolCall.id} 
                toolCall={toolCall} 
              />
            ))}
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

/**
 * Minimal version that just shows a loading state with tool name
 */
export const ToolCallBadge: React.FC<{ 
  tool: string; 
  status: 'running' | 'completed' | 'failed';
}> = ({ tool, status }) => {
  const Icon = getToolIcon(tool);
  const displayName = formatToolDisplayName(tool);
  
  return (
    <motion.span
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="inline-flex items-center gap-1 text-xs text-gray-500"
    >
      {status === 'running' ? (
        <motion.span
          animate={{ rotate: 360 }}
          transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
        >
          <Icon className="h-3 w-3" />
        </motion.span>
      ) : (
        <Icon className="h-3 w-3" />
      )}
      <span>{displayName}...</span>
    </motion.span>
  );
};

export default ToolCallIndicator;
